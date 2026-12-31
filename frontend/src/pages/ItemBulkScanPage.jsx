import { translateText as tr } from "../i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { loadSettings } from "../store/settingsStore";
import { getHeaders, bulkUpdate } from "../api/sheetsApi";
import { startQrScanner } from "../utils/qrScanner";

export default function ItemBulkScanPage() {
  const settings = useMemo(() => loadSettings(), []);
  const keyColumn = settings?.itemsKeyColumn || settings?.keyColumn || "";

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const [headers, setHeaders] = useState([]);
  const [keys, setKeys] = useState([]);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [isScanning, setIsScanning] = useState(false);

  const scannerRef = useRef(null);
  const lastScanRef = useRef({ value: "", ts: 0 });

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {
        // ignore
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const startScanner = async () => {
    if (scannerRef.current) return;

    setError("");
    setStatus("");
    setIsScanning(true);

    try {
      scannerRef.current = await startQrScanner({
        elementId: "bulk-scan-reader",
        onScan: async (decodedText) => {
          const key = String(decodedText || "").trim();
          if (!key) return;

          const now = Date.now();
          if (lastScanRef.current.value === key && now - lastScanRef.current.ts < 1200) return;
          lastScanRef.current = { value: key, ts: now };

          setKeys((prev) => Array.from(new Set([...prev.map(String), String(key)])));
        },
      });
    } catch (e) {
      await stopScanner();
      setError(e?.message || "Failed to start scanner.");
    }
  };

  const loadCols = async () => {
    setError("");
    setStatus("Loading columns...");
    try {
      const h = await getHeaders(settings.itemsSpreadsheetId, settings.itemsSheetName);
      setHeaders(h);
      setStatus("Columns loaded.");
    } catch (e) {
      setStatus("");
      setError(e.message || "Failed to load columns.");
    }
  };

  const doBulkUpdate = async () => {
    setError("");
    if (keys.length === 0) return setError("No scanned keys yet.");

    const patch = {};
    Object.keys(form).forEach((k) => {
      const v = String(form[k] ?? "").trim();
      if (!v) return;
      if (k === keyColumn) return;
      patch[k] = v;
    });

    if (Object.keys(patch).length === 0) return setError("No fields entered. Fill at least 1 field to update.");

    setIsSaving(true);
    try {
      const r = await bulkUpdate(keys, patch);
      setStatus(`Bulk updated: ${r.updated || 0}. Not found: ${(r.notFound || []).length}`);
      setEditing(false);
    } catch (e) {
      setStatus("");
      setError(e.message || "Bulk update failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeKey = (k) => setKeys((prev) => prev.filter((x) => String(x) !== String(k)));

  useEffect(() => {
    loadCols();
    return () => stopScanner();
  }, []);

  if (!settings?.proxyUrl) return <div>{tr("Please go to Setup first.")}</div>;

  return (
    <div className="card">
      <h3>{tr("Bulk Scan")}</h3>

      {status && <div className="alert">{tr(status)}</div>}
      {error && <div className="alert alert-error">{tr(error)}</div>}

      <p>{tr("Scan many QR codes. Keys scanned: ")}<strong>{keys.length}</strong>
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {!isScanning ? (
          <button className="primary" onClick={startScanner} disabled={isSaving}>{tr("Start Scanning")}</button>
        ) : (
          <button style={{ marginTop: 10 }} onClick={stopScanner} disabled={isSaving}>{tr("Stop")}</button>
        )}
      </div>

      <div style={{ marginTop: 10, display: isScanning ? "block" : "none" }}>
        <div id="bulk-scan-reader" />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
        <button className="primary" onClick={() => setEditing((v) => !v)} disabled={isSaving}>
          {editing ? tr("Cancel Edit") : tr("Edit")}
        </button>
        <button
          onClick={() => {
            setKeys([]);
            setForm({});
            setStatus("Cleared scanned keys.");
          }}
          disabled={isSaving}
        >{tr("Clear Scans")}</button>

        {keys.length > 0 && (
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(keys.join("\n"));
                setStatus("Copied scanned keys to clipboard.");
              } catch {
                setError("Copy failed (clipboard not available).");
              }
            }}
            disabled={isSaving}
          >{tr("Copy All")}</button>
        )}
      </div>

      {keys.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>{tr("Scanned Items")}</div>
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
            {keys.map((k) => (
              <div
                key={k}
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
                <span style={{ fontWeight: 700 }}>{k}</span>
                <button onClick={() => removeKey(k)} style={{ padding: "2px 8px" }} disabled={isSaving}>{tr("Remove")}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {editing && (
        <>
          <p style={{ marginTop: 12 }}>{tr("Fill only fields you want to update. Blank fields keep existing values.")}</p>

          <div className="grid">
            {headers
              .filter((h) => h && h !== keyColumn)
              .map((h) => (
                <label className="field" key={h}>
                  {h}
                  <input
                    value={form[h] ?? ""}
                    onChange={(e) => setForm((prev) => ({ ...prev, [h]: e.target.value }))}
                    placeholder={tr("leave blank to keep existing")}
                    disabled={isSaving}
                  />
                </label>
              ))}
          </div>

          <button className="primary" onClick={doBulkUpdate} disabled={isSaving}>
            {isSaving ? tr("Saving...") : tr("Save Bulk Update")}
          </button>
        </>
      )}
    </div>
  );
}
