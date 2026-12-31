// src/i18n.js
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadSettings, saveSettings, onSettingsChange } from "./store/settingsStore";
import { UI_TRANSLATIONS } from "./uiTranslations";

/**
 * IMPORTANT:
 * This file MUST NOT contain JSX because it is i18n.js (not i18n.jsx).
 * Use React.createElement(...) instead of JSX.
 */

const DICT = {
  en: {
    // App
    app_title: "QR Sheets App",

    // Tabs
    tab_items: "Item Management",
    tab_harvest: "Harvest Management",
    tab_storage: "Bin Storage",
    tab_setup: "Setup",
    tab_packing: "Packing / Unpacking",

    // Language
    language: "Language",
    english: "English",
    spanish: "Spanish",
    vietnamese: "Vietnamese",
    language_applies_immediately: "Changes apply immediately (no need to save setup).",

    // Common
    save: "Save",
    saving: "Saving…",
    close: "Close",
    back: "Back",
    cancel: "Cancel",
    stop: "Stop",
    done: "Done",
    edit: "Edit",
    cancel_edit: "Cancel Edit",
    scan: "Scan",
    bulk_scan: "Bulk Scan",
    scan_another: "Scan Another",
    remove: "Remove",
    copy_all: "Copy All",
    clear_scans: "Clear Scans",
    copied_to_clipboard: "Copied to clipboard.",
    copy_failed: "Copy failed (clipboard not available).",
    loading: "Loading…",
    loading_columns: "Loading columns…",
    columns_loaded_choose_key: "Columns loaded. Please choose Key Column.",
    failed_load_columns: "Failed to load columns.",
    please_go_setup_first: "Please go to Setup first.",

    // Setup page
    setup_title: "Setup",
    proxy_url_title: "1) Proxy URL",
    proxy_url_label: "Cloudflare Worker URL",
    proxy_url_placeholder: "https://xxxx.workers.dev",
    items_sheet_title: "2) Items Sheet (942 - Vine Master Inventory)",
    google_sheet_link: "Google Sheet link",
    tab_name: "Tab name",
    load_columns: "Load Columns",
    key_column_label: "Key Column (QR contains this value)",
    harvest_setup_note: "Harvest Log setup is now inside the Harvest tab (only required if you use Harvest).",
    save_setup: "Save Setup",
    clear_saved_setup: "Clear Saved Setup",
    cleared_saved_settings: "Cleared saved settings.",

    setup_err_proxy_required: "Proxy URL is required (Cloudflare Worker URL).",
    setup_err_items_link_invalid: "Items Sheet link invalid (cannot find spreadsheet ID).",
    setup_err_items_tab_required: "Items tab name is required.",
    setup_err_key_required: "Key Column is required. Click Load Columns first.",
    setup_err_proxy_required_short: "Proxy URL is required.",
    setup_err_items_invalid_short: "Items Sheet link invalid.",

    // Items Scan
    scan_title: "Scan",
    scan_hint_keycol: "Scan QR from your Key Column:",
    items_tab_label: "Items tab:",
    status_loading_item: "Loading item…",
    status_item_loaded: "Item loaded.",
    err_item_not_found_in: "Item not found in",
    err_failed_load_item: "Failed to load item.",
    status_saving: "Saving…",
    status_saved_updated_fields: "Saved. Updated fields:",
    err_save_failed: "Save failed.",
    key_label: "Key:",
    edit_all_except_key: "Edit all columns except Key ID",
    item_details: "Item details",

    // Bulk scan
    bulk_scan_title: "Bulk Scan",
    scan_many_qr: "Scan many QR codes. Keys scanned:",
    no_scanned_keys_yet: "No scanned keys yet.",
    no_fields_entered: "No fields entered. Fill at least 1 field to update.",
    bulk_updated: "Bulk updated:",
    not_found: "Not found:",
    cleared_scanned_keys: "Cleared scanned keys.",
    scanned_items: "Scanned Items",
    fill_only_fields_update: "Fill only fields you want to update. Blank fields keep existing values.",
    leave_blank_keep_existing: "leave blank to keep existing",
    save_bulk_update: "Save Bulk Update",
    exporting: "Exporting…",

    // Storage (Bin Storage)
    storage_title: "Bin Storage",
    storage_settings: "Settings",
    storage_setup_title: "Setup (Storage Sheet)",
    storage_sheet_link: "Storage Google Sheet link",
    load_tabs: "Load Tabs",
    save_storage_setup: "Save Storage Setup",
    bag_scans_tab: "Tab for Bag scans",
    bin_scans_tab: "Tab for Bin scans",
    tabs_loaded_choose: "Tabs loaded. Choose where to write Bag and Bin scans.",
    storage_settings_saved: "Bin Storage settings saved.",
    storage_setup_missing: "Storage settings missing. Open Bin Storage Settings and complete setup first.",
    scan_bag_first: "Scan Bag label first.",
    scan_bin_first: "Scan Bin label first.",
    loading_existing_records: "Loading existing records…",
    parent_label: "Label:",
    existing_records: "Existing records:",
    add_scanned: "Scanned:",
    start: "Start",
    reset: "Reset",
    save_to_sheet: "Save to Sheet",
    saving_to_sheet: "Saving to Sheet…",

    // Packing
    packing_title: "Packing-Unpacking Management",
    packing_setup_title: "Setup (Packing Sheet)",
    packing_sheet_link: "Packing Google Sheet link",
    save_packing_setup: "Save Packing Setup",
    tabs_loaded_choose_or_grafting: "Tabs loaded. Choose OR and/or GRAFTING then Save.",
    packing_setup_saved: "Packing/Unpacking setup saved.",
    choose_operation: "Choose operation",
    not_set: "(not set)",
    or_tab_label: "OR tab (OR-Packing / OR-Unpacking)",
    grafting_tab_label: "GRAFTING tab (Grafting-Packing / Grafting-Unpacking)",
    optional_note:
      "OR and GRAFTING are optional. If you start an action without its tab configured, the app will prompt you to set it.",
    proxy_missing_go_setup: "Proxy URL is missing. Go to Setup first.",
    packing_sheet_invalid: "Packing sheet link invalid (cannot find spreadsheet ID).",

    // Harvest photos export
    export_harvest_zip: "Export Harvest Photos (ZIP)",
    choose_export_folder: "Choose Export Folder (pick Downloads for USB)",
    export_folder_set_to: "Export folder set to:",
    export_folder_label: "Export folder:",
    no_folder_selected: "No folder selected.",
    failed_choose_folder: "Failed to choose folder.",
    no_harvest_photos_found: "No harvest photos found on this device.",
    creating_zip: "Creating ZIP…",
    saving_zip: "Saving ZIP to selected folder…",
    exported_zip_success: "Exported ZIP successfully.",
    saved_uri: "Saved URI:",
    usb_copy_help:
      "USB copy: connect phone → open the folder you selected (Downloads/Documents) → HarvestExports → copy the ZIP.",
    delete_photos_now: "Delete photos now?",
    export_completed_success: "Export completed successfully.",
    delete_all_stored_photos: "Do you want to delete all stored harvest photos from this device?",
    no_keep_for_later: "No, keep for later",
    yes_delete: "Yes, delete",
    photos_deleted: "Exported ZIP successfully. Photos deleted from this device.",
    photos_kept: "Exported ZIP successfully. Photos kept on this device.",

    // Harvest capture
    harvest_capture_take_picture: "Take Picture",
    harvest_capture_starting: "Starting…",
    harvest_capture_capture: "Capture",
    harvest_capture_clear_photos: "Clear Photos for This Item",
    harvest_capture_photos_count: "Photos:",
    harvest_capture_scan_item_first: "Please scan an item first.",
    harvest_capture_video_not_ready: "Video element not ready.",
    harvest_capture_cannot_start_camera: "Cannot start camera.",
    harvest_capture_camera_not_ready: "Camera not ready yet. Wait 1 second and try again.",
    harvest_capture_canvas_error: "Cannot capture image (canvas error).",

    // Generic alerts
    qr_not_match_scan_another: "QR not match, please scan another",
  },

  vi: {
    app_title: "Ứng dụng QR Sheets",

    tab_items: "Quản lý vật tư",
    tab_harvest: "Quản lý thu hoạch",
    tab_storage: "Kho thùng",
    tab_setup: "Cài đặt",
    tab_packing: "Đóng gói / Mở gói",

    language: "Ngôn ngữ",
    english: "Tiếng Anh",
    spanish: "Tiếng Tây Ban Nha",
    vietnamese: "Tiếng Việt",
    language_applies_immediately: "Áp dụng ngay (không cần lưu cài đặt).",

    save: "Lưu",
    saving: "Đang lưu…",
    close: "Đóng",
    back: "Quay lại",
    cancel: "Hủy",
    stop: "Dừng",
    done: "Xong",
    edit: "Chỉnh sửa",
    cancel_edit: "Hủy chỉnh sửa",
    scan: "Quét",
    bulk_scan: "Quét hàng loạt",
    scan_another: "Quét mã khác",
    remove: "Xóa",
    copy_all: "Sao chép tất cả",
    clear_scans: "Xóa danh sách quét",
    copied_to_clipboard: "Đã sao chép.",
    copy_failed: "Sao chép thất bại (không có clipboard).",
    loading: "Đang tải…",
    loading_columns: "Đang tải cột…",
    columns_loaded_choose_key: "Đã tải cột. Vui lòng chọn cột khóa (Key).",
    failed_load_columns: "Không thể tải cột.",
    please_go_setup_first: "Vui lòng vào Cài đặt trước.",

    setup_title: "Cài đặt",
    proxy_url_title: "1) Proxy URL",
    proxy_url_label: "Cloudflare Worker URL",
    proxy_url_placeholder: "https://xxxx.workers.dev",
    items_sheet_title: "2) Bảng Items (942 - Vine Master Inventory)",
    google_sheet_link: "Liên kết Google Sheet",
    tab_name: "Tên tab",
    load_columns: "Tải cột",
    key_column_label: "Cột khóa (QR chứa giá trị này)",
    harvest_setup_note: "Cài đặt Harvest Log nằm trong tab Harvest (chỉ cần nếu dùng Harvest).",
    save_setup: "Lưu cài đặt",
    clear_saved_setup: "Xóa cài đặt đã lưu",
    cleared_saved_settings: "Đã xóa cài đặt đã lưu.",

    setup_err_proxy_required: "Cần Proxy URL (Cloudflare Worker URL).",
    setup_err_items_link_invalid: "Link Items Sheet không hợp lệ (không tìm thấy spreadsheet ID).",
    setup_err_items_tab_required: "Cần tên tab Items.",
    setup_err_key_required: "Cần Key Column. Hãy bấm Tải cột trước.",
    setup_err_proxy_required_short: "Cần Proxy URL.",
    setup_err_items_invalid_short: "Items Sheet không hợp lệ.",

    scan_title: "Quét",
    scan_hint_keycol: "Quét QR theo cột khóa:",
    items_tab_label: "Tab Items:",
    status_loading_item: "Đang tải thông tin…",
    status_item_loaded: "Đã tải xong.",
    err_item_not_found_in: "Không tìm thấy trong",
    err_failed_load_item: "Không thể tải thông tin.",
    status_saving: "Đang lưu…",
    status_saved_updated_fields: "Đã lưu. Số cột cập nhật:",
    err_save_failed: "Lưu thất bại.",
    key_label: "Mã:",
    edit_all_except_key: "Chỉnh sửa tất cả trừ cột Key",
    item_details: "Chi tiết",

    bulk_scan_title: "Quét hàng loạt",
    scan_many_qr: "Quét nhiều QR. Số mã đã quét:",
    no_scanned_keys_yet: "Chưa có mã nào được quét.",
    no_fields_entered: "Chưa nhập trường nào. Hãy nhập ít nhất 1 trường để cập nhật.",
    bulk_updated: "Đã cập nhật:",
    not_found: "Không tìm thấy:",
    cleared_scanned_keys: "Đã xóa danh sách đã quét.",
    scanned_items: "Danh sách đã quét",
    fill_only_fields_update: "Chỉ điền những trường muốn cập nhật. Trống sẽ giữ giá trị cũ.",
    leave_blank_keep_existing: "để trống để giữ giá trị cũ",
    save_bulk_update: "Lưu cập nhật hàng loạt",
    exporting: "Đang xuất…",

    storage_title: "Kho thùng",
    storage_settings: "Cài đặt",
    storage_setup_title: "Thiết lập (Bảng Storage)",
    storage_sheet_link: "Liên kết Google Sheet Storage",
    load_tabs: "Tải danh sách tab",
    save_storage_setup: "Lưu thiết lập Storage",
    bag_scans_tab: "Tab lưu quét Bag",
    bin_scans_tab: "Tab lưu quét Bin",
    tabs_loaded_choose: "Đã tải tab. Chọn nơi ghi Bag và Bin.",
    storage_settings_saved: "Đã lưu thiết lập Bin Storage.",
    storage_setup_missing: "Thiếu thiết lập Storage. Mở Cài đặt Bin Storage và hoàn tất trước.",
    scan_bag_first: "Quét nhãn Bag trước.",
    scan_bin_first: "Quét nhãn Bin trước.",
    loading_existing_records: "Đang tải dữ liệu đã có…",
    parent_label: "Nhãn:",
    existing_records: "Đã có:",
    add_scanned: "Đã quét:",
    start: "Bắt đầu",
    reset: "Đặt lại",
    save_to_sheet: "Lưu vào Sheet",
    saving_to_sheet: "Đang lưu vào Sheet…",

    packing_title: "Quản lý đóng gói / mở gói",
    packing_setup_title: "Thiết lập (Bảng Packing)",
    packing_sheet_link: "Liên kết Google Sheet Packing",
    save_packing_setup: "Lưu thiết lập Packing",
    tabs_loaded_choose_or_grafting: "Đã tải tab. Chọn OR và/hoặc GRAFTING rồi Lưu.",
    packing_setup_saved: "Đã lưu thiết lập Packing/Unpacking.",
    choose_operation: "Chọn thao tác",
    not_set: "(chưa đặt)",
    or_tab_label: "Tab OR (OR-Packing / OR-Unpacking)",
    grafting_tab_label: "Tab GRAFTING (Grafting-Packing / Grafting-Unpacking)",
    optional_note:
      "OR và GRAFTING là tùy chọn. Nếu bắt đầu thao tác mà chưa cấu hình tab, ứng dụng sẽ nhắc bạn thiết lập.",
    proxy_missing_go_setup: "Thiếu Proxy URL. Vui lòng vào Cài đặt trước.",
    packing_sheet_invalid: "Link Packing không hợp lệ (không tìm thấy spreadsheet ID).",

    export_harvest_zip: "Xuất ảnh Harvest (ZIP)",
    choose_export_folder: "Chọn thư mục xuất (chọn Downloads để copy USB)",
    export_folder_set_to: "Thư mục xuất đã chọn:",
    export_folder_label: "Thư mục xuất:",
    no_folder_selected: "Chưa chọn thư mục.",
    failed_choose_folder: "Không thể chọn thư mục.",
    no_harvest_photos_found: "Không có ảnh harvest trên thiết bị này.",
    creating_zip: "Đang tạo ZIP…",
    saving_zip: "Đang lưu ZIP vào thư mục…",
    exported_zip_success: "Xuất ZIP thành công.",
    saved_uri: "Đường dẫn lưu:",
    usb_copy_help:
      "Copy USB: cắm điện thoại → mở thư mục đã chọn (Downloads/Documents) → HarvestExports → copy file ZIP.",
    delete_photos_now: "Xóa ảnh ngay?",
    export_completed_success: "Xuất file thành công.",
    delete_all_stored_photos: "Bạn có muốn xóa toàn bộ ảnh harvest đã lưu trên thiết bị này không?",
    no_keep_for_later: "Không, giữ lại",
    yes_delete: "Có, xóa",
    photos_deleted: "Xuất ZIP thành công. Đã xóa ảnh khỏi thiết bị.",
    photos_kept: "Xuất ZIP thành công. Đã giữ ảnh trên thiết bị.",

    harvest_capture_take_picture: "Chụp ảnh",
    harvest_capture_starting: "Đang mở camera…",
    harvest_capture_capture: "Chụp",
    harvest_capture_clear_photos: "Xóa ảnh của mã này",
    harvest_capture_photos_count: "Số ảnh:",
    harvest_capture_scan_item_first: "Vui lòng quét mã trước.",
    harvest_capture_video_not_ready: "Video chưa sẵn sàng.",
    harvest_capture_cannot_start_camera: "Không thể mở camera.",
    harvest_capture_camera_not_ready: "Camera chưa sẵn sàng. Đợi 1 giây rồi thử lại.",
    harvest_capture_canvas_error: "Không thể chụp ảnh (lỗi canvas).",

    qr_not_match_scan_another: "QR không khớp, vui lòng quét lại mã khác",
  },

  es: {
    app_title: "Aplicación QR Sheets",

    tab_items: "Gestión de artículos",
    tab_harvest: "Gestión de cosecha",
    tab_storage: "Almacén",
    tab_setup: "Configuración",
    tab_packing: "Empaque / Desempaque",

    language: "Idioma",
    english: "Inglés",
    spanish: "Español",
    vietnamese: "Vietnamita",
    language_applies_immediately: "Se aplica inmediatamente (no necesitas guardar).",

    save: "Guardar",
    saving: "Guardando…",
    close: "Cerrar",
    back: "Atrás",
    cancel: "Cancelar",
    stop: "Detener",
    done: "Listo",
    edit: "Editar",
    cancel_edit: "Cancelar edición",
    scan: "Escanear",
    bulk_scan: "Escaneo masivo",
    scan_another: "Escanear otro",
    remove: "Quitar",
    copy_all: "Copiar todo",
    clear_scans: "Borrar escaneos",
    copied_to_clipboard: "Copiado al portapapeles.",
    copy_failed: "Fallo al copiar (portapapeles no disponible).",
    loading: "Cargando…",
    loading_columns: "Cargando columnas…",
    columns_loaded_choose_key: "Columnas cargadas. Elige la columna clave (Key).",
    failed_load_columns: "No se pudieron cargar las columnas.",
    please_go_setup_first: "Ve a Configuración primero.",

    setup_title: "Configuración",
    proxy_url_title: "1) URL del Proxy",
    proxy_url_label: "Cloudflare Worker URL",
    proxy_url_placeholder: "https://xxxx.workers.dev",
    items_sheet_title: "2) Hoja de Items (942 - Vine Master Inventory)",
    google_sheet_link: "Enlace de Google Sheet",
    tab_name: "Nombre de pestaña",
    load_columns: "Cargar columnas",
    key_column_label: "Columna clave (el QR contiene este valor)",
    harvest_setup_note:
      "La configuración de Harvest Log está dentro de la pestaña Harvest (solo si usas Harvest).",
    save_setup: "Guardar configuración",
    clear_saved_setup: "Borrar configuración guardada",
    cleared_saved_settings: "Configuración guardada borrada.",

    setup_err_proxy_required: "Se requiere URL del Proxy (Cloudflare Worker URL).",
    setup_err_items_link_invalid: "Enlace inválido (no se puede encontrar el spreadsheet ID).",
    setup_err_items_tab_required: "Se requiere el nombre de la pestaña Items.",
    setup_err_key_required: "Se requiere la columna clave. Primero pulsa Cargar columnas.",
    setup_err_proxy_required_short: "Se requiere URL del Proxy.",
    setup_err_items_invalid_short: "Items Sheet inválido.",

    scan_title: "Escanear",
    scan_hint_keycol: "Escanea el QR de tu columna clave:",
    items_tab_label: "Pestaña Items:",
    status_loading_item: "Cargando artículo…",
    status_item_loaded: "Artículo cargado.",
    err_item_not_found_in: "No encontrado en",
    err_failed_load_item: "No se pudo cargar el artículo.",
    status_saving: "Guardando…",
    status_saved_updated_fields: "Guardado. Campos actualizados:",
    err_save_failed: "Error al guardar.",
    key_label: "Clave:",
    edit_all_except_key: "Edita todas las columnas excepto la clave",
    item_details: "Detalles del artículo",

    bulk_scan_title: "Escaneo masivo",
    scan_many_qr: "Escanea muchos QR. Claves escaneadas:",
    no_scanned_keys_yet: "Aún no hay claves escaneadas.",
    no_fields_entered: "No ingresaste campos. Completa al menos 1 para actualizar.",
    bulk_updated: "Actualizados:",
    not_found: "No encontrados:",
    cleared_scanned_keys: "Escaneos borrados.",
    scanned_items: "Elementos escaneados",
    fill_only_fields_update: "Completa solo los campos a actualizar. Vacío conserva el valor existente.",
    leave_blank_keep_existing: "dejar en blanco para conservar",
    save_bulk_update: "Guardar actualización masiva",
    exporting: "Exportando…",

    storage_title: "Almacén",
    storage_settings: "Configuración",
    storage_setup_title: "Configuración (Hoja de Storage)",
    storage_sheet_link: "Enlace de Google Sheet de Storage",
    load_tabs: "Cargar pestañas",
    save_storage_setup: "Guardar configuración de Storage",
    bag_scans_tab: "Pestaña para escaneos de Bag",
    bin_scans_tab: "Pestaña para escaneos de Bin",
    tabs_loaded_choose: "Pestañas cargadas. Elige dónde guardar Bag y Bin.",
    storage_settings_saved: "Configuración de Bin Storage guardada.",
    storage_setup_missing:
      "Falta configuración de Storage. Abre Configuración de Bin Storage y complétala primero.",
    scan_bag_first: "Primero escanea la etiqueta del Bag.",
    scan_bin_first: "Primero escanea la etiqueta del Bin.",
    loading_existing_records: "Cargando registros existentes…",
    parent_label: "Etiqueta:",
    existing_records: "Existentes:",
    add_scanned: "Escaneados:",
    start: "Iniciar",
    reset: "Reiniciar",
    save_to_sheet: "Guardar en Sheet",
    saving_to_sheet: "Guardando en Sheet…",

    packing_title: "Gestión de Empaque / Desempaque",
    packing_setup_title: "Configuración (Hoja de Packing)",
    packing_sheet_link: "Enlace de Google Sheet de Packing",
    save_packing_setup: "Guardar configuración de Packing",
    tabs_loaded_choose_or_grafting: "Pestañas cargadas. Elige OR y/o GRAFTING y guarda.",
    packing_setup_saved: "Configuración de Packing/Unpacking guardada.",
    choose_operation: "Elegir operación",
    not_set: "(no configurado)",
    or_tab_label: "Pestaña OR (OR-Packing / OR-Unpacking)",
    grafting_tab_label: "Pestaña GRAFTING (Grafting-Packing / Grafting-Unpacking)",
    optional_note:
      "OR y GRAFTING son opcionales. Si inicias una acción sin configurar su pestaña, la app te lo pedirá.",
    proxy_missing_go_setup: "Falta Proxy URL. Ve a Configuración primero.",
    packing_sheet_invalid: "Enlace inválido (no se puede encontrar el spreadsheet ID).",

    export_harvest_zip: "Exportar fotos de Harvest (ZIP)",
    choose_export_folder: "Elegir carpeta de exportación (elige Downloads para USB)",
    export_folder_set_to: "Carpeta de exportación:",
    export_folder_label: "Carpeta de exportación:",
    no_folder_selected: "No se seleccionó carpeta.",
    failed_choose_folder: "No se pudo elegir la carpeta.",
    no_harvest_photos_found: "No se encontraron fotos de harvest en este dispositivo.",
    creating_zip: "Creando ZIP…",
    saving_zip: "Guardando ZIP en la carpeta…",
    exported_zip_success: "ZIP exportado correctamente.",
    saved_uri: "URI guardada:",
    usb_copy_help:
      "Copia USB: conecta el teléfono → abre la carpeta seleccionada (Downloads/Documents) → HarvestExports → copia el ZIP.",
    delete_photos_now: "¿Borrar fotos ahora?",
    export_completed_success: "Exportación completada correctamente.",
    delete_all_stored_photos: "¿Quieres borrar todas las fotos de harvest guardadas en este dispositivo?",
    no_keep_for_later: "No, conservar",
    yes_delete: "Sí, borrar",
    photos_deleted: "ZIP exportado. Fotos borradas del dispositivo.",
    photos_kept: "ZIP exportado. Fotos conservadas en el dispositivo.",

    harvest_capture_take_picture: "Tomar foto",
    harvest_capture_starting: "Iniciando…",
    harvest_capture_capture: "Capturar",
    harvest_capture_clear_photos: "Borrar fotos de este artículo",
    harvest_capture_photos_count: "Fotos:",
    harvest_capture_scan_item_first: "Primero escanea un artículo.",
    harvest_capture_video_not_ready: "El video no está listo.",
    harvest_capture_cannot_start_camera: "No se puede iniciar la cámara.",
    harvest_capture_camera_not_ready: "La cámara aún no está lista. Espera 1 segundo y vuelve a intentar.",
    harvest_capture_canvas_error: "No se puede capturar la imagen (error de canvas).",

    qr_not_match_scan_another: "El QR no coincide, por favor escanea otro",
  },
};

export const APP_LANGUAGES = [
  { id: "en-CA", label: "English (Canada)" },
  { id: "vi-VN", label: "Tiếng Việt (Vietnamese)" },
  { id: "es-MX", label: "Español (México)" },
];

export function normalizeLang(lang) {
  const s = String(lang || "").toLowerCase().trim();
  if (s.startsWith("vi")) return "vi-VN";
  if (s.startsWith("es")) return "es-MX";
  return "en-CA";
}

export const getLanguage = () => normalizeLang(loadSettings()?.language);
export const setLanguage = (lang) => saveSettings({ language: normalizeLang(lang) });

const translations = {};
for (const [key, english] of Object.entries(DICT.en)) {
  translations[english] = [DICT.vi[key], DICT.es[key]];
}
Object.assign(translations, UI_TRANSLATIONS);

const normalizeText = text => text.trim().replace(/\s+/g," ").replace(/\.\.\./g,"…");
const translationsByText = new Map(Object.entries(translations).map(([en, value]) => [normalizeText(en), value]));
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const templates = [...translationsByText.entries()]
  .filter(([key]) => /\{\d+\}/.test(key))
  .map(([key, value]) => {
    const parts = key.split(/(\{\d+\})/g);
    const pattern = parts.map((part,i)=>i%2===0 ? escapeRegex(part) : "([\\s\\S]+?)").join("");
    return [new RegExp("^"+pattern+"$"), value];
  });

// Translate only UI text explicitly selected at the display layer. Never call
// this for report field IDs, actual headers, QR values, stored enum values, etc.
export function translateText(message, locale = getLanguage()) {
  if (typeof message !== "string" || !message.trim()) return message;
  const id = normalizeLang(locale);
  if (id === "en-CA") return message;
  const index = id === "vi-VN" ? 0 : 1;
  const normalized = normalizeText(message);
  const exact = translationsByText.get(normalized)?.[index];
  if (exact) return message.match(/^\s*/)[0] + exact.trim() + message.match(/\s*$/)[0];
  for (const [pattern, options] of templates) {
    const m = message.trim().match(pattern);
    if (m && options[index]) return options[index].replace(/\{(\d+)\}/g, (_, i) => m[Number(i)+1] ?? "");
  }
  return message;
}

const I18nCtx = createContext({ lang: "en-CA", t: (k) => DICT.en[k] ?? k, text: message => message });

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(getLanguage);
  useEffect(() => onSettingsChange(s => setLang(normalizeLang(s?.language))), []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo(() => {
    const dict = DICT[lang.split("-")[0]] || DICT.en;
    return { lang, t: key => dict[key] ?? DICT.en[key] ?? key, text: message => translateText(message, lang) };
  }, [lang]);
  return React.createElement(I18nCtx.Provider, { value }, children);
}
export function useT() { return useContext(I18nCtx); }
