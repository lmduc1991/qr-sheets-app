import { translateText as tr } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { getMappedReportTabs, getMappedReportSchema, lookupMappedReport, saveMappedReport, saveMappedStorage } from "../api/sheetsApi";
import { loadSettings, saveSettings } from "../store/settingsStore";
import { startQrScanner } from "../utils/qrScanner";
import { getPhotoCount } from "../store/harvestStore";
import HarvestCapture from "./HarvestCapture";
import ExportHarvestZipButton from "./ExportHarvestZipButton";
import { REPORT_PROFILES, REPORT_GROUPS, isStorageProfile, reportRequiredFields, reportScanFields, requiresConfirmation, reportSheetId } from "../utils/reportProfiles";
import MappedStorageReport from "./MappedStorageReport";
import "./MappedReport.css";
import MappedPacking from "./MappedPacking";
import { harvestShootError } from "../utils/harvestValidation";

const getProfile = (profile, mode) => {
  const profiles=loadSettings()?.mappedReportProfiles||{};
  return profiles[profile+":"+mode]||profiles[profile]||null;
};
function setProfile(profile, mode, config, shared) {
  const profiles={...(loadSettings()?.mappedReportProfiles||{})};
  if(shared) {
    profiles[profile]=config;
    for(const m of REPORT_PROFILES[profile].modes) delete profiles[profile+":"+m.id];
  } else profiles[profile+":"+mode]=config;
  saveSettings({mappedReportProfiles:profiles});
}
const today = () => {const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
const normalizeQR = value => {
  let v=String(value??"").trim();
  while(v.length>=2 && ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))) v=v.slice(1,-1).trim();
  return v;
};
const sameQR = (a,b) => {
  const x=normalizeQR(a), y=normalizeQR(b);
  return !!x && !!y && (x===y||(/^\d+$/.test(x)&&/^\d+$/.test(y)&&x.replace(/^0+(?=\d)/,"")===y.replace(/^0+(?=\d)/,"")));
};
function MappingEditor({profile, mode, current, onSave, onCancel}) {
  const def=REPORT_PROFILES[profile], [url,setUrl]=useState(current?.url||"");
  const [sheetName,setSheetName]=useState(current?.sheetName||"");
  const [headerRow,setHeaderRow]=useState(String(current?.headerRow??1));
  const [tabs,setTabs]=useState([]),[tabsId,setTabsId]=useState("");
  const [schema,setSchema]=useState(null),[selected,setSelected]=useState({});
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const [shared,setShared]=useState(current?.shared!==false);
  const id=reportSheetId(url);
  const validHeader=headerRow!==""&&Number.isInteger(Number(headerRow))&&Number(headerRow)>=0;
  async function loadTabs() {
    if(!id) return setError("Paste a valid Google Sheets link.");
    setBusy(true);setError("");setSchema(null);setTabs([]);setTabsId("");
    try {
      const list=await getMappedReportTabs(id);
      setTabs(list);setTabsId(id);
      setSheetName(prev=>list.includes(prev)?prev:(list[0]||""));
    } catch(e) {setError(e.message||"Unable to load tabs.");} finally {setBusy(false);}
  }
  async function loadHeaders() {
    if(id!==tabsId||!sheetName||!validHeader) return setError("Load tabs, select a tab and enter a valid header row.");
    setBusy(true);setError("");setSchema(null);
    try {
      const sc=await getMappedReportSchema({spreadsheetId:id,sheetName,headerRow:Number(headerRow)});
      setSchema({...sc,id,sheetName,headerRow:Number(headerRow)});
      const prior=current?.spreadsheetId===id&&current?.sheetName===sheetName&&current?.headerRow===Number(headerRow)?current.mapping:{};
      const next={};
      for(const f of def.fields) {
        const existing=prior?.[f.id];
        if(existing) {
          const matches=sc.columns.filter(c=>Number(headerRow)===0?c.column===existing.column:c.header===existing.header);
          if(matches.length===1) next[f.id]=String(matches[0].column);
        }
      }
      setSelected(next);
    } catch(e) {setError(e.message||"Cannot load report columns.");} finally {setBusy(false);}
  }
  function save() {
    if(!schema||schema.id!==id||schema.sheetName!==sheetName||schema.headerRow!==Number(headerRow)) return setError("Reload the report columns.");
    const mapping={}, occupied=new Set();
    for(const f of def.fields) {
      if(!selected[f.id]) continue;
      const c=schema.columns.find(x=>x.column===Number(selected[f.id]));
      if(!c) return setError("Column changed; load headers again.");
      if(Number(headerRow)&&schema.columns.filter(x=>x.header===c.header).length!==1) return setError('Header "'+c.header+'" is duplicated. Rename duplicates before mapping.');
      if(occupied.has(c.column)) return setError("Two fields cannot use the same column.");
      occupied.add(c.column);
      mapping[f.id]={column:c.column,header:c.header};
    }
    const missing=reportRequiredFields(profile,mode).filter(k=>!mapping[k]);
    if(missing.length) return setError("Required mapping missing: "+missing.map(k=>tr(def.fields.find(f=>f.id===k)?.label||k)).join(", "));
    const useShared=isStorageProfile(profile)||shared;
    const config={url,spreadsheetId:id,sheetName,sheetId:schema.sheetId,headerRow:Number(headerRow),mapping,shared:useShared};
    setProfile(profile,mode,config,useShared);onSave(config);
  }
  return <section className="card mapped-editor">
    <h3>{tr("Report setup · ")}{tr(def.label)}</h3>
    <p>{tr("Choose an existing report. Only mapped input cells will be written. A formula in a mapped input column is protected at save time.")}</p>
    {error&&<div role="alert" className="alert alert-error">{tr(error)}</div>}
    <label className="field">{tr("Google Sheets report link")}<input value={url} onChange={e=>{setUrl(e.target.value);setTabs([]);setTabsId("");setSchema(null);setSheetName("");}} disabled={busy} placeholder="https://docs.google.com/spreadsheets/d/..." />
    </label>
    <button className="primary" onClick={loadTabs} disabled={busy||!id}>{tr("Load Tabs")}</button>
    {tabsId===id&&tabs.length>0&&<>
      <label className="field">{tr("Report tab")}<select value={sheetName} onChange={e=>{setSheetName(e.target.value);setSchema(null);}} disabled={busy}>{tabs.map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="field">{tr("Header row (0 = no header)")}<input type="number" min="0" step="1" value={headerRow} onChange={e=>{setHeaderRow(e.target.value);setSchema(null);}} disabled={busy}/></label>
      <button className="primary" onClick={loadHeaders} disabled={busy||!validHeader||!sheetName}>{tr("Load Headers / Columns")}</button>
    </>}
    {busy&&<p role="status">{tr("Loading report structure…")}</p>}
    {schema&&<>
      <p>{tr("Map values by header name. Column letters help identify the current physical location. Unmapped fields are untouched.")}</p>
      <div className="mapped-mapping">
        {def.fields.map(f=><label className="mapped-map-line" key={f.id}>
          <span>{tr(f.label)}{reportRequiredFields(profile,mode).includes(f.id)?" *":""}{f.type==="read"?tr(" (read only)"):""}</span>
          <select aria-label={tr("Map ")+tr(f.label)} value={selected[f.id]||""} onChange={e=>setSelected(x=>({...x,[f.id]:e.target.value}))}>
            <option value="">{tr("Do not map")}</option>
            {schema.columns.map(c=><option value={String(c.column)} key={c.column}>{c.header||tr("Column ")+c.letter} ({c.letter}){c.formulaSample?tr(" · formula detected"):""}</option>)}
          </select>
        </label>)}
      </div>
      {!isStorageProfile(profile)&&<label className="mapped-checkbox">
        <input type="checkbox" checked={shared} onChange={e=>setShared(e.target.checked)}/>{tr(" Use this same mapping for all modes in ")}{tr(def.label)}{tr(" (replaces any mode-specific mappings)")}</label>}
      <button className="primary" onClick={save}>{tr("Save Mapping")}</button>
    </>}
    {current&&<button onClick={onCancel} disabled={busy}>{tr("Cancel")}</button>}
  </section>;
}

function ReadRecord({row}) {
  return row?<div className="card mapped-record"><h3>{tr("Report row ")}{row.rowIndex}</h3>
    <div className="mapped-details">{row.record.map(c=><div key={c.column}><strong>{c.header} ({c.column})</strong><span>{c.value}</span></div>)}</div>
  </div>:null;
}

function ScanningProfile({profile,onBusyChange}) {
  const def=REPORT_PROFILES[profile];
  const [mode,setMode]=useState(def.modes[0].id), [config,setConfig]=useState(()=>getProfile(profile,def.modes[0].id));
  const [editing,setEditing]=useState(!config),[keys,setKeys]=useState({}),[manual,setManual]=useState({});
  const [firstLabelType,setFirstLabelType]=useState("scion");
  const [rows,setRows]=useState([]),[row,setRow]=useState(null),[locked,setLocked]=useState([]);
  const [form,setForm]=useState({}),[loaded,setLoaded]=useState(false),[finished,setFinished]=useState(false);
  const [formMode,setFormMode]=useState("create");
  const [error,setError]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
  const [scanning,setScanning]=useState(""),[confirmation,setConfirmation]=useState("");
  const sessionRef=useRef(null), busyRef=useRef(false), mounted=useRef(true);
  const harvestFlow=profile==="harvest";
  const storage=isStorageProfile(profile), keepFirst=(storage||profile==="label"&&mode==="many");
  const scanFields=reportScanFields(profile,mode);
  const missing=config?reportRequiredFields(profile,mode).filter(f=>!config.mapping[f]):[];
  const formFields=def.modes.find(m=>m.id===mode).write.map(f=>def.fields.find(x=>x.id===f)).filter(f=>config?.mapping[f.id]);
  const request=(extra={})=>({...config,profile,mode,keys:{...keys,firstLabelType},...extra});
  const hostId="mapped-report-qr-reader-"+profile;
  useEffect(()=>{onBusyChange(busy||!!scanning);return ()=>onBusyChange(false);},[busy,scanning,onBusyChange]);
  useEffect(()=>{if(scanning)document.getElementById(hostId)?.scrollIntoView({block:"center",behavior:"smooth"});},[scanning,hostId]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{
      mounted.current=false;
      const old=sessionRef.current;
      if(old){old.cancelled=true; if(old.handle) old.handle.stop().catch(()=>{});}
    };
  },[]);
  async function stopScan() {
    const old=sessionRef.current;
    sessionRef.current=null;
    if(old){old.cancelled=true; if(old.handle) await old.handle.stop().catch(()=>{});}
    if(mounted.current) setScanning("");
  }
  async function run(fn) {
    if(busyRef.current) return;
    busyRef.current=true;setBusy(true);setError("");
    try {await fn();} catch(e) {if(mounted.current){setError(e?.message||"Operation failed.");setStatus("");}}
    finally {busyRef.current=false;if(mounted.current)setBusy(false);}
  }
  function fillForm(selected, protectedFields=locked) {
    const initial={};
    for(const f of formFields) {
      if(f.id==="note"||f.id==="photoCount") continue;
      // Existing row values are displayed separately. Date defaults apply only when blank.
      const value=selected?.mapped?.[f.id];
      initial[f.id]=String(value??"").trim()!==""?String(value):(f.type==="date"?today():"");
    }
    setForm(initial);setRow(selected);
    // A prepopulated QR is not yet a completed operation. Only that operation's
    // actual values count; zero is valid data, and notes/timestamps are shared.
    const hasData=harvestFlow&&formFields.some(f=>f.id!=="note"&&!protectedFields.includes(f.id)&&String(selected?.mapped?.[f.id]??"").trim()!=="");
    setFormMode(hasData?"view":"create");
  }
  async function lookup(next, verified=confirmation) {
    if(!config||missing.length||editing) return;
    if(harvestFlow&&!sameQR(verified,next.qr)) return;
    let missingProcessing=false;
    await run(async()=>{
      setStatus("Searching report…");setLoaded(false);setRows([]);setRow(null);
      const result=await lookupMappedReport(request({keys:{...next,firstLabelType},confirmation:verified}));
      if(!mounted.current) return;
      if(profile==="harvest"&&mode==="processing"&&!result.rows?.length) {
        missingProcessing=true;return;
      }
      setRows(result.rows||[]);setLocked(result.lockedFields||[]);setLoaded(true);setFinished(false);
      if(result.rows?.length===1) fillForm(result.rows[0],result.lockedFields||[]);
      else if(!result.rows?.length) setForm({});
      if(result.created) setStatus(profile==="label"?"New label pair added for review. It is NOT a verified match.":"QR not found. New report row created.");
      else if(result.rows?.length>1) setStatus("Multiple matching rows. Select the correct row.");
      else if(result.rows?.length===1) {
        const labelStatus=String(result.rows[0].mapped.result||"").trim().toUpperCase();
        setStatus(profile==="label"?
          (!labelStatus||["MATCH","MATCHED","PASS","VERIFIED","OK"].includes(labelStatus)?"Label matched: existing report pair.":"Existing pair has status "+labelStatus+". Review required."):
          "Existing report record found.");
      }
      else setStatus(mode==="OUT"?"No membership found. OUT cannot be completed.":"New membership. Confirm IN to create a report row.");
    });
    if(missingProcessing&&mounted.current) {
      window.alert(tr("QR not found in the processing report. Scan another label."));
      reset(false);
      return {field:"qr",keys:{}};
    }
  }
  async function accept(field, value, scanKeys=keys) {
    const v=String(value||"").trim(); if(!v) return setError("Enter or scan a QR value.");
    if(field==="confirmation") {
      setManual(prev=>({...prev,confirmation:""}));
      if(!sameQR(v,scanKeys.qr)) {
        setConfirmation("");
        setError("");setStatus("Scan the matching confirmation label.");
        window.alert(tr("Confirmation label does not match. Scan the corresponding label again."));
        return {field:"confirmation",keys:scanKeys};
      } else {setConfirmation(v);setError("");setStatus("Confirmation label matched.");return lookup(scanKeys,v);}
    }
    const next={...scanKeys,[field]:v};setKeys(next);setManual(prev=>({...prev,[field]:""}));setError("");
    if(scanFields.every(f=>next[f.id])) {
      if(harvestFlow) {
        setStatus("Scan the matching second label.");
        // Require a fresh scan action so the still-visible first label cannot
        // accidentally confirm itself as the second physical label.
        return;
      }
      return lookup(next);
    }
  }
  async function openScan(field, scanKeys=keys) {
    if(busyRef.current||sessionRef.current) return;
    setError("");setScanning(field);
    const session={accepted:false,cancelled:false,handle:null};sessionRef.current=session;
    try {
      const handle=await startQrScanner({elementId:hostId,onScan:async value=>{
        if(session.cancelled||session.accepted||sessionRef.current!==session||!mounted.current)return;
        session.accepted=true;await stopScan();
        if(mounted.current) {
          const retry=await accept(field,value,scanKeys);
          if(retry&&mounted.current) await openScan(retry.field,retry.keys);
        }
      }});
      session.handle=handle;
      if(session.cancelled||session.accepted||sessionRef.current!==session||!mounted.current) await handle.stop().catch(()=>{});
    } catch(e) {
      if(!session.cancelled&&mounted.current) {sessionRef.current=null;setScanning("");setError(e.message||"Camera failed to start.");}
    }
  }
  function reset(keep=false) {
    stopScan(); const next={};
    if(keep&&storage) next.parent=keys.parent;
    if(keep&&profile==="label"&&mode==="many")next.second=keys.second;
    setKeys(next);setManual({});setRows([]);setRow(null);setLocked([]);setForm({});setLoaded(false);setFinished(false);setFormMode("create");setConfirmation("");setStatus("");setError("");
  }
  function switchMode(next) {reset();setMode(next);const c=getProfile(profile,next);setConfig(c);setEditing(!c);}
  async function save() {
    if(!loaded||finished||busyRef.current||scanning||(harvestFlow&&formMode==="view")) return;
    if(!storage&&!row) return setError("Select a record first.");
    if(storage&&mode==="OUT"&&!row) return setError("Cannot OUT an item that is not in this container.");
    if(storage&&rows.length>1) return setError("Resolve duplicate membership rows before saving.");
    if(requiresConfirmation(profile,mode)&&!sameQR(confirmation,keys.qr))return setError("Scan the corresponding confirmation label.");
    const savingHarvest=profile==="harvest"&&mode==="harvest";
    if(savingHarvest) {
      const effective=f=>locked.includes(f)?row?.mapped?.[f]:form[f];
      const message=harvestShootError(form.shootCount===""?row?.mapped?.shootCount:effective("shootCount"),effective("shoot1"),effective("shoot2"));
      if(message) {window.alert(tr(message));setError(message);return;}
    }
    await run(async()=>{
      const values={};
      for(const f of formFields) {
        if(locked.includes(f.id)) continue;
        if(f.id==="photoCount"&&profile==="harvest"&&mode==="harvest") {const count=getPhotoCount(row?.mapped?.qr||keys.qr);if(count>0||!row?.mapped?.photoCount)values[f.id]=count;}
        // Shoot cells alone can be explicitly cleared during an edit, so changing
        // a two-shoot record to one never leaves the old second length behind.
        else if(savingHarvest&&["shoot1","shoot2"].includes(f.id)&&form[f.id]===""&&String(row?.mapped?.[f.id]??"").trim()!=="")values[f.id]="";
        else if(form[f.id]!==undefined&&String(form[f.id]).trim()!=="")values[f.id]=form[f.id];
      }
      const params=request({rowIndex:row?.rowIndex,expected:row?.mapped,expectedRecord:row?.record,values,confirmation});
      setStatus("Saving mapped cells…");
      const result=storage?await saveMappedStorage(params):await saveMappedReport(params);
      if(!mounted.current)return;
      setRow(result.row);setRows([result.row]);setFinished(true);
      if(harvestFlow) {fillForm(result.row);setFormMode("view");}
      setStatus(result.created?"QR not found. New report row created and saved.":storage?mode+" saved.":"Saved mapped cells. Formulas and unrelated columns left untouched.");
    });
  }
  function scannerField(field,label) {
    const done=field==="confirmation"?confirmation:keys[field];
    return <div className="mapped-scan-field" key={field}>
      <strong>{tr(label)}</strong>{done?<span className="mapped-chip">{done}</span>:<>
        <button className="primary" onClick={()=>openScan(field)} disabled={busy||!!scanning}>{tr("Start Scan")}</button>
        <div className="mapped-manual"><input aria-label={tr("Manual ")+tr(label)} value={manual[field]||""} onChange={e=>setManual(x=>({...x,[field]:e.target.value}))} disabled={busy||!!scanning} placeholder={tr("Or enter QR text")}/>
        <button onClick={()=>accept(field,manual[field])} disabled={busy||!!scanning||!String(manual[field]||"").trim()}>{tr("Use value")}</button></div>
      </>}
    </div>;
  }
  return <>
    <div className="card mapped-toolbar">
      <label className="field">{tr("Operation")}<select value={mode} onChange={e=>switchMode(e.target.value)} disabled={busy||!!scanning}>{def.modes.map(m=><option key={m.id} value={m.id}>{tr(m.label)}</option>)}</select></label>
      <button onClick={()=>{reset();setEditing(true);}} disabled={busy||!!scanning}>{tr("Report Settings")}</button>
      {!editing&&config&&<span>{config.sheetName} · {config.headerRow?tr("Header row ")+config.headerRow:tr("No header")}</span>}
      {profile==="harvest"&&<ExportHarvestZipButton/>}
    </div>
    {editing&&<MappingEditor key={mode} profile={profile} mode={mode} current={config} onSave={c=>{reset();setConfig(c);setEditing(false);setStatus("Report mapping saved.");}} onCancel={()=>setEditing(false)}/>}
    {!editing&&missing.length>0&&<div role="alert" className="alert alert-error">{tr("Missing required mappings: ")}{missing.map(k=>tr(def.fields.find(f=>f.id===k)?.label||k)).join(", ")}{tr(". Open Report Settings.")}</div>}
    {!editing&&config&&!missing.length&&<>
      <div className="card">
        <h3>{tr(def.modes.find(m=>m.id===mode).label)}</h3>
        {profile==="graft"&&mode==="packing"&&<label className="field">{tr("First QR type (used only for a newly created row)")}<select value={firstLabelType} onChange={e=>setFirstLabelType(e.target.value)} disabled={!!keys.firstLabel||busy||!!scanning}><option value="scion">{tr("Scion")}</option><option value="rootstock">{tr("Rootstock")}</option></select></label>}
        {scanFields.map((f,i)=>scanFields.slice(0,i).every(x=>keys[x.id])?scannerField(f.id,f.label):null)}
        {harvestFlow&&keys.qr&&scannerField("confirmation","Confirmation QR (same label)")}
        {scanning&&<button onClick={stopScan}>{tr("Cancel Scan")}</button>}
        <div id={hostId} className="mapped-reader" style={{display:scanning?"block":"none"}}/>
        {!loaded&&!scanning&&!busy&&scanFields.every(f=>keys[f.id])&&(!harvestFlow||sameQR(confirmation,keys.qr))&&<button onClick={()=>lookup(keys)}>{tr("Retry lookup")}</button>}
        <button onClick={()=>reset(false)} disabled={busy}>{tr("Reset / New scan")}</button>
        {keepFirst&&loaded&&!finished&&<button onClick={()=>reset(true)} disabled={busy||!!scanning}>{storage?tr("Skip child"):tr("Next label A")}</button>}
      </div>
      {rows.length>1&&<div className="card">
        <h3>{tr("Choose matching row")}</h3>
        {rows.map(r=><button className={row?.rowIndex===r.rowIndex?"primary":""} key={r.rowIndex} onClick={()=>{fillForm(r);setFinished(false);}} disabled={busy||!!scanning}>{tr("Row ")}{r.rowIndex}{r.mapped.size?" · "+r.mapped.size:""}{r.mapped.number?tr(" · No. ")+r.mapped.number:""}</button>)}
      </div>}
      <ReadRecord row={row}/>
      {loaded&&(!finished||harvestFlow)&&(row||storage&&mode==="IN"&&rows.length===0)&&profile!=="label"&&<div className="card">
        <h3>{harvestFlow?(mode==="harvest"?tr("Harvest Form"):tr("Processing Form")):storage?tr("Confirm ")+mode:tr("Enter mapped values")}</h3>
        {harvestFlow&&formMode==="view"&&<p>{tr("Saved information. Press Edit to make changes.")}</p>}
        {profile==="harvest"&&mode==="harvest"&&row&&formMode!=="view"&&<><h4>{tr("Harvest photos")}</h4><HarvestCapture itemId={row.mapped.qr||keys.qr}/></>}
        {formFields.map(f=>f.id==="photoCount"?<p key={f.id}>{tr("Photo count is taken from the photos captured for this QR.")}</p>:<label className="field" key={f.id}>{tr(f.label)}{locked.includes(f.id)?tr(" (formula protected)"):""}
          <input type={f.type==="number"?"number":"text"} min={f.type==="number"?0:undefined} step="any" value={harvestFlow&&formMode==="view"?String(row?.mapped?.[f.id]??""):(form[f.id]??"")} onChange={e=>setForm(x=>({...x,[f.id]:e.target.value}))} disabled={busy||locked.includes(f.id)||(harvestFlow&&formMode==="view")} placeholder={f.type==="date"?"YYYY-MM-DD":f.id==="note"?tr("Append note"):""}/>
        </label>)}
        {harvestFlow&&<button className="primary" style={formMode==="create"?{filter:"blur(0.4px)"}:undefined} disabled={formMode!=="view"||busy||!!scanning} onClick={()=>{fillForm(row);setFormMode("edit");setFinished(false);setStatus("");}}>{tr("Edit")}</button>}
        {(!harvestFlow||formMode!=="view")&&<button className="primary" onClick={save} disabled={busy||!!scanning||(requiresConfirmation(profile,mode)&&!sameQR(confirmation,keys.qr))}>{busy?tr("Saving…"):storage?tr("Save ")+mode:tr("Save mapped values")}</button>}
        {harvestFlow&&formMode==="edit"&&<button onClick={()=>{fillForm(row);setFormMode("view");setError("");setStatus("");}}>{tr("Cancel edit")}</button>}
        {harvestFlow&&formMode==="view"&&!finished&&<button className="primary" onClick={()=>reset(false)}>{tr("Scan next")}</button>}
      </div>}
      {finished&&<button className="primary" onClick={()=>reset(keepFirst)}>{tr("Scan next")}</button>}
    </>}
    {error&&<div role="alert" className="alert alert-error">{tr(error)}</div>}
    {status&&<div role="status" className="alert alert-ok">{tr(status)}</div>}
  </>;
}

export default function MappedReport({group,children}) {
  const [mapped,setMapped]=useState(()=>!!loadSettings()?.mappedReportActiveGroups?.[group]);
  const profiles=REPORT_GROUPS[group];
  const [profile,setProfileId]=useState(profiles[0]);
  const [operationBusy,setOperationBusy]=useState(false);
  function toggle(v) {
    saveSettings({mappedReportActiveGroups:{...(loadSettings()?.mappedReportActiveGroups||{}),[group]:v}});
    setMapped(v);
  }
  return <>
    <div className="mapped-mode-bar" aria-label={tr("Scanning workflow")}>
      <button className={!mapped?"primary":""} onClick={()=>toggle(false)} disabled={operationBusy}>{tr("Existing workflow")}</button>
      <button className={mapped?"primary":""} onClick={()=>toggle(true)} disabled={operationBusy}>{tr("Custom Report")}</button>
    </div>
    {!mapped?children:<div className="page mapped-report">
      {profiles.length>1&&<div className="card"><label className="field">{tr("Report operation")}<select value={profile} onChange={e=>setProfileId(e.target.value)} disabled={operationBusy}>{profiles.map(p=><option key={p} value={p}>{tr(REPORT_PROFILES[p].label)}</option>)}</select></label></div>}
      <h2>{tr(REPORT_PROFILES[profile].label)}</h2>
      {isStorageProfile(profile)
        ? <MappedStorageReport key={profile} profile={profile} onBusyChange={setOperationBusy} MappingEditor={MappingEditor} getProfile={getProfile}/>
        : group==="packing"
        ? <MappedPacking key={profile} profile={profile} onBusyChange={setOperationBusy} getProfile={getProfile} mappingEditor={MappingEditor} readRecord={ReadRecord}/>
        : <ScanningProfile key={profile} profile={profile} onBusyChange={setOperationBusy}/>}
    </div>}
  </>;
}
