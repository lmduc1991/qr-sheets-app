import { translateText as tr } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { loadSettings, saveSettings, onSettingsChange } from "../store/settingsStore";
import {
  getSheetTabs,
  appendBagStorage,
  appendBinStorage,
  getExistingChildrenForParent,
} from "../api/sheetsApi";
import { startQrScanner } from "../utils/qrScanner";
import StorageScanFrame,{ useStorageScanFeedback } from "../components/StorageScanFrame";

function extractSpreadsheetId(url) {
  const m = String(url || "").match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return m ? m[1] : "";
}

function uniq(arr) {
  return Array.from(new Set((arr || []).map((x) => String(x || "").trim()).filter(Boolean)));
}

export default function BinStoragePage() {
  const [settings, setSettings] = useState(() => loadSettings());
  useEffect(() => onSettingsChange(setSettings), []);

  const [setupOpen, setSetupOpen] = useState(false);
  const [setupMsg, setSetupMsg] = useState("");
  const [setupErr, setSetupErr] = useState("");
  const [setupSaving, setSetupSaving] = useState(false);

  const [storageUrl, setStorageUrl] = useState(settings?.storageUrl || "");
  const storageSpreadsheetId = extractSpreadsheetId(storageUrl);

  const [tabs, setTabs] = useState([]);
  const [tabsLoading, setTabsLoading] = useState(false);

  const [bagStorageSheetName, setBagStorageSheetName] = useState(settings?.bagStorageSheetName || "");
  const [binStorageSheetName, setBinStorageSheetName] = useState(settings?.binStorageSheetName || "");

  useEffect(() => {
    setStorageUrl(settings?.storageUrl || "");
    setBagStorageSheetName(settings?.bagStorageSheetName || "");
    setBinStorageSheetName(settings?.binStorageSheetName || "");
  }, [settings?.storageUrl, settings?.bagStorageSheetName, settings?.binStorageSheetName]);

  const storageReady =
    !!settings?.storageSpreadsheetId && !!settings?.bagStorageSheetName && !!settings?.binStorageSheetName;

  const loadTabs = async () => {
    setSetupErr("");
    setSetupMsg("");

    if (!settings?.proxyUrl) return setSetupErr("Missing Proxy URL. Go to Setup first.");
    if (!storageSpreadsheetId) return setSetupErr("Storage Sheet link invalid (cannot find spreadsheet ID).");

    setTabsLoading(true);
    try {
      const list = await getSheetTabs(storageSpreadsheetId);
      setTabs(list);

      if (!bagStorageSheetName) {
        const d = list.find((n) => n.toLowerCase().includes("bag")) || "";
        if (d) setBagStorageSheetName(d);
      }
      if (!binStorageSheetName) {
        const d = list.find((n) => n.toLowerCase().includes("bin")) || "";
        if (d) setBinStorageSheetName(d);
      }

      setSetupMsg(`Loaded ${list.length} tab(s). Choose where to write Bag and Bin scans.`);
    } catch (e) {
      setSetupErr(e.message || "Failed to load sheet tabs.");
    } finally {
      setTabsLoading(false);
    }
  };

  const saveStorageSetup = async () => {
    setSetupErr("");
    setSetupMsg("");

    if (!settings?.proxyUrl) return setSetupErr("Missing Proxy URL. Go to Setup first.");
    if (!storageSpreadsheetId) return setSetupErr("Storage Sheet link invalid (cannot find spreadsheet ID).");
    if (!String(bagStorageSheetName || "").trim()) return setSetupErr("Select a tab for Bag scans.");
    if (!String(binStorageSheetName || "").trim()) return setSetupErr("Select a tab for Bin scans.");

    setSetupSaving(true);
    try {
      saveSettings({
        storageUrl,
        storageSpreadsheetId,
        bagStorageSheetName: bagStorageSheetName.trim(),
        binStorageSheetName: binStorageSheetName.trim(),
      });
      setSetupMsg("Bin Storage settings saved.");
      setSetupOpen(false);
    } catch (e) {
      setSetupErr(e.message || "Failed to save Bin Storage settings.");
    } finally {
      setSetupSaving(false);
    }
  };

  const [mode, setMode] = useState("bag");
  const [step, setStep] = useState("idle");

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const [parentLabel, setParentLabel] = useState("");
  const [children, setChildren] = useState([]);

  const existingSetRef = useRef(new Set());
  const [existingCount, setExistingCount] = useState(0);

  const [isSaving, setIsSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const sessionRef = useRef(null), generation = useRef(0), mounted = useRef(true);
  const childrenRef = useRef([]), parentRef = useRef(""), savingRef = useRef(false);
  const membershipsRef = useRef(null);
  const feedback = useStorageScanFeedback();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      generation.current++;
      const s = sessionRef.current;sessionRef.current=null;
      if(s){s.cancelled=true;if(s.handle)s.handle.stop().catch(()=>{});}
    };
  }, []);

  const popup = (msg) => {
    try { alert(tr(String(msg || ""))); } catch { /* ignore */ }
  };

  function replaceChildren(next) {
    childrenRef.current=next;setChildren(next);
  }

  async function stopScanner() {
    const session=sessionRef.current;
    sessionRef.current=null;
    if(session) {
      session.cancelled=true;
      const handle=session.handle||await session.ready?.catch(()=>null);
      if(handle)await handle.stop().catch(()=>{});
    }
    if(mounted.current)setScanning(false);
  }

  async function startScanner(domId,onScan,kind) {
    if(sessionRef.current)return;
    const session={cancelled:false,accepted:false,handle:null,ready:null,lastValue:""};
    sessionRef.current=session;
    setScanning(true);
    try {
      session.ready=startQrScanner({
        elementId:domId,
        fps:kind==="child"?24:18,
        onScan:async decodedText=>{
          if(!mounted.current||session.cancelled||sessionRef.current!==session||savingRef.current)return;
          const v=String(decodedText||"").trim();
          if(!v||session.lastValue===v)return;
          session.lastValue=v;
          if(kind==="parent"){
            if(session.accepted)return;
            session.accepted=true;
          }
          // No arbitrary cooldown between distinct child labels.
          await onScan(v);
        },
      });
      const handle=await session.ready;session.handle=handle;
      if(session.cancelled||sessionRef.current!==session||!mounted.current)await handle.stop().catch(()=>{});
    } catch(e) {
      if(!session.cancelled&&mounted.current){
        sessionRef.current=null;setScanning(false);
        throw e;
      }
    }
  }

  async function resetFlow() {
    generation.current++;feedback.clear();
    await stopScanner();
    if(!mounted.current)return;
    setStatus("");setError("");
    parentRef.current="";setParentLabel("");
    replaceChildren([]);
    existingSetRef.current=new Set();membershipsRef.current=null;
    setExistingCount(0);setStep("idle");
  }

  function acceptChild(v,parent) {
    if(savingRef.current||!parentRef.current||parentRef.current!==parent)return;
    let msg="";
    if(childrenRef.current.includes(v))msg=`Duplicate ignored: "${v}" already scanned.`;
    else if(existingSetRef.current.has(v))msg=mode==="bag"
      ? `Duplicate ignored: Bag "${parent}" already contains vine "${v}".`
      : `Duplicate ignored: Bin "${parent}" already contains bag "${v}".`;
    else {
      const assigned=membershipsRef.current?.get(v);
      if(assigned&&assigned!==parent)msg=mode==="bag"
        ? `Vine "${v}" already belongs to another bag: "${assigned}".`
        : `Bag "${v}" already belongs to another bin: "${assigned}".`;
    }
    if(msg){feedback.clear();popup(msg);setStatus(msg);return;}
    // Use a synchronous queue ref, so fast consecutive camera callbacks
    // cannot lose a child or read a stale React state value.
    replaceChildren([...childrenRef.current,v]);
    if(membershipsRef.current){
      feedback.succeed();setStatus(v+" added. Scan the next label.");
    }else{
      // Legacy backends don't return complete membership information.
      // Keep scans usable there, but never give a verified green signal for
      // a tentative scan whose cross-container status is still unknown.
      setStatus(v+" queued. Membership will be checked on Save.");
    }
  }

  async function startChildren(parent) {
    try {await startScanner("storage-children-reader",v=>acceptChild(v,parent),"child");}
    catch(e){if(mounted.current)setError(e.message||"Failed to start scanner.");}
  }

  async function begin() {
    if(savingRef.current)return;
    setError("");setStatus("");
    if(!storageReady){
      setError("Storage settings missing. Open Bin Storage Settings and complete setup first.");
      return;
    }
    await resetFlow();
    if(!mounted.current)return;
    const token=generation.current;
    setStep("scanParent");
    setStatus(mode==="bag"?"Scan Bag label first.":"Scan Bin label first.");
    try {
      await startScanner("storage-parent-reader",async label=>{
        if(savingRef.current||generation.current!==token)return;
        await stopScanner();
        if(!mounted.current||generation.current!==token)return;
        const p=String(label||"").trim();
        parentRef.current=p;setParentLabel(p);replaceChildren([]);
        setStatus("Loading existing records...");setError("");
        try {
          const snapshot=await getExistingChildrenForParent({mode,parentLabel:p,includeMemberships:true});
          if(!mounted.current||generation.current!==token)return;
          const cleaned=uniq(snapshot.children);
          existingSetRef.current=new Set(cleaned);
          membershipsRef.current=Array.isArray(snapshot.memberships)
            ? new Map(snapshot.memberships.map(x=>[String(x.child).trim(),String(x.parent).trim()])):null;
          setExistingCount(cleaned.length);
        }catch(e){
          if(!mounted.current||generation.current!==token)return;
          existingSetRef.current=new Set();membershipsRef.current=null;
          setExistingCount(0);
          setError(e.message||"Failed to load existing records. Duplicates will be blocked on Save.");
        }
        if(!mounted.current||generation.current!==token)return;
        setStep("scanChildren");
        setStatus(mode==="bag"?"Now bulk scan Vine labels into this Bag.":"Now bulk scan Bag labels into this Bin.");
        await startChildren(p);
      },"parent");
    }catch(e){
      if(!mounted.current||generation.current!==token)return;
      await resetFlow();setError(e?.message||"Failed to start scanner.");
    }
  }

  const removeChild = (v) => replaceChildren(childrenRef.current.filter(x=>x!==v));

  const save = async () => {
    if(savingRef.current)return;
    setError("");setStatus("");
    const p=parentRef.current, items=childrenRef.current;
    if(!p)return setError("Missing parent label. Scan Bag/Bin first.");
    if(!items.length)return setError("No scanned items yet.");
    savingRef.current=true;setIsSaving(true);
    setStatus("Saving...");
    const token=generation.current;
    try{
      await stopScanner();feedback.clear();
      if(mode==="bag")await appendBagStorage({bagLabel:p,vineIds:items});
      else await appendBinStorage({binLabel:p,bagLabels:items});
      if(!mounted.current||generation.current!==token)return;
      parentRef.current="";setParentLabel("");replaceChildren([]);
      existingSetRef.current=new Set();membershipsRef.current=null;
      setExistingCount(0);setStep("idle");
      setStatus(mode==="bag"?"Saved Bag → Vines.":"Saved Bin → Bags.");
    }catch(e){
      if(!mounted.current||generation.current!==token)return;
      popup(e?.message||"Save failed.");setStatus("");
      setError(e.message||"Save failed.");setStep("scanChildren");
    }finally{
      savingRef.current=false;if(mounted.current)setIsSaving(false);
    }
  };

  if (!settings?.proxyUrl) return <div className="page">{tr("Please go to Setup first.")}</div>;

  return (
    <div className="page">
      <h2>{tr("Bin Storage")}</h2>

      <div className="card" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={() => {
            setSetupOpen((v) => !v);
            setSetupErr("");
            setSetupMsg("");
          }}
        >
          {setupOpen ? tr("Close Bin Storage Settings") : tr("Bin Storage Settings")}
        </button>
      </div>

      {(setupOpen || !storageReady) && (
        <div className="card" style={{ marginTop: 10 }}>
          <h3>{tr("Bin Storage Sheet Setup")}</h3>

          {setupErr && <div className="alert alert-error">{tr(setupErr)}</div>}
          {setupMsg && <div className="alert alert-ok">{tr(setupMsg)}</div>}

          <label className="field">{tr("Google Sheet link (contains your storage tabs)")}<input
              value={storageUrl}
              onChange={(e) => setStorageUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
            />
          </label>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="primary" onClick={loadTabs} disabled={tabsLoading || !storageSpreadsheetId}>
              {tabsLoading ? tr("Loading Tabs…") : tr("Load Tabs")}
            </button>
          </div>

          <div className="grid" style={{ marginTop: 12 }}>
            <label className="field">{tr("Bag scan → write to tab")}<select value={bagStorageSheetName} onChange={(e) => setBagStorageSheetName(e.target.value)}>
                <option value="">{tr("-- Select tab --")}</option>
                {tabs.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">{tr("Bin scan → write to tab")}<select value={binStorageSheetName} onChange={(e) => setBinStorageSheetName(e.target.value)}>
                <option value="">{tr("-- Select tab --")}</option>
                {tabs.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button className="primary" onClick={saveStorageSetup} disabled={setupSaving}>
            {setupSaving ? tr("Saving...") : tr("Save Bin Storage Setup")}
          </button>

          <div style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}>{tr("Tip: Create tabs first in Google Sheets, then click “Load Tabs”, then choose where each scan mode writes.")}</div>
        </div>
      )}

      {(status || error) && (
        <div className="card" style={{ marginTop: 10 }}>
          {status && <div className="alert">{tr(status)}</div>}
          {error && <div className="alert alert-error">{tr(error)}</div>}
        </div>
      )}

      {step === "idle" && (
        <div className="card">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button className={mode === "bag" ? "primary" : ""} onClick={() => setMode("bag")} disabled={isSaving}>{tr("Bag → Vines")}</button>
            <button className={mode === "bin" ? "primary" : ""} onClick={() => setMode("bin")} disabled={isSaving}>{tr("Bin → Bags")}</button>
          </div>

          <div style={{ marginTop: 10 }}>
            <p>{tr("Ready. Click Start Scanning.")}</p>
            <button className="primary" onClick={begin} disabled={!storageReady || isSaving}>{tr("Start Scanning")}</button>
            {!storageReady && (
              <div style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}>{tr("Please complete Bin Storage setup above first.")}</div>
            )}
          </div>
        </div>
      )}

      {step === "scanParent" && (
        <div className="card">
          <p>{mode === "bag" ? tr("Scan Bag Label") : tr("Scan Bin Label")}</p>
          <StorageScanFrame id="storage-parent-reader" />
          <button style={{ marginTop: 10 }} onClick={resetFlow} disabled={isSaving}>{tr("Cancel")}</button>
        </div>
      )}

      {step === "scanChildren" && (
        <div className="card">
          <div style={{ fontWeight: 800 }}>{tr("Parent: ")}<span style={{ fontWeight: 700 }}>{parentLabel}</span>
          </div>

          <p style={{ marginTop: 8 }}>
            {mode === "bag" ? tr("Now scan vine labels (bulk)") : tr("Now scan bag labels (bulk)")}{tr(". Scanned: ")}<strong>{children.length}</strong>
          </p>

          <div style={{ marginTop: 6, fontSize: 13, opacity: 0.85 }}>{tr("Existing already in sheet for this parent: ")}<strong>{existingCount}</strong>
          </div>

          <StorageScanFrame id="storage-children-reader" visible={scanning} pulse={feedback.pulse}/>
          {!scanning&&!isSaving&&<button className="primary" onClick={()=>startChildren(parentRef.current)}>{tr("Resume Scan")}</button>}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button
              onClick={() => {
                if (isSaving) return;
                replaceChildren([]);feedback.clear();
                if(sessionRef.current)sessionRef.current.lastValue="";
                setStatus("Cleared scans.");
              }}
              disabled={isSaving}
            >{tr("Clear Scans")}</button>

            <button className="primary" onClick={save} disabled={isSaving || !parentLabel || children.length === 0}>
              {isSaving ? tr("Saving...") : tr("Save")}
            </button>

            <button onClick={resetFlow} disabled={isSaving}>{tr("Cancel")}</button>
          </div>

          {children.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 800, marginBottom: 8 }}>{tr("Scanned")}</div>
              <div
                style={{
                  maxHeight: 220,
                  overflow: "auto",
                  border: "1px solid #eee",
                  borderRadius: 12,
                  padding: 10,
                  background: "#fafafa",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {children.map((v) => (
                  <div
                    key={v}
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      padding: "6px 10px",
                      borderRadius: 999,
                      border: "1px solid #ddd",
                      background: "#fff",
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>{v}</span>
                    <button onClick={() => removeChild(v)} style={{ padding: "2px 8px" }} disabled={isSaving}>{tr("Remove")}</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
