import {createElement,useEffect,useRef,useState} from "react";
import {lookupMappedReport,saveMappedStorage} from "../api/sheetsApi";
import {startQrScanner} from "../utils/qrScanner";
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
  const [popup,setPopup]=useState("");
  const [status,setStatus]=useState("");
  const mounted=useRef(true), busyRef=useRef(false), popupRef=useRef(false), sessionRef=useRef(null);
  const parentRef=useRef(""), queueRef=useRef([]), generation=useRef(0);
  const missing=config?reportRequiredFields(profile,mode).filter(f=>!config.mapping[f]):[];
  const hostId=kind=>"mapped-storage-"+profile+"-"+kind;
  const request=(extra={})=>({...config,profile,mode,...extra});
  const active=busy||!!scanning||!!parent;
  useEffect(()=>{onBusyChange(active);return ()=>onBusyChange(false);},[active,onBusyChange]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{
      mounted.current=false;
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
    generation.current++;
    await stopCamera();
    if(!mounted.current)return;
    parentRef.current="";setParent("");replaceQueue([]);
    setManualParent("");setManualChild("");setNote("");setStatus("");dismissPopup();
  }
  function switchMode(next) {
    // Switching operation is available only while idle, so update mode and
    // mapping synchronously before a new camera session can capture them.
    if(busyRef.current||sessionRef.current||parentRef.current)return;
    generation.current++;replaceQueue([]);setManualParent("");setManualChild("");setNote("");setStatus("");dismissPopup();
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
  async function acceptChild(value) {
    const v=String(value??"").trim(), selectedParent=parentRef.current;
    if(!v||!selectedParent||busyRef.current||popupRef.current)return;
    if(queueRef.current.some(x=>childKey(x.child)===childKey(v))) {
      showPopup("Duplicate ignored: "+v+" is already in this scan batch.");
      return;
    }
    if(queueRef.current.length>=100) {
      showPopup("100 items scanned. Save this batch before scanning more.");
      return;
    }
    busyRef.current=true;setBusy(true);setManualChild("");
    const token=generation.current;
    setStatus("Checking latest status for "+v+"…");
    try {
      const result=await lookupMappedReport(request({keys:{parent:selectedParent,child:v}}));
      if(!mounted.current||generation.current!==token)return;
      const state=result.storageState;
      if(!state||typeof state.allowed!=="boolean")throw new Error("Storage update required. Please contact the app administrator.");
      if(!state.allowed){setStatus("Scan rejected. Continue with another label.");showPopup(state.reason);return;}
      replaceQueue([...queueRef.current,{child:v,expectedLatest:state.latest||null}]);
      setStatus(v+" added. Scan the next "+childLabel+" or Save.");
    } catch(e) {
      if(mounted.current&&generation.current===token){setStatus("Scan not added.");showPopup(e.message||"Unable to check latest storage status.");}
    } finally {
      busyRef.current=false;if(mounted.current)setBusy(false);
    }
  }
  async function openCamera(kind) {
    if(busyRef.current||sessionRef.current||popupRef.current)return;
    const session={kind,cancelled:false,accepted:false,handle:null,ready:null,lastValue:""};
    sessionRef.current=session;setScanning(kind);
    try {
      session.ready=startQrScanner({elementId:hostId(kind),onScan:async value=>{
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
          await acceptChild(value);
        }
      }});
      const handle=await session.ready;session.handle=handle;
      if(session.cancelled||sessionRef.current!==session||!mounted.current)await handle.stop().catch(()=>{});
    } catch(e) {
      if(!session.cancelled&&mounted.current){sessionRef.current=null;setScanning("");showPopup(e.message||"Camera failed to start.");}
    }
  }
  async function save() {
    if(busyRef.current||popupRef.current||!parentRef.current||!queueRef.current.length)return;
    busyRef.current=true;setBusy(true);
    const token=generation.current;
    const selectedParent=parentRef.current, children=queueRef.current;
    await stopCamera();setStatus("Saving "+children.length+" scans…");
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
      <label className="field">Operation<select value={mode} onChange={e=>switchMode(e.target.value)} disabled={active||!!popup}>{def.modes.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
      <button onClick={()=>setEditing(true)} disabled={active||!!popup}>Report Settings</button>
      {!editing&&config&&<span>{config.sheetName} · {config.headerRow?"Header row "+config.headerRow:"No header"}</span>}
    </div>
    {editing&&createElement(MappingEditor,{key:mode,profile,mode,current:config,onSave:c=>{setConfig(c);setEditing(false);setStatus("Report mapping saved.");},onCancel:()=>setEditing(false)})}
    {!editing&&missing.length>0&&<div role="alert" className="alert alert-error">Missing required mappings: {missing.map(k=>def.fields.find(f=>f.id===k)?.label||k).join(", ")}. Open Report Settings.</div>}
    {!editing&&config&&!missing.length&&<>
      <div className="card">
        <h3>{def.modes.find(m=>m.id===mode).label}</h3>
        {!parent?<div className="mapped-scan-field">
          <strong>Scan {parentLabel} once</strong>
          {!scanning&&<button className="primary" onClick={()=>openCamera("parent")} disabled={busy||!!popup}>Start Scan</button>}
          <div id={hostId("parent")} className="mapped-reader" style={{display:scanning==="parent"?"block":"none"}}/>
          {scanning==="parent"&&<button onClick={stopCamera}>Cancel Scan</button>}
          {!scanning&&<div className="mapped-manual"><input aria-label={"Manual "+parentLabel} value={manualParent} onChange={e=>setManualParent(e.target.value)} placeholder="Or enter QR text" disabled={busy||!!popup}/><button onClick={()=>acceptParent(manualParent,false)} disabled={busy||!!popup||!manualParent.trim()}>Use value</button></div>}
        </div>:<>
          <strong>{parentLabel}: <span className="mapped-chip">{parent}</span></strong>
          <p>Scan multiple {childLabel} QR codes. Scanned: <strong>{queue.length}</strong></p>
          {!scanning&&<button className="primary" onClick={()=>openCamera("child")} disabled={busy||!!popup}>Start Scan</button>}
          <div id={hostId("child")} className="mapped-reader" style={{display:scanning==="child"?"block":"none"}}/>
          {scanning==="child"&&<button onClick={stopCamera}>Pause Scan</button>}
          {!scanning&&<div className="mapped-manual"><input aria-label={"Manual "+childLabel} value={manualChild} onChange={e=>setManualChild(e.target.value)} placeholder="Or enter QR text" disabled={busy||!!popup}/><button onClick={()=>acceptChild(manualChild)} disabled={busy||!!popup||!manualChild.trim()}>Use value</button></div>}
          {queue.length>0&&<div className="mapped-storage-queue">
            <h4>Scanned</h4>
            {queue.map(entry=><div key={childKey(entry.child)} className="mapped-scan-field">
              <strong>{entry.child}</strong>
              <span>{entry.expectedLatest?"Latest status: "+(entry.expectedLatest.mapped.membership||"IN")+" · "+parentLabel+": "+entry.expectedLatest.mapped.parent:"New record — will be created on Save"}</span>
              {entry.expectedLatest&&<details><summary>Existing record</summary><dl>{entry.expectedLatest.record.map(c=><div key={c.column}><dt>{c.header}</dt><dd>{c.value}</dd></div>)}</dl></details>}
              <button onClick={()=>replaceQueue(queueRef.current.filter(x=>x!==entry))} disabled={busy||!!popup}>Remove</button>
            </div>)}
          </div>}
          {config.mapping.note&&<label className="field">Note (append to each scanned record)<textarea value={note} onChange={e=>setNote(e.target.value)} disabled={busy||!!popup}/></label>}
          <button onClick={()=>{replaceQueue([]);if(sessionRef.current)sessionRef.current.lastValue="";setStatus("Cleared scans.");}} disabled={busy||!!popup||!queue.length}>Clear Scans</button>
          <button className="primary" onClick={save} disabled={busy||!!popup||!queue.length}>{busy?"Working…":"Save "+mode+" ("+queue.length+")"}</button>
          <button onClick={reset} disabled={busy||!!popup}>Cancel / New parent scan</button>
        </>}
      </div>
    </>}
    {status&&<div role="status" className="alert alert-ok">{status}</div>}
    {popup&&<div className="mapped-storage-modal-backdrop"><div className="card mapped-storage-modal" role="alertdialog" aria-modal="true" aria-label="Storage scan message"><p>{popup}</p><button className="primary" onClick={dismissPopup} autoFocus>OK</button></div></div>}
  </>;
}
