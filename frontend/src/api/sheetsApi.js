
 // src/api/sheetsApi.js
import { loadSettings, saveSettings } from "../store/settingsStore";

const mem = {
  tabs: new Map(),
  items: new Map(),
  harvest: new Map(),
  packing: new Map(),
};

function now() {
  return Date.now();
}

function getCached(map, key) {
  const v = map.get(key);
  if (!v) return null;
  if (v.expiresAt && v.expiresAt < now()) {
    map.delete(key);
    return null;
  }
  return v.data;
}

function setCached(map, key, data, ttlMs) {
  map.set(key, {
    data,
    expiresAt: ttlMs ? now() + ttlMs : 0,
  });
}

function normalizeSettings() {
  const s = loadSettings() || {};

  const itemsKeyColumn = String(
    s.itemsKeyColumn || s.keyColumn || ""
  ).trim();

  const itemsSpreadsheetId = String(
    s.itemsSpreadsheetId || ""
  ).trim();

  const itemsSheetName = String(
    s.itemsSheetName || ""
  ).trim();

  if (itemsKeyColumn && !s.itemsKeyColumn) {
    try {
      saveSettings({ itemsKeyColumn });
    } catch {
      // ignore
    }
  }

  return {
    ...s,
    itemsSpreadsheetId,
    itemsSheetName,
    itemsKeyColumn,
  };
}

function requireSettings() {
  const s = normalizeSettings();

  if (!s?.proxyUrl)
    throw new Error(
      "Proxy URL is not set. Please set it in Setup."
    );

  if (!s?.itemsSpreadsheetId)
    throw new Error(
      "Items spreadsheet is not set. Please set it in Setup."
    );

  if (!s?.itemsSheetName)
    throw new Error(
      "Items tab is not set. Please set it in Setup."
    );

  if (!s?.itemsKeyColumn)
    throw new Error(
      "Items key column is not set. Please set it in Setup."
    );

  return s;
}

async function callApi(action, payload, opts = {}) {
  const s = normalizeSettings();
  const proxyUrl = s?.proxyUrl;

  if (!proxyUrl)
    throw new Error(
      "Proxy URL is not set. Please set it in Setup."
    );

  const timeoutMs = opts.timeoutMs ?? 15000;

  const controller = new AbortController();
  const t = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const res = await fetch(proxyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        action,
        payload,
      }),
    });

    const json = await res.json();

    if (!json?.ok)
      throw new Error(
        json?.error || "Unknown API error"
      );

    return json;
  } finally {
    clearTimeout(t);
  }
}

function asObjHeaders(a, b) {
  if (a && typeof a === "object") return a;
  return {
    spreadsheetId: a,
    sheetName: b,
  };
}

function asObjKey(a) {
  if (a && typeof a === "object") return a;
  return { keyValue: a };
}

function asObjUpdateItem(a, b) {
  if (a && typeof a === "object") return a;
  return {
    keyValue: a,
    patch: b,
  };
}

function asObjBulk(a, b) {
  if (
    a &&
    typeof a === "object" &&
    !Array.isArray(a)
  )
    return a;

  return {
    keys: a,
    patch: b,
  };
}

// ======================================================
// GOOGLE SHEET TABS AND HEADERS
// ======================================================

export async function getSheetTabs(
  spreadsheetId,
  { forceRefresh = false } = {}
) {
  const id = String(spreadsheetId || "").trim();

  if (!id)
    throw new Error("Missing spreadsheetId");

  const cached = forceRefresh
    ? null
    : getCached(mem.tabs, id);

  if (cached) return cached;

  const r = await callApi(
    "getSheetTabs",
    { spreadsheetId: id },
    { timeoutMs: 12000 }
  );

  const tabs = r.tabs || [];

  setCached(mem.tabs, id, tabs, 60000);

  return tabs;
}

export async function getHeaders(a, b) {
  const { spreadsheetId, sheetName } =
    asObjHeaders(a, b);

  if (!String(spreadsheetId || "").trim())
    throw new Error(
      "Missing or invalid spreadsheet.id"
    );

  if (!String(sheetName || "").trim())
    throw new Error("Missing sheetName");

  const r = await callApi(
    "getHeaders",
    {
      spreadsheetId,
      sheetName,
    },
    { timeoutMs: 12000 }
  );

  return r.headers || [];
}

// ======================================================
// ITEM MANAGEMENT
// ======================================================

export async function getItemByKey(a) {
  const s = requireSettings();
  const { keyValue } = asObjKey(a);

  const key = String(keyValue || "").trim();

  if (!key)
    throw new Error("Missing key value");

  const cacheKey = `item::${s.itemsSpreadsheetId}::${s.itemsSheetName}::${s.itemsKeyColumn}::${key}`;

  const cached = getCached(
    mem.items,
    cacheKey
  );

  if (cached) return cached;

  const r = await callApi(
    "getItemByKey",
    {
      spreadsheetId: s.itemsSpreadsheetId,
      sheetName: s.itemsSheetName,
      keyColumn: s.itemsKeyColumn,
      keyValue: key,
    },
    { timeoutMs: 12000 }
  );

  setCached(
    mem.items,
    cacheKey,
    r,
    10000
  );

  return r;
}

export async function updateItemByKey(a, b) {
  const s = requireSettings();

  const { keyValue, patch } =
    asObjUpdateItem(a, b);

  const key = String(keyValue || "").trim();

  if (!key)
    throw new Error("Missing key value");

  return callApi(
    "updateItemByKey",
    {
      spreadsheetId: s.itemsSpreadsheetId,
      sheetName: s.itemsSheetName,
      keyColumn: s.itemsKeyColumn,
      keyValue: key,
      patch: patch || {},
    },
    { timeoutMs: 15000 }
  );
}

export async function bulkUpdate(a, b) {
  const s = requireSettings();
  const { keys, patch } = asObjBulk(a, b);

  if (!Array.isArray(keys) || keys.length === 0) {
    throw new Error(
      "bulkUpdate: keys must be a non-empty array"
    );
  }

  return callApi(
    "bulkUpdate",
    {
      spreadsheetId: s.itemsSpreadsheetId,
      sheetName: s.itemsSheetName,
      keyColumn: s.itemsKeyColumn,
      keys,
      patch: patch || {},
    },
    { timeoutMs: 30000 }
  );
}

// ======================================================
// HARVEST MANAGEMENT
// ======================================================

function requireHarvestSettings() {
  const s = normalizeSettings();

  if (!s?.harvestSpreadsheetId)
    throw new Error(
      "Harvest spreadsheet is not set. Please set it in Harvest page."
    );

  if (!s?.harvestSheetName)
    throw new Error(
      "Harvest tab is not set. Please set it in Harvest page."
    );

  return s;
}

export async function getItemAndHarvestByKey(a) {
  const s = requireSettings();
  const h = requireHarvestSettings();

  const { keyValue } = asObjKey(a);

  const key = String(keyValue || "").trim();

  if (!key)
    throw new Error("Missing key value");

  const cacheKey = `item::${s.itemsSpreadsheetId}::${s.itemsSheetName}::${s.itemsKeyColumn}::${key}`;

  const cached = getCached(
    mem.harvest,
    cacheKey
  );

  if (cached) return cached;

  const r = await callApi(
    "getItemAndHarvestByKey",
    {
      keyValue: key,
      items: {
        spreadsheetId: s.itemsSpreadsheetId,
        sheetName: s.itemsSheetName,
        keyColumn: s.itemsKeyColumn,
      },
      harvest: {
        spreadsheetId: h.harvestSpreadsheetId,
        sheetName: h.harvestSheetName,
      },
    },
    { timeoutMs: 15000 }
  );

  setCached(
    mem.harvest,
    cacheKey,
    r,
    8000
  );

  return r;
}

export async function appendHarvestLog(payload) {
  const h = requireHarvestSettings();

  return callApi(
    "appendHarvestLog",
    {
      spreadsheetId: h.harvestSpreadsheetId,
      sheetName: h.harvestSheetName,
      ...(payload || {}),
    },
    { timeoutMs: 15000 }
  );
}

export async function getHarvestLogByKey(itemKey) {
  const h = requireHarvestSettings();

  const key = String(itemKey || "").trim();

  if (!key)
    throw new Error("Missing itemKey");

  return callApi(
    "getHarvestLogByKey",
    {
      spreadsheetId: h.harvestSpreadsheetId,
      sheetName: h.harvestSheetName,
      itemKey: key,
    },
    { timeoutMs: 12000 }
  );
}

export async function updateHarvestLogByRow(payload) {
  const h = requireHarvestSettings();

  return callApi(
    "updateHarvestLogByRow",
    {
      spreadsheetId: h.harvestSpreadsheetId,
      sheetName: h.harvestSheetName,
      ...(payload || {}),
    },
    { timeoutMs: 15000 }
  );
}

// ======================================================
// BIN STORAGE MANAGEMENT
// ======================================================

function requireStorageSettings() {
  const s = normalizeSettings();

  if (!s?.storageSpreadsheetId)
    throw new Error(
      "Storage spreadsheet is not set. Please set it in Storage pages."
    );

  if (!s?.bagStorageSheetName)
    throw new Error(
      "Bag storage tab is not set."
    );

  if (!s?.binStorageSheetName)
    throw new Error(
      "Bin storage tab is not set."
    );

  return s;
}

export async function appendBagStorage({
  bagLabel,
  vineIds,
}) {
  const s = requireStorageSettings();

  return callApi(
    "appendBagStorage",
    {
      spreadsheetId: s.storageSpreadsheetId,
      sheetName: s.bagStorageSheetName,
      bagLabel,
      vineIds,
    },
    { timeoutMs: 15000 }
  );
}

export async function appendBinStorage({
  binLabel,
  bagLabels,
}) {
  const s = requireStorageSettings();

  return callApi(
    "appendBinStorage",
    {
      spreadsheetId: s.storageSpreadsheetId,
      sheetName: s.binStorageSheetName,
      binLabel,
      bagLabels,
    },
    { timeoutMs: 15000 }
  );
}

export async function getExistingChildrenForParent({
  mode,
  parentLabel,
  includeMemberships = false,
}) {
  const s = requireStorageSettings();

  const sheetName =
    mode === "bag"
      ? s.bagStorageSheetName
      : s.binStorageSheetName;

  const r = await callApi(
    "getExistingChildrenForParent",
    {
      spreadsheetId: s.storageSpreadsheetId,
      sheetName,
      mode,
      parentLabel,
      includeMemberships,
    },
    { timeoutMs: 12000 }
  );

  if (includeMemberships) return { children: r.children || [], memberships: Array.isArray(r.memberships) ? r.memberships : null };
  return r.children || [];
}

export async function findBinForBagLabel({
  bagLabel,
}) {
  const s = requireStorageSettings();

  return callApi(
    "findBinForBagLabel",
    {
      spreadsheetId: s.storageSpreadsheetId,
      sheetName: s.binStorageSheetName,
      bagLabel,
    },
    { timeoutMs: 12000 }
  );
}

export async function removeBinStorageByBagLabels({
  binLabel,
  bagLabels,
}) {
  const s = requireStorageSettings();

  return callApi(
    "removeBinStorageByBagLabels",
    {
      spreadsheetId: s.storageSpreadsheetId,
      sheetName: s.binStorageSheetName,
      binLabel,
      bagLabels,
    },
    { timeoutMs: 20000 }
  );
}

// ======================================================
// PACKING / UNPACKING SETTINGS
// ======================================================

function requirePackingSettings(needs = "or") {
  const s = normalizeSettings();

  const spreadsheetId = String(
    s.packingSpreadsheetId ||
      s.packingUnpackingSpreadsheetId ||
      s.packingUnpackingId ||
      s.packingSpreadsheetID ||
      ""
  ).trim();

  if (!spreadsheetId) {
    throw new Error(
      "Packing settings missing. Paste the Packing/Unpacking spreadsheet link first."
    );
  }

  const sheetName =
    needs === "grafting"
      ? String(
          s.packingGraftingSheetName ||
            s.grafting_tab_label ||
            s.graftingTabLabel ||
            ""
        ).trim()
      : String(
          s.packingOrSheetName ||
            s.or_tab_label ||
            s.orTabLabel ||
            ""
        ).trim();

  if (!sheetName)
    throw new Error(
      needs === "grafting"
        ? "Grafting tab is not set."
        : "OR tab is not set."
    );

  return {
    ...s,
    packingSpreadsheetId: spreadsheetId,
    _packingSheetName: sheetName,
  };
}

// ======================================================
// PACKING RECORD LOOKUP
// ======================================================

export async function getPackingRecordByLabel({
  needs = "or",
  labelValue,
}) {
  const s = requirePackingSettings(needs);

  // FIX:
  // Cache is isolated by spreadsheet, tab,
  // operation and scanned label.
  const key = JSON.stringify([
    "pack",
    s.packingSpreadsheetId,
    s._packingSheetName,
    needs,
    String(labelValue || "").trim(),
  ]);

  const cached = getCached(
    mem.packing,
    key
  );

  if (cached) return cached;

  const r = await callApi(
    "getPackingRecordByLabel",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,
      needs,
      labelValue,
    },
    { timeoutMs: 12000 }
  );

  setCached(
    mem.packing,
    key,
    r,
    30000
  );

  return r;
}

// ======================================================
// SAVE PACKING RECORD
// ======================================================

export async function updatePackingByRow({
  needs = "or",
  rowIndex,
  packingDate,
  binNumber,
  packingQuantity,
  noteAppend,
  autoScans,
  expectedRecord,
}) {
  const s = requirePackingSettings(needs);

  const result = await callApi(
    "updatePackingByRow",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,
      needs,
      rowIndex,
      packingDate,
      binNumber,
      packingQuantity,
      noteAppend,
      ...(autoScans ? { autoScans, expectedRecord } : {}),
    },
    { timeoutMs: 15000 }
  );

  // FIX:
  // Clear old packing and unpacking records
  // after a successful update.
  mem.packing.clear();

  return result;
}

// ======================================================
// UNPACKING RECORD LOOKUP
// ======================================================

export async function getUnpackingRecordByLabel({
  needs = "or",
  labelValue,
}) {
  const s = requirePackingSettings(needs);

  // FIX:
  // Prevent cached records from another
  // spreadsheet or tab from being returned.
  const key = JSON.stringify([
    "unpack",
    s.packingSpreadsheetId,
    s._packingSheetName,
    needs,
    String(labelValue || "").trim(),
  ]);

  const cached = getCached(
    mem.packing,
    key
  );

  if (cached) return cached;

  const r = await callApi(
    "getUnpackingRecordByLabel",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,
      needs,
      labelValue,
    },
    { timeoutMs: 12000 }
  );

  setCached(
    mem.packing,
    key,
    r,
    30000
  );

  return r;
}

// ======================================================
// SAVE UNPACKING RECORD
// ======================================================

export async function updateUnpackingByRow({
  needs = "or",
  rowIndex,
  unpackingDate,
  unpackingQuantity,
  noteAppend,
}) {
  const s = requirePackingSettings(needs);

  const result = await callApi(
    "updateUnpackingByRow",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,
      needs,
      rowIndex,
      unpackingDate,
      unpackingQuantity,
      noteAppend,
    },
    { timeoutMs: 15000 }
  );

  // FIX:
  // Clear cached records after successful save.
  mem.packing.clear();

  return result;
}

// ======================================================
// GRAFTING PACKING / UNPACKING
// ======================================================

export async function getGraftingRowsByAnyLabels({ labels }) {
  const s = requirePackingSettings("grafting");
  return callApi("getGraftingRowsByAnyLabels", {
    spreadsheetId: s.packingSpreadsheetId,
    sheetName: s._packingSheetName,
    labels,
  }, { timeoutMs: 15000 });
}

export async function getGraftingRowsByScionRootstock({
  scionLabelValue,
  rootstockLabelValue,
}) {
  const s = requirePackingSettings("grafting");

  return callApi(
    "getGraftingRowsByScionRootstock",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,

      scionLabelValue: String(
        scionLabelValue || ""
      ).trim(),

      rootstockLabelValue: String(
        rootstockLabelValue || ""
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

export async function getGraftingRowsByCombinationLabel({
  combinationLabelValue,
}) {
  const s = requirePackingSettings("grafting");

  return callApi(
    "getGraftingRowsByCombinationLabel",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,

      combinationLabelValue: String(
        combinationLabelValue || ""
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

// Main helper for grafting packing.
// First scan can match either Scion White Code
// or Rootstock White Code.
// Second scan is the Combination Label.

export async function getGraftingRowsBySingleAndCombinationLabel({
  firstLabelValue,
  combinationLabelValue,
}) {
  const s = requirePackingSettings("grafting");

  return callApi(
    "getGraftingRowsBySingleAndCombinationLabel",
    {
      spreadsheetId: s.packingSpreadsheetId,
      sheetName: s._packingSheetName,

      firstLabelValue: String(
        firstLabelValue || ""
      ).trim(),

      combinationLabelValue: String(
        combinationLabelValue || ""
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

// Backward-compatible alias.
export async function getGraftingRowsByFirstAndCombination({
  firstLabelValue,
  combinationLabelValue,
}) {
  return getGraftingRowsBySingleAndCombinationLabel({
    firstLabelValue,
    combinationLabelValue,
  });
}

// ======================================================
// LABEL CHECK - EXISTING RECORD LOOKUP
// ======================================================

export async function getLabelCheckRecordByTwoLabels({
  spreadsheetId,
  sheetName,
  firstLabelColumn,
  secondLabelColumn,
  firstLabelValue,
  secondLabelValue,
}) {
  if (!String(spreadsheetId || "").trim())
    throw new Error("Missing spreadsheetId");

  if (!String(sheetName || "").trim())
    throw new Error("Missing sheetName");

  if (!String(firstLabelColumn || "").trim())
    throw new Error("Missing firstLabelColumn");

  if (!String(secondLabelColumn || "").trim())
    throw new Error("Missing secondLabelColumn");

  if (!String(firstLabelValue || "").trim())
    throw new Error("Missing firstLabelValue");

  if (!String(secondLabelValue || "").trim())
    throw new Error("Missing secondLabelValue");

  return callApi(
    "getLabelCheckRecordByTwoLabels",
    {
      spreadsheetId: String(
        spreadsheetId
      ).trim(),

      sheetName: String(
        sheetName
      ).trim(),

      firstLabelColumn: String(
        firstLabelColumn
      ).trim(),

      secondLabelColumn: String(
        secondLabelColumn
      ).trim(),

      firstLabelValue: String(
        firstLabelValue
      ).trim(),

      secondLabelValue: String(
        secondLabelValue
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

// ======================================================
// LABEL CHECK - NORMAL ONE FOR ONE
// ======================================================

export async function getLabelCheckRowsByTwoLabels({
  spreadsheetId,
  sheetName,
  firstLabelColumn,
  secondLabelColumn,
  firstLabelValue,
  secondLabelValue,
}) {
  if (!String(spreadsheetId || "").trim())
    throw new Error("Missing spreadsheetId");

  if (!String(sheetName || "").trim())
    throw new Error("Missing sheetName");

  if (!String(firstLabelColumn || "").trim())
    throw new Error("Missing firstLabelColumn");

  if (!String(secondLabelColumn || "").trim())
    throw new Error("Missing secondLabelColumn");

  if (!String(firstLabelValue || "").trim())
    throw new Error("Missing firstLabelValue");

  if (!String(secondLabelValue || "").trim())
    throw new Error("Missing secondLabelValue");

  return callApi(
    "getLabelCheckRowsByTwoLabels",
    {
      spreadsheetId: String(
        spreadsheetId
      ).trim(),

      sheetName: String(
        sheetName
      ).trim(),

      firstLabelColumn: String(
        firstLabelColumn
      ).trim(),

      secondLabelColumn: String(
        secondLabelColumn
      ).trim(),

      firstLabelValue: String(
        firstLabelValue
      ).trim(),

      secondLabelValue: String(
        secondLabelValue
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

// ======================================================
// LABEL CHECK - CHECK MANY FOR ONE
// ======================================================

export async function getLabelCheckRowsByOneToMany({
  spreadsheetId,
  sheetName,
  columnA,
  columnB,
  columnAValue,
  columnBValue,
}) {
  if (!String(spreadsheetId || "").trim())
    throw new Error("Missing spreadsheetId");

  if (!String(sheetName || "").trim())
    throw new Error("Missing sheetName");

  if (!String(columnA || "").trim())
    throw new Error("Missing columnA");

  if (!String(columnB || "").trim())
    throw new Error("Missing columnB");

  if (!String(columnAValue || "").trim())
    throw new Error("Missing columnAValue");

  if (!String(columnBValue || "").trim())
    throw new Error("Missing columnBValue");

  return callApi(
    "getLabelCheckRowsByOneToMany",
    {
      spreadsheetId: String(
        spreadsheetId
      ).trim(),

      sheetName: String(
        sheetName
      ).trim(),

      columnA: String(
        columnA
      ).trim(),

      columnB: String(
        columnB
      ).trim(),

      columnAValue: String(
        columnAValue
      ).trim(),

      columnBValue: String(
        columnBValue
      ).trim(),
    },
    { timeoutMs: 15000 }
  );
}

// Shared configurable report operations. No cache on report lookups: a scan must
// reflect the current destination and data, not a record from another sheet.
export const getMappedReportTabs = async (spreadsheetId) => (await callApi("mappedReportTabs", {spreadsheetId}, { timeoutMs: 60000 })).tabs || [];
export const getMappedReportSchema = (payload) => callApi("mappedReportSchema", payload, { timeoutMs: 60000 });
export const lookupMappedReport = (payload) => callApi("mappedReportLookup", payload, { timeoutMs: 60000 });
export const saveMappedReport = (payload) => callApi("mappedReportSave", payload, { timeoutMs: 60000 });
export const saveMappedStorage = (payload) => callApi("mappedStorageAction", payload, { timeoutMs: 60000 });

// Burst validation never writes and returns an independent latest-state snapshot for each child.
export const lookupMappedStorageBatch = (payload) => callApi("mappedStorageLookupBatch", payload, { timeoutMs: 60000 });
