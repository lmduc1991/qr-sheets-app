import { translateText as tr } from "../i18n";
import {createElement,useEffect,useRef,useState} from "react";
import {lookupMappedReport,lookupMappedStorageBatch,saveMappedStorage} from "../api/sheetsApi";
import {startQrScanner} from "../utils/qrScanner";
import StorageScanFrame,{useStorageScanFeedback} from "./StorageScanFrame";
import {REPORT_PROFILES,reportRequiredFields} from "../utils/reportProfiles";

// Match QR comparisons in the backend, including numeric IDs with leading zeros.
function childKey(value) {
  let s=String(value??"").trim();
  while(s.length>=2&&((s.startsWith('"')&&s.endsWith('"'))||(s.startsWith("'")&&s.endsWith("'"))))s=s.slice(1,-1).trim();
  return /^\d+$/.test(s)?s.replace(/^0+(?=\d)/,""):s;
}

/**
 * Same batch workflow as the original Bin Storage: one parent, a continuous
 * child scan queue, preview/remove scanned items, then one explicit Save.
 */
export default function MappedStorageReport({profile,onBusyChange,MappingEditor,getProfile}) {
  const def=REPORT_PROFILES[profile];
  const parentLabel=def.fields.find(f=>f.id==="parent").label;
  const childLabel=def.fields.find(f=>f.id==="child").label;
  const [mode,setMode]=useState(def.modes[0].id);
  const [config,setConfig]=useState(()=>getProfile(profile,def.modes[0].id));
  const [editing,setEditing]=useState(!config);
  const [parent,setParent]=useState("");
  const [queue,setQueue]=useState([]);
  const [manualParent,setManualParent]=useState("");
  const [manualChild,setManualChild]=useState("");
  const [note,setNote]=useState("");
  const [scanning,setScanning]=useState("");
  const [busy,setBusy]=useState(false);
  const [pendingCount,setPendingCount]=useState(0);
  const feedback=useStorageScanFeedback();
  const [popup,setPopup]=useState("");
  const [status,setStatus]=useState("");
  const mounted=useRef(true), busyRef=useRef(false), popupRef=useRef(false), sessionRef=useRef(null);
  const parentRef=useRef(""), queueRef=useRef([]), generation=useRef(0);
  // Distinct child labels are captured continuously, even while the previous
  // validation is in flight. A single worker validates each pending burst.
  const pendingRef=useRef([]), pendingKeys=useRef(new Set()), workerRef=useRef(null);
  const canBatchRef=useRef(true);
  const missing=config?reportRequiredFields(profile,mode).filter(f=>!config.mapping[f]):[];
  const hostId=kind=>"mapped-storage-"+profile+"-"+kind;
  const request=(extra={})=>({...config,profile,mode,...extra});
  const active=busy||!!scanning||!!parent;
  useEffect(()=>{onBusyChange(active);return ()=>onBusyChange(false);},[active,onBusyChange]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{
      mounted.current=false;
      generation.current++;
      clearPending(false);
      const s=sessionRef.current;
      sessionRef.current=null;
      if(s){s.cancelled=true;if(s.handle)s.handle.stop().catch(()=>{});}
    };
  },[]);
  function showPopup(message) {
    if(!mounted.current)return;
    popupRef.current=true;setPopup(message);
  }
  function dismissPopup() {
    popupRef.current=false;setPopup("");
    // A rejection pauses new camera input until acknowledged, but labels
    // already collected immediately before it are not lost.
    void flushPending();
  }
  function clearPending(update=true) {
    for(const entry of pendingRef.current)entry.resolve(false);
    if(workerRef.current)for(const entry of workerRef.current.entries)entry.resolve(false);
    pendingRef.current=[];pendingKeys.current.clear();workerRef.current=null;
    if(update)setPendingCount(0);
  }
  function replaceQueue(next) {
    queueRef.current=next;setQueue(next);
  }
  async function stopCamera() {
    const session=sessionRef.current;
    sessionRef.current=null;
    if(session) {
      session.cancelled=true;
      const handle=session.handle||await session.ready?.catch(()=>null);
      if(handle)await handle.stop().catch(()=>{});
    }
    if(mounted.current)setScanning("");
  }
  async function reset() {
    generation.current++;clearPending();feedback.clear();
    await stopCamera();
    if(!mounted.current)return;
    parentRef.current="";setParent("");replaceQueue([]);
    setManualParent("");setManualChild("");setNote("");setStatus("");dismissPopup();
  }
  function switchMode(next) {
    // Switching operation is available only while idle, so update mode and
    // mapping synchronously before a new camera session can capture them.
    if(busyRef.current||sessionRef.current||parentRef.current)return;
    generation.current++;clearPending();feedback.clear();replaceQueue([]);setManualParent("");setManualChild("");setNote("");setStatus("");dismissPopup();
    setMode(next);const c=getProfile(profile,next);setConfig(c);setEditing(!c);
  }
  async function acceptParent(value,fromCamera) {
    const v=String(value??"").trim();
    if(!v||parentRef.current||busyRef.current)return;
    const token=generation.current;
    if(fromCamera)await stopCamera();
    if(!mounted.current||generation.current!==token)return;
    parentRef.current=v;setParent(v);setManualParent("");
    setStatus("Parent selected. Scan multiple "+childLabel+" QR codes.");
    if(fromCamera)void openCamera("child");
  }
  async function checkEntries(entries,selectedParent) {
    // Keep deployment compatibility with the previous single-child API. Use
    // it automatically only when the server explicitly lacks the batch action.
    if(entries.length>1&&canBatchRef.current) {
      try {
        const r=await lookupMappedStorageBatch(request({parent:selectedParent,children:entries.map(x=>x.child)}));
        if(!Array.isArray(r.results)||r.results.length!==entries.length||r.results.some((item,i)=>childKey(item.child)!==childKey(entries[i].child)))throw new Error("Unexpected storage validation response. Scan again.");
        return r.results;
      } catch(e) {
        if(!/^Unknown action:\s*mappedStorageLookupBatch$/i.test(e.message||""))throw e;
        canBatchRef.current=false;
      }
    }
    const results=[];
    for(const entry of entries) {
      try {
        const r=await lookupMappedReport(request({keys:{parent:selectedParent,child:entry.child}}));
        results.push({child:entry.child,storageState:r.storageState});
      } catch(e) {results.push({child:entry.child,error:e.message||"Unable to check latest storage status."});}
    }
    return results;
  }
  async function flushPending() {
    if(!mounted.current||workerRef.current||popupRef.current||busyRef.current||!parentRef.current||!pendingRef.current.length)return;
    const entries=pendingRef.current.splice(0), selectedParent=parentRef.current;
    const token=generation.current, worker={entries};
    workerRef.current=worker;
    try {
      let results;
      try {results=await checkEntries(entries,selectedParent);}
      catch(e){results=entries.map(entry=>({child:entry.child,error:e.message||"Unable to check latest storage status."}));}
      if(!mounted.current||generation.current!==token||workerRef.current!==worker)return;
      const accepted=[],rejected=[];
      for(let i=0;i<entries.length;i++){
        const entry=entries[i], result=results[i], state=result.storageState;
        pendingKeys.current.delete(childKey(entry.child));
        if(result.error||!state||typeof state.allowed!=="boolean"){
          rejected.push(entry.child+": "+(result.error||"Storage update required. Please contact the app administrator."));
          entry.resolve(false);
        }else if(!state.allowed){
          rejected.push(state.reason||entry.child+": Scan rejected.");
          entry.resolve(false);
        }else{
          accepted.push({child:entry.child,expectedLatest:state.latest||null});
          entry.resolve(true);
        }
      }
      if(accepted.length) {
        replaceQueue([...queueRef.current,...accepted]);
        // Never acknowledge a parent, unvalidated child, failed check, or stale result.
        // For a validated burst, one pulse confirms the newly visible accepted count.
        if(entries.some((entry,i)=>entry.camera&&results[i].storageState?.allowed===true&&!results[i].error))feedback.succeed();
        setStatus(accepted.length===1?accepted[0].child+" added. Scan the next "+childLabel+" or Save.":accepted.length+" "+childLabel+" scans added. Scan the next or Save.");
      }else if(rejected.length){feedback.clear();setStatus("Scan not added.");}
      if(rejected.length)showPopup(rejected.join("\n"));
      setPendingCount(pendingKeys.current.size);
    } finally {
      if(workerRef.current===worker) {
        workerRef.current=null;
        if(mounted.current&&generation.current===token&&!popupRef.current)void flushPending();
      }
    }
  }
  async function acceptChild(value,fromCamera=false) {
    const v=String(value??"").trim(), k=childKey(v);
    if(!k||!parentRef.current||busyRef.current||popupRef.current)return false;
    // Repeated frames of a label currently under validation cannot trigger a
    // duplicate alert, additional request or green flash.
    if(pendingKeys.current.has(k))return false;
    if(queueRef.current.some(x=>childKey(x.child)===k)) {
      feedback.clear();showPopup("Duplicate ignored: "+v+" is already in this scan batch.");
      return false;
    }
    if(queueRef.current.length+pendingKeys.current.size>=100) {
      showPopup("100 items scanned. Save this batch before scanning more.");
      return false;
    }
    setManualChild("");
    setStatus("Checking latest status for "+v+"…");
    return new Promise(resolve=>{
      pendingKeys.current.add(k);
      pendingRef.current.push({child:v,camera:fromCamera,resolve});
      setPendingCount(pendingKeys.current.size);
      void flushPending();
    });
  }
  async function openCamera(kind) {
    if(busyRef.current||sessionRef.current||popupRef.current)return;
    const session={kind,cancelled:false,accepted:false,handle:null,ready:null,lastValue:""};
    sessionRef.current=session;setScanning(kind);
    try {
      session.ready=startQrScanner({elementId:hostId(kind),fps:kind==="child"?24:18,onScan:async value=>{
        if(!mounted.current||session.cancelled||sessionRef.current!==session)return;
        if(kind==="parent") {
          if(session.accepted)return;
          session.accepted=true;
          await acceptParent(value,true);
        } else {
          if(busyRef.current||popupRef.current)return;
          // Keep the camera open, but do not repeatedly process a stationary
          // QR while the operator moves to the next label.
          const k=childKey(value);
          if(!k||session.lastValue===k)return;
          session.lastValue=k;
          await acceptChild(value,true);
        }
      }});
      const handle=await session.ready;session.handle=handle;
      if(session.cancelled||sessionRef.current!==session||!mounted.current)await handle.stop().catch(()=>{});
    } catch(e) {
      if(!session.cancelled&&mounted.current){sessionRef.current=null;setScanning("");showPopup(e.message||"Camera failed to start.");}
    }
  }
  async function save() {
    if(busyRef.current||popupRef.current||pendingKeys.current.size||!parentRef.current||!queueRef.current.length)return;
    busyRef.current=true;setBusy(true);
    const token=generation.current;
    const selectedParent=parentRef.current, children=queueRef.current;
    await stopCamera();feedback.clear();setStatus("Saving "+children.length+" scans…");
    try {
      const result=await saveMappedStorage(request({parent:selectedParent,children,values:{note}}));
      if(!mounted.current||generation.current!==token)return;
      if(result.count!==children.length)throw new Error("Unexpected save response. Check the report before retrying.");
      const saved=result.count;
      parentRef.current="";setParent("");replaceQueue([]);setManualParent("");setManualChild("");setNote("");
      setStatus(saved+" "+childLabel+" scan(s) saved as "+mode+".");
    } catch(e) {
      if(mounted.current&&generation.current===token){setStatus("Batch not confirmed. Review the report and remove or rescan any changed items.");showPopup(e.message||"Storage save failed.");}
    } finally {
      busyRef.current=false;if(mounted.current)setBusy(false);
    }
  }
  return <>
    <div className="card mapped-toolbar">
      <label className="field">{tr("Operation")}<select value={mode} onChange={e=>switchMode(e.target.value)} disabled={active||!!popup}>{def.modes.map(m=><option key={m.id} value={m.id}>{tr(m.label)}</option>)}</select></label>
      <button onClick={()=>setEditing(true)} disabled={active||!!popup}>{tr("Report Settings")}</button>
      {!editing&&config&&<span>{config.sheetName} · {config.headerRow?tr("Header row ")+config.headerRow:tr("No header")}</span>}
    </div>
    {editing&&createElement(MappingEditor,{key:mode,profile,mode,current:config,onSave:c=>{setConfig(c);setEditing(false);setStatus("Report mapping saved.");},onCancel:()=>setEditing(false)})}
    {!editing&&missing.length>0&&<div role="alert" className="alert alert-error">{tr("Missing required mappings: ")}{missing.map(k=>tr(def.fields.find(f=>f.id===k)?.label||k)).join(", ")}{tr(". Open Report Settings.")}</div>}
    {!editing&&config&&!missing.length&&<>
      <div className="card">
        <h3>{tr(def.modes.find(m=>m.id===mode).label)}</h3>
        {!parent?<div className="mapped-scan-field">
          <strong>{tr("Scan ")}{tr(parentLabel)}{tr(" once")}</strong>
          {!scanning&&<button className="primary" onClick={()=>openCamera("parent")} disabled={busy||!!popup}>{tr("Start Scan")}</button>}
          <StorageScanFrame id={hostId("parent")} className="mapped-reader" visible={scanning==="parent"}/>
          {scanning==="parent"&&<button onClick={stopCamera}>{tr("Cancel Scan")}</button>}
          {!scanning&&<div className="mapped-manual"><input aria-label={tr("Manual ")+tr(parentLabel)} value={manualParent} onChange={e=>setManualParent(e.target.value)} placeholder={tr("Or enter QR text")} disabled={busy||!!popup}/><button onClick={()=>acceptParent(manualParent,false)} disabled={busy||!!popup||!manualParent.trim()}>{tr("Use value")}</button></div>}
        </div>:<>
          <strong>{parentLabel}: <span className="mapped-chip">{parent}</span></strong>
          <p>{tr("Scan multiple ")}{tr(childLabel)}{tr(" QR codes. Scanned: ")}<strong>{queue.length}</strong>
            {pendingCount>0&&<>{tr(" · Checking: ")}<strong>{pendingCount}</strong></>}
          </p>
          {!scanning&&<button className="primary" onClick={()=>openCamera("child")} disabled={busy||!!popup}>{tr("Start Scan")}</button>}
          <StorageScanFrame id={hostId("child")} className="mapped-reader" visible={scanning==="child"} pulse={feedback.pulse}/>
          {scanning==="child"&&<button onClick={stopCamera}>{tr("Pause Scan")}</button>}
          {!scanning&&<div className="mapped-manual"><input aria-label={tr("Manual ")+tr(childLabel)} value={manualChild} onChange={e=>setManualChild(e.target.value)} placeholder={tr("Or enter QR text")} disabled={busy||!!popup}/><button onClick={()=>acceptChild(manualChild)} disabled={busy||!!popup||!manualChild.trim()}>{tr("Use value")}</button></div>}
          {queue.length>0&&<div className="mapped-storage-queue">
            <h4>{tr("Scanned")}</h4>
            {queue.map(entry=><div key={childKey(entry.child)} className="mapped-scan-field">
              <strong>{entry.child}</strong>
              <span>{entry.expectedLatest?tr("Latest status: ")+(entry.expectedLatest.mapped.membership||tr("IN"))+" · "+tr(parentLabel)+": "+entry.expectedLatest.mapped.parent:tr("New record — will be created on Save")}</span>
              {entry.expectedLatest&&<details><summary>{tr("Existing record")}</summary><dl>{entry.expectedLatest.record.map(c=><div key={c.column}><dt>{c.header}</dt><dd>{c.value}</dd></div>)}</dl></details>}
              <button onClick={()=>replaceQueue(queueRef.current.filter(x=>x!==entry))} disabled={busy||pendingCount>0||!!popup}>{tr("Remove")}</button>
            </div>)}
          </div>}
          {config.mapping.note&&<label className="field">{tr("Note (included on each new event)")}<textarea value={note} onChange={e=>setNote(e.target.value)} disabled={busy||!!popup}/></label>}
          <button onClick={()=>{replaceQueue([]);feedback.clear();if(sessionRef.current)sessionRef.current.lastValue="";setStatus("Cleared scans.");}} disabled={busy||pendingCount>0||!!popup||!queue.length}>{tr("Clear Scans")}</button>
          <button className="primary" onClick={save} disabled={busy||pendingCount>0||!!popup||!queue.length}>{busy?tr("Working…"):tr("Save ")+mode+" ("+queue.length+")"}</button>
          <button onClick={reset} disabled={busy||!!popup}>{tr("Cancel / New parent scan")}</button>
        </>}
      </div>
    </>}
    {status&&<div role="status" className="alert">{tr(status)}</div>}
    {popup&&<div className="mapped-storage-modal-backdrop"><div className="card mapped-storage-modal" role="alertdialog" aria-modal="true" aria-label={tr("Storage scan message")}><p style={{whiteSpace:"pre-line"}}>{popup.split("\n").map(line=>tr(line)).join("\n")}</p><button className="primary" onClick={dismissPopup} autoFocus>{tr("OK")}</button></div></div>}
  </>;
}
