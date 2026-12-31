import { translateText as tr, APP_LANGUAGES, setLanguage, useT } from "../i18n";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadSettings, saveSettings, clearSettings } from "../store/settingsStore";
import { getHeaders } from "../api/sheetsApi";

function extractSpreadsheetId(url) {
  const m = String(url || "").match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return m ? m[1] : "";
}

export default function SetupPage() {
  const nav = useNavigate();
  const { lang } = useT();
  const existing = useMemo(() => loadSettings(), []);

  const [proxyUrl, setProxyUrl] = useState(existing?.proxyUrl || "");

  const [itemsUrl, setItemsUrl] = useState(existing?.itemsUrl || "");
  const [itemsSheetName, setItemsSheetName] = useState(existing?.itemsSheetName || "MASTER LIST");

  const [headers, setHeaders] = useState([]);
  // Support both legacy (keyColumn) and normalized (itemsKeyColumn)
  const [keyColumn, setKeyColumn] = useState(existing?.itemsKeyColumn || existing?.keyColumn || "");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const itemsSpreadsheetId = extractSpreadsheetId(itemsUrl);

  const loadColumns = async () => {
    setError("");
    setMsg("");

    if (!proxyUrl.trim()) return setError("Proxy URL is required (Cloudflare Worker URL).");
    if (!itemsSpreadsheetId) return setError("Items Sheet link invalid (cannot find spreadsheet ID).");
    if (!itemsSheetName.trim()) return setError("Items tab name is required.");

    // Save proxy so API calls work
    saveSettings({ proxyUrl: proxyUrl.trim() });

    setLoading(true);
    try {
      const h = await getHeaders(itemsSpreadsheetId, itemsSheetName.trim());
      setHeaders(h);
      if (!keyColumn && h.length) setKeyColumn(h[0]);
      setMsg("Columns loaded. Please choose Key Column.");
    } catch (e) {
      setError(e.message || "Failed to load columns.");
    } finally {
      setLoading(false);
    }
  };

  const saveAll = () => {
    setError("");
    setMsg("");

    if (!proxyUrl.trim()) return setError("Proxy URL is required.");
    if (!itemsSpreadsheetId) return setError("Items Sheet link invalid.");
    if (!itemsSheetName.trim()) return setError("Items tab name is required.");
    if (!keyColumn.trim()) return setError("Key Column is required. Click Load Columns first.");

    // Save both keys so every page + the API layer stays consistent.
    saveSettings({
      proxyUrl: proxyUrl.trim(),

      itemsUrl,
      itemsSpreadsheetId,
      itemsSheetName: itemsSheetName.trim(),
      keyColumn: keyColumn.trim(),
      itemsKeyColumn: keyColumn.trim(),
    });

    nav("/items", { replace: true });
  };

  const doClear = () => {
    clearSettings();
    // The display language is independent of report connection settings.
    setLanguage(lang);
    setProxyUrl("");
    setItemsUrl("");
    setItemsSheetName("MASTER LIST");
    setHeaders([]);
    setKeyColumn("");
    setMsg("Cleared saved settings.");
    setError("");
  };

  return (
    <div className="page" style={{ maxWidth: 780 }}>
      <h2>{tr("Setup")}</h2>

      <div className="card">
        <h3>{tr("Language settings")}</h3>
        <label className="field" htmlFor="app-language">
          {tr("Language")}
          <select id="app-language" value={lang} onChange={e => setLanguage(e.target.value)}>
            {APP_LANGUAGES.map(option => <option key={option.id} value={option.id} lang={option.id}>{option.label}</option>)}
          </select>
        </label>
        <p role="status" style={{fontSize:13,opacity:0.8}}>{tr("Changes apply immediately (no need to save setup).")}</p>
      </div>

      {error && <div className="alert alert-error">{tr(error)}</div>}
      {msg && <div className="alert alert-ok">{tr(msg)}</div>}

      <div className="card">
        <h3>{tr("1) Proxy URL")}</h3>
        <label className="field">{tr("Cloudflare Worker URL")}<input
            value={proxyUrl}
            onChange={(e) => setProxyUrl(e.target.value)}
            placeholder="https://xxxx.workers.dev"
          />
        </label>
      </div>

      <div className="card">
        <h3>{tr("2) Items Sheet (942 - Vine Master Inventory)")}</h3>
        <label className="field">{tr("Google Sheet link")}<input
            value={itemsUrl}
            onChange={(e) => setItemsUrl(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/..."
          />
        </label>
        <label className="field">{tr("Tab name")}<input value={itemsSheetName} onChange={(e) => setItemsSheetName(e.target.value)} />
        </label>

        <button onClick={loadColumns} disabled={loading}>
          {loading ? tr("Loading...") : tr("Load Columns")}
        </button>

        {headers.length > 0 && (
          <label className="field" style={{ marginTop: 10 }}>{tr("Key Column (QR contains this value)")}<select value={keyColumn} onChange={(e) => setKeyColumn(e.target.value)}>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="card">
        <div style={{ fontSize: 13, opacity: 0.8 }}>{tr("Harvest Log setup is now inside the ")}<strong>{tr("Harvest")}</strong>{tr(" tab (only required if you use Harvest).")}</div>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={saveAll} className="primary">{tr("Save Setup")}</button>
        <button onClick={doClear}>{tr("Clear Saved Setup")}</button>
      </div>
    </div>
  );
}
