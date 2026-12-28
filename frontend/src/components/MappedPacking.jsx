import { useEffect, useRef, useState } from "react";
import { lookupMappedReport, saveMappedReport } from "../api/sheetsApi";
import { REPORT_PROFILES, reportRequiredFields, reportScanFields } from "../utils/reportProfiles";
import { startQrScanner } from "../utils/qrScanner";

const hasValue = value => String(value ?? "").trim() !== "";
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
};
const normalize = value => {
  let v = String(value ?? "").trim();
  while (v.length >= 2 && ((v.startsWith('"')&&v.endsWith('"')) || (v.startsWith("'")&&v.endsWith("'")))) v = v.slice(1,-1).trim();
  return v;
};
const sameQR = (a,b) => {
  const x = normalize(a), y = normalize(b);
  return !!x && !!y && (x===y || (/^\d+$/.test(x) && /^\d+$/.test(y) && x.replace(/^0+(?=\d)/,"")===y.replace(/^0+(?=\d)/,"")));
};
const hasOperationData = (row,mode) => [mode+"Date",mode+"Quantity"].some(f=>hasValue(row?.mapped?.[f]));
const recordField = (row,field,header) => row?.mapped?.[field] || row?.record?.find(c=>c.header.trim().toLowerCase()===header)?.value || "";
const rowSignature = row => JSON.stringify([row.mapped,row.record]);

function PackingScanInput({label,done,value,disabled,onScan,onChange,onAccept}) {
  return <div className="mapped-scan-field"><strong>{label}</strong>{done?<span className="mapped-chip">{done}</span>:<>
    <button className="primary" onClick={onScan} disabled={disabled}>Start Scan</button>
    <div className="mapped-manual"><input aria-label={"Manual "+label} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} placeholder="Or enter QR text"/>
      <button onClick={onAccept} disabled={disabled||!hasValue(value)}>Use value</button></div>
  </>}</div>;
}

// Packing and unpacking deliberately have a separate scan sequence. Report mapping,
// protected writes, and the camera scanner still use the shared infrastructure.
export default function MappedPacking({profile,onBusyChange,getProfile,mappingEditor,readRecord}) {
  const MappingEditor=mappingEditor, ReadRecord=readRecord;
  const def=REPORT_PROFILES[profile];
  const [mode,setMode]=useState("packing"), [config,setConfig]=useState(()=>getProfile(profile,"packing"));
  const [editing,setEditing]=useState(!config), [keys,setKeys]=useState({}), [manual,setManual]=useState({});
  const [stage,setStage]=useState("scan"), [rows,setRows]=useState([]), [row,setRow]=useState(null), [locked,setLocked]=useState([]);
  const [form,setForm]=useState({}), [confirmation,setConfirmation]=useState("");
  const [busy,setBusy]=useState(false), [scanning,setScanning]=useState(""), [error,setError]=useState(""), [status,setStatus]=useState("");
  const [notice,setNotice]=useState(null);
  const sessionRef=useRef(null), busyRef=useRef(false), mounted=useRef(true);
  const graftPack=profile==="graft"&&mode==="packing", pack=mode==="packing";
  const scanFields=reportScanFields(profile,mode);
  const missing=config?reportRequiredFields(profile,mode).filter(f=>!config.mapping[f]):[];
  const modeDef=def.modes.find(m=>m.id===mode);
  const formFields=modeDef.write.map(f=>def.fields.find(x=>x.id===f)).filter(f=>config?.mapping[f.id]);
  const actionName=modeDef.label;
  const hostId="mapped-packing-reader-"+profile;
  const request=(extra={})=>({...config,profile,mode,keys,...extra});
  useEffect(()=>{onBusyChange(busy||!!scanning||!!notice);return ()=>onBusyChange(false);},[busy,scanning,notice,onBusyChange]);
  useEffect(()=>{if(scanning)document.getElementById(hostId)?.scrollIntoView({block:"center",behavior:"smooth"});},[scanning,hostId]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{mounted.current=false;const old=sessionRef.current;if(old){old.cancelled=true;if(old.handle)old.handle.stop().catch(()=>{});}};
  },[]);
  async function stopScan() {
    const old=sessionRef.current;sessionRef.current=null;
    if(old){old.cancelled=true;if(old.handle)await old.handle.stop().catch(()=>{});}
    if(mounted.current)setScanning("");
  }
  async function run(fn) {
    if(busyRef.current)return;
    busyRef.current=true;setBusy(true);setError("");
    try {await fn();} catch(e){if(mounted.current){setError(e?.message||"Operation failed.");setStatus("");}}
    finally{busyRef.current=false;if(mounted.current)setBusy(false);}
  }
  function reset() {
    stopScan();setKeys({});setManual({});setStage("scan");setRows([]);setRow(null);setLocked([]);setForm({});setConfirmation("");setNotice(null);setError("");setStatus("");
  }
  function switchMode(next) {reset();setMode(next);const c=getProfile(profile,next);setConfig(c);setEditing(!c);}
  function cancelWith(message){setNotice({message,retry:false});setStatus("");}
  function mismatch(message){setNotice({message,retry:true});setStatus("");}
  function choose(selected) {
    setRow(selected);setConfirmation("");setStatus("Existing report record found.");
    // Legacy unpacking refuses to open a form without a packing quantity.
    if(!pack&&!hasValue(selected.mapped.packingQuantity))return cancelWith("No Packing Record. Operation cancelled.");
    // Already-packed OR/graft records can be edited without scanning a second label.
    // New grafting records require a combination label matched to this selected pair row.
    setStage(graftPack&&!hasOperationData(selected,"packing")?"combo":"view");
  }
  async function lookup(next) {
    await run(async()=>{
      setRows([]);setRow(null);setLocked([]);setStatus("Searching report…");
      const result=await lookupMappedReport(request({keys:next}));
      if(!mounted.current)return;
      const found=result.rows||[];
      if(result.created) return cancelWith("Unexpected new report row: this operation requires an existing record. Contact the app administrator.");
      setRows(found);setLocked(result.lockedFields||[]);
      if(!found.length)return cancelWith(graftPack?"Scion and rootstock labels were not found on the same row. Operation cancelled.":"Record not found in report. Operation cancelled.");
      if(found.length===1)choose(found[0]);
      else {setStage("select");setStatus("Multiple matching records. Choose the correct record by size or No.");}
    });
  }
  async function checkCombo(value) {
    // Use the server's raw/display matching; number-formatted QR values may be
    // displayed differently. Never silently switch to another matching size/row.
    await run(async()=>{
      try {
        const result=await lookupMappedReport(request({keys:{...keys,qr:value}}));
        if(!mounted.current)return;
        const matches=result.rows||[];
        const fresh=matches.find(r=>r.rowIndex===row.rowIndex);
        if(result.created||matches.some(r=>r.rowIndex!==row.rowIndex&&rowSignature(r)===rowSignature(row)))return cancelWith("The report record changed. Scan again before packing.");
        if(!fresh)return mismatch("Combination label does not match the selected scion/rootstock record.");
        if(rowSignature(fresh)!==rowSignature(row))return cancelWith("The report record changed. Scan again before packing.");
        setKeys({...keys,qr:value});setLocked(result.lockedFields||[]);setRow(fresh);setStage("view");setStatus("Combination label matched the selected record.");
      } catch(e) {
        if(mounted.current&&/Label Not Match/i.test(e?.message||""))mismatch("Combination label does not match the selected record.");
        else throw e;
      }
    });
  }
  function enterForm(selected) {
    const values={};
    for(const f of formFields){
      if(f.id==="note")continue;
      const old=selected?.mapped?.[f.id];values[f.id]=hasValue(old)?old:(f.type==="date"?today():"");
    }
    setForm(values);setStage("form");setError("");setStatus("");
  }
  function beginForm() {
    if(!row)return;
    if(profile==="or"&&pack&&!hasOperationData(row,"packing")){setStage("confirm");setConfirmation("");}
    else enterForm(row);
  }
  async function accept(field,value) {
    const v=String(value??"").trim();if(!v)return setError("Enter or scan a QR value.");
    setManual(prev=>({...prev,[field]:""}));setError("");
    if(field==="confirmation") {
      if(!sameQR(v,keys.qr)){setConfirmation("");return mismatch("Second QR label does not match the first label.");}
      setConfirmation(v);enterForm(row);return;
    }
    if(field==="combo")return checkCombo(v);
    const next={...keys,[field]:v};setKeys(next);
    if(scanFields.every(f=>next[f.id]))await lookup(next);
  }
  async function openScan(field) {
    if(busyRef.current||sessionRef.current||notice)return;
    setError("");setScanning(field);
    const session={accepted:false,cancelled:false,handle:null};sessionRef.current=session;
    try {
      const handle=await startQrScanner({elementId:hostId,onScan:async value=>{
        if(session.cancelled||session.accepted||sessionRef.current!==session||!mounted.current)return;
        session.accepted=true;await stopScan();if(mounted.current)await accept(field,value);
      }});
      session.handle=handle;
      if(session.cancelled||session.accepted||sessionRef.current!==session||!mounted.current)await handle.stop().catch(()=>{});
    } catch(e){if(!session.cancelled&&mounted.current){sessionRef.current=null;setScanning("");setError(e.message||"Camera failed to start.");}}
  }
  async function save() {
    if(stage!=="form"||!row||busyRef.current||scanning||notice)return;
    if(profile==="or"&&pack&&!hasOperationData(row,"packing")&&!sameQR(confirmation,keys.qr))return setError("Scan the matching second QR before packing.");
    if(graftPack&&!hasOperationData(row,"packing")&&!hasValue(keys.qr))return setError("Scan the matching combination QR before packing.");
    const qtyField=mode+"Quantity", dateField=mode+"Date", limitField=pack?"processingQuantity":"packingQuantity";
    if(!hasValue(form[dateField]))return setError(actionName+" date is required.");
    if(!hasValue(form[qtyField])||!Number.isFinite(Number(form[qtyField]))||Number(form[qtyField])<0)return setError("Enter a valid nonnegative "+actionName.toLowerCase()+" quantity.");
    if(!hasValue(row.mapped[limitField])||!Number.isFinite(Number(row.mapped[limitField])))return setError("Missing or invalid "+(pack?"processing":"packing")+" quantity in the report.");
    if(Number(form[qtyField])>Number(row.mapped[limitField]))return setError(actionName+" quantity cannot exceed "+(pack?"processing":"packing")+" quantity.");
    await run(async()=>{
      const values={};
      for(const f of formFields)if(!locked.includes(f.id)&&hasValue(form[f.id]))values[f.id]=form[f.id];
      const result=await saveMappedReport(request({rowIndex:row.rowIndex,expected:row.mapped,expectedRecord:row.record,confirmation,values}));
      if(!mounted.current)return;
      setRow(result.row);setRows([result.row]);setStage("finished");setStatus("Saved mapped cells. Formulas and unrelated columns left untouched.");
    });
  }
  const visibleFields=scanFields.filter((f,i)=>scanFields.slice(0,i).every(x=>keys[x.id]));
  if(stage==="combo")visibleFields.push({id:"combo",label:"Combination label QR"});
  if(stage==="confirm")visibleFields.push({id:"confirmation",label:"Confirmation QR (same label)"});
  return <>
    <div className="card mapped-toolbar">
      <label className="field">Operation<select value={mode} onChange={e=>switchMode(e.target.value)} disabled={busy||!!scanning||!!notice}>{def.modes.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
      <button onClick={()=>{reset();setEditing(true);}} disabled={busy||!!scanning||!!notice}>Report Settings</button>
      {!editing&&config&&<span>{config.sheetName} · {config.headerRow?"Header row "+config.headerRow:"No header"}</span>}
    </div>
    {editing&&<MappingEditor key={mode} profile={profile} mode={mode} current={config} onSave={c=>{reset();setConfig(c);setEditing(false);setStatus("Report mapping saved.");}} onCancel={()=>setEditing(false)}/>}
    {!editing&&missing.length>0&&<div role="alert" className="alert alert-error">Missing required mappings: {missing.map(k=>def.fields.find(f=>f.id===k)?.label||k).join(", ")}. Open Report Settings.</div>}
    {!editing&&config&&!missing.length&&<>
      <div className="card">
        <h3>{actionName}</h3>
        {visibleFields.map(({id,label})=><PackingScanInput key={id} label={label} done={id==="confirmation"?confirmation:id==="combo"?keys.qr:keys[id]}
          value={manual[id]||""} disabled={busy||!!scanning||!!notice} onScan={()=>openScan(id)}
          onChange={v=>setManual(x=>({...x,[id]:v}))} onAccept={()=>accept(id,manual[id])}/>)}
        {scanning&&<button onClick={stopScan}>Cancel Scan</button>}
        <div id={hostId} className="mapped-reader" style={{display:scanning?"block":"none"}}/>
        {stage==="scan"&&!scanning&&!busy&&!notice&&scanFields.every(f=>keys[f.id])&&<button onClick={()=>lookup(keys)}>Retry lookup</button>}
        <button onClick={reset} disabled={busy||!!notice}>Reset / New scan</button>
      </div>
      {stage==="select"&&<div className="card"><h3>Choose matching row</h3>
        {rows.map(r=><button key={r.rowIndex} onClick={()=>choose(r)} disabled={busy||!!notice}>Row {r.rowIndex}{recordField(r,"size","size")?" · Size "+recordField(r,"size","size"):""}{recordField(r,"number","no.")?" · No. "+recordField(r,"number","no."):""}</button>)}
      </div>}
      {["view","confirm","form","finished"].includes(stage)&&<ReadRecord row={row}/>}
      {["view","finished"].includes(stage)&&<button className="primary" onClick={beginForm} disabled={busy||!!notice}>{hasOperationData(row,mode)?"Edit "+actionName+" Form":actionName}</button>}
      {stage==="form"&&<div className="card"><h3>{actionName} Form</h3>
        {formFields.map(f=><label className="field" key={f.id}>{f.label}{locked.includes(f.id)?" (formula protected)":""}
          <input type={f.type==="number"?"number":"text"} min={f.type==="number"?0:undefined} step="any" value={form[f.id]??""} onChange={e=>setForm(x=>({...x,[f.id]:e.target.value}))} disabled={busy||locked.includes(f.id)||!!notice} placeholder={f.type==="date"?"YYYY-MM-DD":f.id==="note"?"Append note":""}/>
        </label>)}
        <button className="primary" onClick={save} disabled={busy||!!scanning||!!notice}>{busy?"Saving…":"Save "+actionName}</button>
      </div>}
      {stage==="finished"&&<button className="primary" onClick={reset} disabled={busy||!!notice}>Scan next</button>}
    </>}
    {error&&<div role="alert" className="alert alert-error">{error}</div>}
    {status&&<div role="status" className="alert alert-ok">{status}</div>}
    {notice&&<div className="mapped-packing-popup-backdrop"><section role="alertdialog" aria-modal="true" aria-label="Scan message" className="card mapped-packing-popup">
      <p>{notice.message}</p>{notice.retry?<><button className="primary" onClick={()=>setNotice(null)}>Rescan</button><button onClick={reset}>Cancel operation</button></>:<button className="primary" onClick={reset}>OK</button>}
    </section></div>}
  </>;
}
