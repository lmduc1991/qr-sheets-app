import { translateText as tr } from "../i18n";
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
const sizeOf = row => String(recordField(row,"size","size")).trim().toLowerCase();
const duplicateSize = (row,candidates) => {
  const size=sizeOf(row);
  return !!size&&candidates.filter(r=>sizeOf(r)===size).length>1;
};
// Match an existing Sheets display date without guessing month/day order.
// Ambiguous formats stay visible in the report and require explicit selection.
function dateInputValue(value) {
  if(!hasValue(value))return today();
  const text=String(value).trim();
  let y,m,d,match;
  if((match=text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/))) {
    [,y,m,d]=match.map(Number);
  } else if((match=text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) {
    const [,a,b,year]=match.map(Number);y=year;
    if(a>12||a===b){d=a;m=b;}else if(b>12){m=a;d=b;}else return "";
  } else {
    const months=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
    if((match=text.match(/^([a-z]+)\.? (\d{1,2}),? (\d{4})$/i))) {m=months.indexOf(match[1].slice(0,3).toLowerCase())+1;d=Number(match[2]);y=Number(match[3]);}
    else if((match=text.match(/^(\d{1,2}) ([a-z]+)\.?,? (\d{4})$/i))) {m=months.indexOf(match[2].slice(0,3).toLowerCase())+1;d=Number(match[1]);y=Number(match[3]);}
    else return "";
  }
  const date=new Date(Date.UTC(y,m-1,d));
  if(date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)return "";
  return [String(y).padStart(4,"0"),String(m).padStart(2,"0"),String(d).padStart(2,"0")].join("-");
}

function PackingScanInput({label,done,value,disabled,onScan,onChange,onAccept}) {
  return <div className="mapped-scan-field"><strong>{tr(label)}</strong>{done?<span className="mapped-chip">{done}</span>:<>
    <button className="primary" onClick={onScan} disabled={disabled}>{tr("Start Scan")}</button>
    <div className="mapped-manual"><input aria-label={tr("Manual ")+tr(label)} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} placeholder={tr("Or enter QR text")}/>
      <button onClick={onAccept} disabled={disabled||!hasValue(value)}>{tr("Use value")}</button></div>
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
  const [notice,setNotice]=useState(null), [cameraWorkflow,setCameraWorkflow]=useState(false);
  const sessionRef=useRef(null), busyRef=useRef(false), mounted=useRef(true);
  const graftPack=profile==="graft"&&mode==="packing", pack=mode==="packing";
  const scanFields=graftPack?[{id:"autoFirst",label:"Scion, Rootstock or Combination QR"}]:reportScanFields(profile,mode);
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
    stopScan();setCameraWorkflow(false);setKeys({});setManual({});setStage("scan");setRows([]);setRow(null);setLocked([]);setForm({});setConfirmation("");setNotice(null);setError("");setStatus("");
  }
  function switchMode(next) {reset();setMode(next);const c=getProfile(profile,next);setConfig(c);setEditing(!c);}
  function cancelWith(message){setNotice({message,retry:false});setStatus("");}
  function mismatch(message,scan){setNotice({message,retry:true,scan});setStatus("");}
  function choose(selected,candidates=rows) {
    setRow(selected);setConfirmation("");setStatus("Existing report record found.");
    // The old grafting workflow rejects multiple rows of the selected size
    // within the same combination label. Distinct combination labels can be
    // chosen first in the new pair-first flow and then separately verified.
    const comparable=graftPack?candidates.filter(r=>sameQR(r.mapped.qr,selected.mapped.qr)):candidates;
    if(profile==="graft"&&duplicateSize(selected,comparable))return cancelWith("Multiple Rows Same Size. Operation cancelled.");
    // Legacy unpacking refuses to open a form without a packing quantity.
    if(!pack&&!hasValue(selected.mapped.packingQuantity))return cancelWith("No Packing Record. Operation cancelled.");
    // The first scan can be any of the three grafting label types. Existing
    // packing data opens directly for editing. New rows require all three.
    const next=graftPack&&!hasOperationData(selected,"packing")?"autoConfirm":"view";
    setStage(next);return next;
  }
  async function lookup(next,fromCamera=false) {
    let continuation=null;
    await run(async()=>{
      setRows([]);setRow(null);setLocked([]);setStatus("Searching report…");
      const result=await lookupMappedReport(request({keys:next}));
      if(!mounted.current)return;
      const found=result.rows||[];
      if(result.created) return cancelWith("Unexpected new report row: this operation requires an existing record. Contact the app administrator.");
      setRows(found);setLocked(result.lockedFields||[]);
      if(!found.length)return cancelWith("Record not found in report. Operation cancelled.");
      if(found.length===1){
        if(choose(found[0],found)==="autoConfirm"&&fromCamera)continuation={field:"autoNext",keys:next,row:found[0],ignore:next.autoScans[0]};
      }
      else {setStage("select");setStatus("Multiple matching records. Choose the correct row by size or report reference (No.).");}
    });
    return continuation;
  }
  async function checkAutoNext(value,scanKeys=keys,scanRow=row,fromCamera=false) {
    const retry={field:"autoNext",keys:scanKeys,row:scanRow,fromCamera};
    if(scanKeys.autoScans.some(v=>sameQR(v,value)))return mismatch("Scan a different matching grafting label.",retry);
    const next={autoScans:[...scanKeys.autoScans,value]};
    let continuation=null;
    await run(async()=>{
      const result=await lookupMappedReport(request({keys:next}));
      if(!mounted.current)return;
      const matches=result.rows||[];
      const fresh=matches.find(r=>r.rowIndex===scanRow.rowIndex);
      if(result.created||matches.some(r=>r.rowIndex!==scanRow.rowIndex&&rowSignature(r)===rowSignature(scanRow)))return cancelWith("The report record changed. Scan again before packing.");
      if(!fresh)return mismatch("The scanned label does not match the selected report row.",retry);
      const comparable=matches.filter(r=>sameQR(r.mapped.qr,fresh.mapped.qr));
      if(duplicateSize(fresh,comparable))return cancelWith("Multiple Rows Same Size. Operation cancelled.");
      if(rowSignature(fresh)!==rowSignature(scanRow))return cancelWith("The report record changed. Scan again before packing.");
      setKeys(next);setLocked(result.lockedFields||[]);setRow(fresh);
      if(next.autoScans.length===3){setStage("view");setStatus("All three grafting labels match the selected record.");}
      else {setStage("autoConfirm");setStatus("Label matched. Scan the remaining grafting label.");
        if(fromCamera)continuation={field:"autoNext",keys:next,row:fresh,ignore:value};
      }
    });
    return continuation;
  }
  function enterForm(selected) {
    const values={};
    for(const f of formFields){
      if(f.id==="note")continue;
      const old=selected?.mapped?.[f.id];values[f.id]=f.type==="date"?dateInputValue(old):hasValue(old)?old:"";
    }
    setForm(values);setStage("form");setError("");setStatus("");
  }
  function beginForm() {
    if(!row)return;
    if(profile==="or"&&pack&&!hasOperationData(row,"packing")){
      setStage("confirm");setConfirmation("");
      if(cameraWorkflow)openScan("confirmation",keys,row);
    }
    else enterForm(row);
  }
  function chooseRow(selected) {
    if(choose(selected)==="autoConfirm"&&cameraWorkflow)openScan("autoNext",keys,selected,keys.autoScans[0]);
  }
  function retryNotice() {
    const scan=notice?.scan;setNotice(null);
    if(scan?.fromCamera)openScan(scan.field,scan.keys,scan.row,scan.field==="autoNext"?scan.keys.autoScans?.at(-1):"");
  }
  async function accept(field,value,scanKeys=keys,scanRow=row,fromCamera=false) {
    const v=String(value??"").trim();if(!v)return setError("Enter or scan a QR value.");
    setCameraWorkflow(fromCamera);setManual(prev=>({...prev,[field]:""}));setError("");
    if(field==="confirmation") {
      if(!sameQR(v,scanKeys.qr)){setConfirmation("");return mismatch("Second QR label does not match the first label.",{field,keys:scanKeys,row:scanRow,fromCamera});}
      setConfirmation(v);enterForm(scanRow);return;
    }
    if(field==="autoFirst"){
      const next={autoScans:[v]};setKeys(next);return lookup(next,fromCamera);
    }
    if(field==="autoNext")return checkAutoNext(v,scanKeys,scanRow,fromCamera);
    const next={...scanKeys,[field]:v};setKeys(next);
    if(scanFields.every(f=>next[f.id]))return lookup(next,fromCamera);
    if(fromCamera){
      const pending=scanFields.find(f=>!next[f.id]);
      if(pending)return {field:pending.id,keys:next,row:null,ignore:v};
    }
  }
  async function openScan(field,scanKeys=keys,scanRow=row,ignore="") {
    if(busyRef.current||sessionRef.current)return;
    setError("");setScanning(field);
    const session={accepted:false,cancelled:false,handle:null,early:null};sessionRef.current=session;
    async function finish(value){
      await stopScan();
      if(!mounted.current)return;
      const next=await accept(field,value,scanKeys,scanRow,true);
      if(next&&mounted.current)await openScan(next.field,next.keys,next.row,next.ignore);
    }
    try {
      const handle=await startQrScanner({elementId:hostId,onScan:async value=>{
        if(session.cancelled||session.accepted||sessionRef.current!==session||!mounted.current)return;
        if(ignore&&sameQR(value,ignore))return; // previous physical label may still be in view
        // A decoder can fire before its startup promise resolves. Do not
        // open the next camera until this handle is assigned and stopped.
        session.accepted=true;
        if(!session.handle){session.early=value;return;}
        await finish(value);
      }});
      session.handle=handle;
      if(session.cancelled||sessionRef.current!==session||!mounted.current)await handle.stop().catch(()=>{});
      else if(session.accepted)await finish(session.early);
    } catch(e){if(!session.cancelled&&mounted.current){sessionRef.current=null;setScanning("");setError(e.message||"Camera failed to start.");}}
  }
  async function save() {
    if(stage!=="form"||!row||busyRef.current||scanning||notice)return;
    if(profile==="or"&&pack&&!hasOperationData(row,"packing")&&!sameQR(confirmation,keys.qr))return setError("Scan the matching second QR before packing.");
    if(graftPack&&!hasOperationData(row,"packing")&&keys.autoScans?.length!==3)return setError("Scan the matching scion, rootstock and combination QR labels before packing.");
    const qtyField=mode+"Quantity", dateField=mode+"Date";
    if(!hasValue(form[dateField]))return setError(actionName+" date is required.");
    if(!hasValue(form[qtyField])||!Number.isFinite(Number(form[qtyField]))||Number(form[qtyField])<0)return setError("Enter a valid nonnegative "+actionName.toLowerCase()+" quantity.");
    for(const [field,label] of [["processingQuantity","processing"],...(!pack?[["packingQuantity","packing"]]:[])]){
      const limit=row.mapped[field];
      if(!hasValue(limit)||!Number.isFinite(Number(limit))||Number(limit)<0)return setError("Missing or invalid "+label+" quantity in the report.");
      if(Number(form[qtyField])>Number(limit)){
        setNotice({message:actionName+" quantity ("+form[qtyField]+") cannot exceed "+label+" quantity ("+limit+").",stay:true});
        return;
      }
    }
    await run(async()=>{
      const values={};
      for(const f of formFields)if(!locked.includes(f.id)&&hasValue(form[f.id]))values[f.id]=form[f.id];
      let result;
      try{result=await saveMappedReport(request({rowIndex:row.rowIndex,expected:row.mapped,expectedRecord:row.record,confirmation,values}));}
      catch(e){if(/quantity cannot exceed/i.test(e?.message||"")){setNotice({message:e.message,stay:true});return;}throw e;}
      if(!mounted.current)return;
      setRow(result.row);setRows([result.row]);setStage("finished");setStatus("Saved mapped cells. Formulas and unrelated columns left untouched.");
    });
  }
  const visibleFields=graftPack?[
    {id:"autoFirst",label:"Scion, Rootstock or Combination QR",done:keys.autoScans?.[0]},
    ...(keys.autoScans||[]).slice(1).map((v,i)=>({id:"autoDone"+i,label:"Confirmed grafting QR "+(i+2),done:v})),
    ...(stage==="autoConfirm"?[{id:"autoNext",label:"Next matching QR ("+((keys.autoScans?.length||1)+1)+" of 3)"}]:[])
  ]:scanFields.filter((f,i)=>scanFields.slice(0,i).every(x=>keys[x.id]));
  if(stage==="confirm")visibleFields.push({id:"confirmation",label:"Confirmation QR (same label)"});
  return <>
    <div className="card mapped-toolbar">
      <label className="field">{tr("Operation")}<select value={mode} onChange={e=>switchMode(e.target.value)} disabled={busy||!!scanning||!!notice}>{def.modes.map(m=><option key={m.id} value={m.id}>{tr(m.label)}</option>)}</select></label>
      <button onClick={()=>{reset();setEditing(true);}} disabled={busy||!!scanning||!!notice}>{tr("Report Settings")}</button>
      {!editing&&config&&<span>{config.sheetName} · {config.headerRow?tr("Header row ")+config.headerRow:tr("No header")}</span>}
    </div>
    {editing&&<MappingEditor key={mode} profile={profile} mode={mode} current={config} onSave={c=>{reset();setConfig(c);setEditing(false);setStatus("Report mapping saved.");}} onCancel={()=>setEditing(false)}/>}
    {!editing&&missing.length>0&&<div role="alert" className="alert alert-error">{tr("Missing required mappings: ")}{missing.map(k=>tr(def.fields.find(f=>f.id===k)?.label||k)).join(", ")}{tr(". Open Report Settings.")}</div>}
    {!editing&&config&&!missing.length&&<>
      <div className="card">
        <h3>{tr(actionName)}</h3>
        {visibleFields.map(({id,label,done})=><PackingScanInput key={id} label={label} done={done||(id==="confirmation"?confirmation:keys[id])}
          value={manual[id]||""} disabled={busy||!!scanning||!!notice} onScan={()=>openScan(id)}
          onChange={v=>setManual(x=>({...x,[id]:v}))} onAccept={()=>accept(id,manual[id])}/>)}
        {scanning&&<><p role="status">{tr("Scan ")}{tr(visibleFields.find(f=>f.id===scanning)?.label)||tr("the required label")}{tr(". Move away from the previous label before scanning.")}</p><button onClick={stopScan}>{tr("Cancel Scan")}</button></>}
        <div id={hostId} className="mapped-reader" style={{display:scanning?"block":"none"}}/>
        {stage==="scan"&&!scanning&&!busy&&!notice&&(graftPack?!!keys.autoScans?.length:scanFields.every(f=>keys[f.id]))&&<button onClick={()=>lookup(keys)}>{tr("Retry lookup")}</button>}
        <button onClick={reset} disabled={busy||!!notice}>{tr("Reset / New scan")}</button>
      </div>
      {stage==="select"&&<div className="card"><h3>{tr("Choose matching row")}</h3>
        {rows.map(r=><button key={r.rowIndex} onClick={()=>chooseRow(r)} disabled={busy||!!notice}>{tr("Row ")}{r.rowIndex}{recordField(r,"size","size")?tr(" · Size ")+recordField(r,"size","size"):""}{recordField(r,"number","no.")?tr(" · Report No. ")+recordField(r,"number","no."):""}{graftPack&&r.mapped.qr?tr(" · Combination ")+r.mapped.qr:""}</button>)}
      </div>}
      {["view","confirm","autoConfirm","form","finished"].includes(stage)&&<ReadRecord row={row}/>}
      {["view","finished"].includes(stage)&&<><button className="primary" onClick={beginForm} disabled={busy||!!notice}>{hasOperationData(row,mode)?tr("Edit "+actionName+" Form"):tr(actionName)}</button>
        {stage==="view"&&<button onClick={reset} disabled={busy||!!notice}>{hasOperationData(row,mode)?tr("Done"):tr("Cancel operation")}</button>}</>}
      {stage==="form"&&<div className="card"><h3>{tr(actionName+" Form")}</h3>
        {formFields.map(f=><label className="field" key={f.id}>{tr(f.label)}{locked.includes(f.id)?tr(" (formula protected)"):""}
          {f.id==="note"?<textarea rows={3} aria-label={tr(f.label)} value={form[f.id]??""} onChange={e=>setForm(x=>({...x,[f.id]:e.target.value}))} disabled={busy||locked.includes(f.id)||!!notice} placeholder={tr("Append note")}/>:
          <input aria-label={tr(f.label)} type={f.type==="number"?"number":f.type==="date"?"date":"text"} min={f.type==="number"?0:undefined} step={f.type==="number"?"any":undefined} value={form[f.id]??""} onChange={e=>setForm(x=>({...x,[f.id]:e.target.value}))} disabled={busy||locked.includes(f.id)||!!notice}/>}
          {f.type==="date"&&hasValue(row?.mapped?.[f.id])&&!dateInputValue(row.mapped[f.id])&&<small>{tr("Existing report date: ")}{row.mapped[f.id]}{tr(". Select the date explicitly to confirm.")}</small>}
        </label>)}
        <p>{tr("Validation: "+actionName+" quantity cannot exceed "+(pack?"processing":"processing or packing")+" quantity. Notes are appended to the existing record.")}</p>
        <button className="primary" onClick={save} disabled={busy||!!scanning||!!notice}>{busy?tr("Saving…"):tr("Save "+actionName)}</button>
        <button onClick={()=>{setStage("view");setForm({});setError("");setStatus("");}} disabled={busy||!!notice}>{tr("Cancel form")}</button>
      </div>}
      {stage==="finished"&&<button className="primary" onClick={reset} disabled={busy||!!notice}>{tr("Scan next")}</button>}
    </>}
    {error&&<div role="alert" className="alert alert-error">{tr(error)}</div>}
    {status&&<div role="status" className="alert alert-ok">{tr(status)}</div>}
    {notice&&<div className="mapped-packing-popup-backdrop"><section role="alertdialog" aria-modal="true" aria-label={tr("Scan message")} className="card mapped-packing-popup">
      <p>{tr(notice.message)}</p>{notice.retry?<><button className="primary" onClick={retryNotice}>{tr("Rescan")}</button><button onClick={reset}>{tr("Cancel operation")}</button></>:<button className="primary" onClick={notice.stay?()=>setNotice(null):reset}>{tr("OK")}</button>}
    </section></div>}
  </>;
}
