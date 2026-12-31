// English source phrases are user-visible labels, never report column names or saved values.
// Each entry is [Vietnamese, Spanish (Mexico)]; templates use {0}, {1} for unmodified values.
const rows = `
Language|Ngôn ngữ|Idioma
Language settings|Cài đặt ngôn ngữ|Configuración de idioma
Changes apply immediately (no need to save setup).|Thay đổi có hiệu lực ngay, không cần lưu cài đặt.|Los cambios se aplican de inmediato, sin guardar la configuración.
Item Management|Quản lý cây|Administración de plantas
Bin Storage|Lưu kho thùng|Almacenamiento en contenedores
Packing / Unpacking|Đóng gói / Mở gói|Empaque / Desempaque
Label Check|Kiểm tra nhãn|Verificación de etiquetas
Harvest|Thu hoạch|Cosecha
Processing|Xử lý gỗ|Procesamiento
Wood Processing|Xử lý gỗ|Procesamiento de madera
Harvest Management|Quản lý thu hoạch|Administración de cosecha
Start Scanning|Bắt đầu quét|Iniciar escaneo
Start Scan|Bắt đầu quét|Iniciar escaneo
Pause Scan|Tạm dừng quét|Pausar escaneo
Cancel Scan|Hủy quét|Cancelar escaneo
Scan Another|Quét mã khác|Escanear otro
Scan another|Quét mã khác|Escanear otro
Scan next|Quét mã tiếp theo|Escanear siguiente
Retry lookup|Thử tra cứu lại|Reintentar búsqueda
Reset / New scan|Đặt lại / Quét mới|Reiniciar / Nuevo escaneo
Use value|Dùng giá trị|Usar valor
Or enter QR text|Hoặc nhập mã QR|O ingresa el código QR
Manual |Nhập thủ công |Entrada manual 
Scan QR from your Key Column:|Quét mã QR theo cột khóa:|Escanea el QR de tu columna clave:
(Items tab:|(Trang tính cây:|(Pestaña de plantas:
(Sheet key:|(Khóa trên trang tính:|(Clave en la hoja:
Scanned Key:|Mã vừa quét:|Clave escaneada:
Edit all columns except Key ID (|Chỉnh sửa mọi cột trừ mã khóa (|Edita todas las columnas excepto la clave (
Item not found in {0}.|Không tìm thấy cây trong {0}.|No se encontró la planta en {0}.
Item loaded. Note: Sheet key is "{0}" (scanned "{1}").|Đã tải cây. Lưu ý: Khóa trong trang tính là "{0}" (đã quét "{1}").|Se cargó la planta. Nota: la clave de la hoja es "{0}" (se escaneó "{1}").
Saved. Updated fields: {0}|Đã lưu. Số trường cập nhật: {0}|Guardado. Campos actualizados: {0}
Items sheet|Trang tính cây|Hoja de plantas
Failed to start scanner.|Không thể khởi động máy quét.|No se pudo iniciar el escáner.
Scan failed.|Quét thất bại.|Falló el escaneo.
Loading item...|Đang tải cây...|Cargando planta...
Loading item…|Đang tải cây…|Cargando planta…
Item loaded.|Đã tải cây.|Planta cargada.
Failed to load item.|Không thể tải thông tin cây.|No se pudo cargar la planta.
Item details|Chi tiết cây|Detalles de la planta
Columns loaded.|Đã tải các cột.|Se cargaron las columnas.
Bulk updated: {0}. Not found: {1}|Đã cập nhật hàng loạt: {0}. Không tìm thấy: {1}|Actualización masiva: {0}. No encontrados: {1}
Bulk update failed.|Cập nhật hàng loạt thất bại.|Falló la actualización masiva.
Copied scanned keys to clipboard.|Đã sao chép mã quét vào bộ nhớ tạm.|Se copiaron las claves escaneadas al portapapeles.
Scanned Items|Các cây đã quét|Plantas escaneadas
Failed to load history|Không thể tải lịch sử|No se pudo cargar el historial
Loading history…|Đang tải lịch sử…|Cargando historial…
Back to items|Quay lại danh sách cây|Volver a plantas
← Back|← Quay lại|← Volver
History:|Lịch sử:|Historial:
Action:|Thao tác:|Acción:
All|Tất cả|Todo
CREATE|TẠO|CREAR
UPDATE|CẬP NHẬT|ACTUALIZAR
DELETE|XÓA|ELIMINAR
Show system changes|Hiện thay đổi hệ thống|Mostrar cambios del sistema
Total events:|Tổng số sự kiện:|Eventos totales:
No history yet.|Chưa có lịch sử.|Aún no hay historial.
(system)|(hệ thống)|(sistema)
Actor:|Người thực hiện:|Responsable:
View changes (|Xem thay đổi (|Ver cambios (
No field-level diff recorded.|Không có bản ghi thay đổi từng trường.|No hay cambios registrados por campo.
1) Proxy URL|1) URL proxy|1) URL del proxy
2) Items Sheet (942 - Vine Master Inventory)|2) Trang tính cây (942 - Vine Master Inventory)|2) Hoja de plantas (942 - Vine Master Inventory)
Harvest Log setup is now inside the|Cài đặt nhật ký thu hoạch nằm trong tab|La configuración del registro de cosecha está en la pestaña
tab (only required if you use Harvest).|(chỉ cần nếu thực hiện thu hoạch).|(solo se requiere si usas Cosecha).
Close Harvest Settings|Đóng cài đặt thu hoạch|Cerrar configuración de cosecha
Harvest Settings|Cài đặt thu hoạch|Configuración de cosecha
Harvest Log Sheet Setup|Cài đặt trang tính nhật ký thu hoạch|Configuración de la hoja de registro de cosecha
Save Harvest Setup|Lưu cài đặt thu hoạch|Guardar configuración de cosecha
Please complete Harvest Log setup above first.|Hãy hoàn tất cài đặt nhật ký thu hoạch ở trên.|Primero completa la configuración del registro de cosecha.
Ready. Click Start Scanning to scan another QR.|Sẵn sàng. Bấm Bắt đầu quét để quét mã QR khác.|Listo. Presiona Iniciar escaneo para escanear otro QR.
Scan Item QR (Key Column:|Quét mã QR cây (Cột khóa:|Escanea el QR de la planta (Columna clave:
Scan label QR (must match item).|Quét mã QR nhãn (phải khớp với mã cây).|Escanea el QR de la etiqueta (debe coincidir con la planta).
Scan Harvest Label QR (must match item:|Quét nhãn QR thu hoạch (phải khớp mã cây:|Escanea la etiqueta QR de cosecha (debe coincidir con la planta:
Scan Processing Label QR (must match item:|Quét nhãn QR xử lý (phải khớp mã cây:|Escanea la etiqueta QR de procesamiento (debe coincidir con la planta:
Harvest Form|Biểu mẫu thu hoạch|Formulario de cosecha
Processing Form|Biểu mẫu xử lý|Formulario de procesamiento
Wood Processing Form|Biểu mẫu xử lý gỗ|Formulario de procesamiento de madera
Item:|Cây:|Planta:
Harvest Date|Ngày thu hoạch|Fecha de cosecha
Harvest date|Ngày thu hoạch|Fecha de cosecha
Number of Shoots|Số chồi|Número de brotes
Number of shoots|Số chồi|Número de brotes
Shoot 1 length|Chiều dài chồi 1|Longitud del brote 1
Shoot 2 length|Chiều dài chồi 2|Longitud del brote 2
Processing Date|Ngày xử lý|Fecha de procesamiento
Processing date|Ngày xử lý|Fecha de procesamiento
#X-Large (>1 cm)|SL rất lớn (>1 cm)|Cant. extragrande (>1 cm)
#Large (>8 mm)|SL lớn (>8 mm)|Cant. grande (>8 mm)
#Medium|SL trung bình|Cant. mediana
#Small|SL nhỏ|Cant. pequeña
#OR|SL cây tự rễ (OR)|Cant. de raíz propia (OR)
Save Processing|Lưu xử lý|Guardar procesamiento
Loading item + log row…|Đang tải cây và dòng nhật ký…|Cargando planta y registro…
Item loaded (log record exists).|Đã tải cây (đã có dữ liệu nhật ký).|Planta cargada (ya existe el registro).
Item loaded (no log record yet).|Đã tải cây (chưa có dữ liệu nhật ký).|Planta cargada (aún no hay registro).
Matched.|Khớp.|Coincide.
QR not match, please scan another|Mã QR không khớp, vui lòng quét lại|El QR no coincide; escanea otro
Saved. Ready to scan next item.|Đã lưu. Sẵn sàng quét cây tiếp theo.|Guardado. Listo para escanear la siguiente planta.
Saving harvest log…|Đang lưu nhật ký thu hoạch…|Guardando registro de cosecha…
Failed to save harvest.|Không thể lưu thu hoạch.|No se pudo guardar la cosecha.
Saving processing…|Đang lưu xử lý…|Guardando procesamiento…
Failed to save processing.|Không thể lưu xử lý.|No se pudo guardar el procesamiento.
No log record exists yet. Save Harvest first.|Chưa có dòng nhật ký. Hãy lưu thu hoạch trước.|Aún no hay registro. Guarda la cosecha primero.
Choose the Size to open the matched record.|Chọn kích cỡ để mở bản ghi khớp.|Elige el tamaño para abrir el registro correspondiente.
Label Not Match|Nhãn không khớp|Las etiquetas no coinciden
Label matched.|Nhãn đã khớp.|Las etiquetas coinciden.
First label scanned. Now scan the second label.|Đã quét nhãn đầu tiên. Quét nhãn thứ hai.|Se escaneó la primera etiqueta. Escanea la segunda.
Checking labels...|Đang kiểm tra nhãn...|Verificando etiquetas...
Column B scanned. Now scan a Column A label.|Đã quét cột B. Quét nhãn cột A.|Se escaneó la columna B. Escanea una etiqueta de la columna A.
Scan Column A label.|Quét nhãn cột A.|Escanea la etiqueta de la columna A.
Label not match. Column B is still kept; scan another Column A label.|Nhãn không khớp. Giữ nguyên cột B; quét nhãn cột A khác.|No coinciden. Se conserva la columna B; escanea otra etiqueta de la columna A.
Multiple matching rows found. Column B is still kept; scan another Column A label.|Tìm thấy nhiều dòng khớp. Giữ nguyên cột B; quét nhãn cột A khác.|Hay varios registros coincidentes. Se conserva la columna B; escanea otra etiqueta de la columna A.
Close Label Check Settings|Đóng cài đặt kiểm tra nhãn|Cerrar configuración de verificación
Label Check Settings|Cài đặt kiểm tra nhãn|Configuración de verificación
Label Check Setup|Thiết lập kiểm tra nhãn|Configurar verificación de etiquetas
-- Select tab --|-- Chọn tab --|-- Selecciona pestaña --
-- Select column --|-- Chọn cột --|-- Selecciona columna --
Column A / First Label column|Cột A / Cột nhãn đầu tiên|Columna A / Primera etiqueta
Column B / Second Label column|Cột B / Cột nhãn thứ hai|Columna B / Segunda etiqueta
Save Label Check Setup|Lưu cài đặt kiểm tra nhãn|Guardar configuración de verificación
Existing check: scan Column A then Column B. Check many for one: scan Column B once, then scan many Column A labels.|Kiểm tra từng cặp: quét cột A rồi cột B. Kiểm tra nhiều nhãn với một nhãn: quét cột B một lần, sau đó quét nhiều nhãn cột A.|Verificación por pares: escanea A y luego B. Verificación de varios contra uno: escanea B una vez y después varias etiquetas de A.
Choose check function|Chọn cách kiểm tra|Elige la función de verificación
Start normal label check|Bắt đầu kiểm tra từng cặp|Iniciar verificación por pares
Check many for one|Kiểm tra nhiều nhãn với một nhãn|Verificar varios contra uno
Please complete Label Check setup above first.|Hãy hoàn tất cài đặt kiểm tra nhãn ở trên.|Primero completa la configuración de verificación.
Scan First Label QR / Column A (|Quét QR nhãn đầu tiên / cột A (|Escanea el QR de la primera etiqueta / columna A (
First label / Column A:|Nhãn đầu tiên / cột A:|Primera etiqueta / columna A:
Scan Second Label QR / Column B (|Quét QR nhãn thứ hai / cột B (|Escanea el QR de la segunda etiqueta / columna B (
Second label / Column B:|Nhãn thứ hai / cột B:|Segunda etiqueta / columna B:
Scan Column B QR one time (|Quét QR cột B một lần (|Escanea el QR de la columna B una vez (
Fixed Column B:|Cột B cố định:|Columna B fija:
Scan Column A QR to check (|Quét QR cột A để kiểm tra (|Escanea el QR de la columna A para verificar (
Choose Size|Chọn kích cỡ|Elige el tamaño
Open Record|Mở bản ghi|Abrir registro
Matched row:|Dòng khớp:|Fila coincidente:
Matched record|Bản ghi khớp|Registro coincidente
Last Column A:|Cột A gần nhất:|Última columna A:
No matched record for the last Column A scan.|Không có bản ghi khớp với lần quét cột A gần nhất.|No hay registro coincidente para el último escaneo de la columna A.
Scan next Column A|Quét cột A tiếp theo|Escanear siguiente columna A
Change Column B|Đổi cột B|Cambiar columna B
Exporting ZIP…|Đang xuất ZIP…|Exportando ZIP…
No export folder selected. Tap “Choose Export Folder” first and pick Downloads.|Chưa chọn thư mục xuất. Chọn “Chọn thư mục xuất” trước và chọn Downloads.|No se seleccionó carpeta. Presiona “Elegir carpeta de exportación” y selecciona Descargas.
Selected folder|Thư mục đã chọn|Carpeta seleccionada
Export folder set to: {0}|Đã chọn thư mục xuất: {0}|Carpeta de exportación: {0}
Export failed.|Xuất thất bại.|Falló la exportación.
Do you want to delete|Bạn có muốn xóa|¿Quieres borrar
all stored harvest photos|toàn bộ ảnh thu hoạch đã lưu|todas las fotos de cosecha guardadas
from this device?|khỏi thiết bị này không?|de este dispositivo?
Starting...|Đang khởi động...|Iniciando...
Take Picture|Chụp ảnh|Tomar foto
Capture|Chụp|Capturar
Clear Photos for This Item|Xóa ảnh của cây này|Borrar fotos de esta planta
Photos:|Ảnh:|Fotos:
Paste a valid Google Sheets link.|Dán liên kết Google Sheets hợp lệ.|Pega un enlace válido de Google Sheets.
Unable to load tabs.|Không thể tải các tab.|No se pudieron cargar las pestañas.
Load tabs, select a tab and enter a valid header row.|Tải các tab, chọn tab và nhập dòng tiêu đề hợp lệ.|Carga las pestañas, selecciona una e ingresa una fila de encabezados válida.
Cannot load report columns.|Không thể tải các cột báo cáo.|No se pudieron cargar las columnas del reporte.
Reload the report columns.|Tải lại các cột báo cáo.|Vuelve a cargar las columnas del reporte.
Column changed; load headers again.|Cột đã thay đổi; tải lại tiêu đề.|Cambió la columna; vuelve a cargar los encabezados.
Header "{0}" is duplicated. Rename duplicates before mapping.|Tiêu đề "{0}" bị trùng. Đổi tên tiêu đề trùng trước khi ánh xạ.|El encabezado "{0}" está duplicado. Cambia los nombres duplicados antes de asignar.
Two fields cannot use the same column.|Hai trường không thể dùng chung một cột.|Dos campos no pueden usar la misma columna.
Required mapping missing: {0}|Thiếu ánh xạ bắt buộc: {0}|Faltan asignaciones obligatorias: {0}
Report setup ·|Cài đặt báo cáo ·|Configuración de reporte ·
Report Settings|Cài đặt báo cáo|Configuración de reporte
Choose an existing report. Only mapped input cells will be written. A formula in a mapped input column is protected at save time.|Chọn báo cáo hiện có. Chỉ ghi vào ô nhập đã ánh xạ. Công thức trong cột đã ánh xạ được bảo vệ khi lưu.|Elige un reporte existente. Solo se escribirá en las celdas de entrada asignadas. Las fórmulas de columnas asignadas se protegen al guardar.
Google Sheets report link|Liên kết báo cáo Google Sheets|Enlace del reporte de Google Sheets
Report tab|Tab báo cáo|Pestaña del reporte
Header row (0 = no header)|Dòng tiêu đề (0 = không có)|Fila de encabezados (0 = sin encabezado)
Header row |Dòng tiêu đề |Fila de encabezados 
No header|Không có tiêu đề|Sin encabezado
Load Headers / Columns|Tải tiêu đề / cột|Cargar encabezados / columnas
Loading report structure…|Đang tải cấu trúc báo cáo…|Cargando estructura del reporte…
Map values by header name. Column letters help identify the current physical location. Unmapped fields are untouched.|Ánh xạ giá trị theo tiêu đề cột. Chữ cái cột giúp nhận biết vị trí hiện tại. Không thay đổi trường chưa ánh xạ.|Asigna valores por el nombre del encabezado. Las letras de columna identifican su ubicación actual. No se modifican campos sin asignación.
(read only)|(chỉ đọc)|(solo lectura)
Map |Ánh xạ |Asignar 
Column |Cột |Columna 
· formula detected|· phát hiện công thức|· fórmula detectada
Do not map|Không ánh xạ|No asignar
Use this same mapping for all modes in|Dùng chung ánh xạ cho mọi chế độ của|Usar la misma asignación para todos los modos de
(replaces any mode-specific mappings)|(thay thế ánh xạ riêng của từng chế độ)|(reemplaza las asignaciones de cada modo)
Save Mapping|Lưu ánh xạ|Guardar asignación
Report row|Dòng báo cáo|Fila del reporte
Operation failed.|Thao tác thất bại.|Falló la operación.
Searching report…|Đang tìm trong báo cáo…|Buscando en el reporte…
New label pair added for review. It is NOT a verified match.|Đã thêm cặp nhãn mới để xem xét. Chưa xác nhận khớp.|Se agregó un nuevo par para revisión. NO es una coincidencia verificada.
QR not found. New report row created.|Không tìm thấy QR. Đã tạo dòng mới.|No se encontró el QR. Se creó una fila nueva.
Multiple matching rows. Select the correct row.|Có nhiều dòng khớp. Chọn dòng đúng.|Hay varias filas coincidentes. Selecciona la correcta.
Label matched: existing report pair.|Nhãn khớp: cặp nhãn đã có trong báo cáo.|Las etiquetas coinciden: el par ya existe en el reporte.
Existing pair has status {0}. Review required.|Cặp nhãn hiện có trạng thái {0}. Cần xem xét.|El par existente tiene estado {0}. Requiere revisión.
Existing report record found.|Đã tìm thấy bản ghi hiện có.|Se encontró el registro existente.
No membership found. OUT cannot be completed.|Không tìm thấy vật chứa. Không thể thực hiện OUT.|No se encontró el artículo en un contenedor. No se puede completar OUT.
New membership. Confirm IN to create a report row.|Chưa có bản ghi. Xác nhận IN để tạo dòng báo cáo.|Registro nuevo. Confirma IN para crear una fila.
QR not found in the processing report. Scan another label.|Không tìm thấy QR trong báo cáo xử lý. Quét nhãn khác.|No se encontró el QR en el reporte de procesamiento. Escanea otra etiqueta.
Enter or scan a QR value.|Nhập hoặc quét mã QR.|Ingresa o escanea un código QR.
Scan the matching confirmation label.|Quét nhãn xác nhận khớp.|Escanea la etiqueta de confirmación correspondiente.
Confirmation label does not match. Scan the corresponding label again.|Nhãn xác nhận không khớp. Quét lại nhãn tương ứng.|La etiqueta de confirmación no coincide. Escanea de nuevo la etiqueta correspondiente.
Confirmation label matched.|Nhãn xác nhận đã khớp.|La etiqueta de confirmación coincide.
Scan the matching second label.|Quét nhãn thứ hai khớp mã QR.|Escanea la segunda etiqueta correspondiente.
Camera failed to start.|Không thể khởi động camera.|No se pudo iniciar la cámara.
Select a record first.|Chọn bản ghi trước.|Primero selecciona un registro.
Cannot OUT an item that is not in this container.|Không thể thực hiện OUT cho vật không nằm trong thùng/túi này.|No se puede realizar OUT de un artículo que no está en este contenedor.
Resolve duplicate membership rows before saving.|Xử lý dòng trùng trước khi lưu.|Resuelve las filas duplicadas antes de guardar.
Scan the corresponding confirmation label.|Quét nhãn xác nhận tương ứng.|Escanea la etiqueta de confirmación correspondiente.
Saving mapped cells…|Đang lưu các ô đã ánh xạ…|Guardando celdas asignadas…
QR not found. New report row created and saved.|Không tìm thấy QR. Đã tạo và lưu dòng mới.|No se encontró el QR. Se creó y guardó una fila nueva.
{0} saved.|Đã lưu {0}.|Se guardó {0}.
Saved mapped cells. Formulas and unrelated columns left untouched.|Đã lưu ô ánh xạ, giữ nguyên công thức và các cột khác.|Se guardaron las celdas asignadas. No se modificaron las fórmulas ni otras columnas.
Operation|Thao tác|Operación
Report mapping saved.|Đã lưu ánh xạ báo cáo.|Se guardó la asignación del reporte.
Missing required mappings:|Thiếu ánh xạ bắt buộc:|Faltan asignaciones obligatorias:
. Open Report Settings.|. Mở cài đặt báo cáo.|. Abre la configuración del reporte.
First QR type (used only for a newly created row)|Loại QR đầu tiên (chỉ áp dụng khi tạo dòng mới)|Tipo de primer QR (solo para filas nuevas)
Scion|Cành ghép|Injerto
Rootstock|Gốc ghép|Portainjerto
Confirmation QR (same label)|QR xác nhận (cùng nhãn)|QR de confirmación (misma etiqueta)
Skip child|Bỏ qua mã con|Omitir elemento
Next label A|Nhãn A tiếp theo|Siguiente etiqueta A
Choose matching row|Chọn dòng khớp|Selecciona la fila coincidente
Row|Dòng|Fila
Enter mapped values|Nhập giá trị đã ánh xạ|Ingresa valores asignados
Confirm |Xác nhận |Confirmar 
Saved information. Press Edit to make changes.|Thông tin đã lưu. Bấm Chỉnh sửa để thay đổi.|Información guardada. Presiona Editar para hacer cambios.
Harvest photos|Ảnh thu hoạch|Fotos de cosecha
Photo count is taken from the photos captured for this QR.|Số ảnh được tính từ các ảnh đã chụp cho mã QR này.|El número de fotos se obtiene de las fotos capturadas para este QR.
(formula protected)|(công thức được bảo vệ)|(fórmula protegida)
Append note|Thêm ghi chú|Agregar nota
Save mapped values|Lưu giá trị đã ánh xạ|Guardar valores asignados
Save |Lưu |Guardar 
Cancel edit|Hủy chỉnh sửa|Cancelar edición
Scanning workflow|Quy trình quét|Flujo de escaneo
Existing workflow|Quy trình hiện có|Flujo existente
Custom Report|Báo cáo tùy chỉnh|Reporte personalizado
Report operation|Thao tác báo cáo|Operación del reporte
QR / White Code|QR / Mã trắng|QR / Código blanco
Scan / save timestamp|Thời gian quét / lưu|Fecha y hora de escaneo / guardado
Note|Ghi chú|Nota
Size|Kích cỡ|Tamaño
Report reference (No.) – optional|Số tham chiếu báo cáo (No.) – tùy chọn|Referencia del reporte (No.) – opcional
Processing quantity (lookup)|Số lượng xử lý (tra cứu)|Cantidad procesada (consulta)
Packing date|Ngày đóng gói|Fecha de empaque
Packing quantity|Số lượng đóng gói|Cantidad de empaque
Bin number|Số thùng|Número de contenedor
Unpacking date|Ngày mở gói|Fecha de desempaque
Unpacking quantity|Số lượng mở gói|Cantidad de desempaque
Packing|Đóng gói|Empaque
Unpacking|Mở gói|Desempaque
IN – Put inside|IN – Đưa vào|IN – Meter
OUT – Take out|OUT – Lấy ra|OUT – Sacar
Harvest / Processing|Thu hoạch / Xử lý|Cosecha / Procesamiento
Photo count|Số ảnh|Cantidad de fotos
OR quantity|Số lượng OR|Cantidad OR
Bag Scanning|Quét túi|Escaneo de bolsas
Bag label|Nhãn túi|Etiqueta de bolsa
Vine ID|Mã cây nho|ID de vid
IN / OUT status|Trạng thái IN / OUT|Estado IN / OUT
Bin Scanning|Quét thùng|Escaneo de contenedores
Bin label|Nhãn thùng|Etiqueta del contenedor
First label / A|Nhãn đầu tiên / A|Primera etiqueta / A
Second label / B|Nhãn thứ hai / B|Segunda etiqueta / B
Check result / review status|Kết quả / trạng thái xem xét|Resultado / estado de revisión
One for one|Từng cặp|Uno a uno
Many for one (keep label B)|Nhiều với một (giữ nhãn B)|Varios contra uno (conservar etiqueta B)
Own Rooted (OR)|Cây tự rễ (OR)|Raíz propia (OR)
Grafting|Ghép|Injerto
Latest storage timestamp for {0} is in the future. Correct the report timestamp before scanning.|Thời gian kho gần nhất của {0} nằm trong tương lai. Sửa thời gian báo cáo trước khi quét.|La última fecha y hora de almacenamiento de {0} es futura. Corrige el dato del reporte antes de escanear.
Duplicate IN: {0} is already IN this bag.|IN trùng: {0} đã ở trong túi này.|IN duplicado: {0} ya está en esta bolsa.
Duplicate IN: {0} is already IN this bin.|IN trùng: {0} đã ở trong thùng này.|IN duplicado: {0} ya está en este contenedor.
Item {0} is already IN another bag: {1}. Scan OUT first.|{0} đã IN trong túi khác: {1}. Quét OUT trước.|{0} ya está IN en otra bolsa: {1}. Escanea OUT primero.
Item {0} is already IN another bin: {1}. Scan OUT first.|{0} đã IN trong thùng khác: {1}. Quét OUT trước.|{0} ya está IN en otro contenedor: {1}. Escanea OUT primero.
Cannot OUT: {0} is IN bag {1}, not this bag.|Không thể OUT: {0} nằm trong túi {1}, không phải túi này.|No se puede hacer OUT: {0} está IN en la bolsa {1}, no en esta.
Cannot OUT: {0} is IN bin {1}, not this bin.|Không thể OUT: {0} nằm trong thùng {1}, không phải thùng này.|No se puede hacer OUT: {0} está IN en el contenedor {1}, no en este.
Cannot OUT: {0} is not currently IN this bag.|Không thể OUT: {0} hiện không ở trong túi này.|No se puede hacer OUT: {0} no está IN en esta bolsa.
Cannot OUT: {0} is not currently IN this bin.|Không thể OUT: {0} hiện không ở trong thùng này.|No se puede hacer OUT: {0} no está IN en este contenedor.
All three grafting labels match the selected record.|Cả ba nhãn ghép đều khớp bản ghi đã chọn.|Las tres etiquetas de injerto coinciden con el registro seleccionado.
Label matched. Scan the remaining grafting label.|Nhãn đã khớp. Quét nhãn ghép còn lại.|Etiqueta coincidente. Escanea la etiqueta de injerto restante.
Label Not Match: scion or rootstock and combination QR must match the same report row.|Nhãn không khớp: QR cành hoặc gốc ghép và tổ hợp phải cùng dòng báo cáo.|Las etiquetas no coinciden: el injerto o portainjerto y QR de combinación deben corresponder a la misma fila.
Label Not Match: combination QR must match the scion and rootstock on the selected report row.|Nhãn không khớp: QR tổ hợp phải khớp cành và gốc ghép của dòng đã chọn.|Las etiquetas no coinciden: el QR de combinación debe corresponder al injerto y portainjerto de la fila seleccionada.
Scan the required combination QR.|Quét QR tổ hợp bắt buộc.|Escanea el QR de combinación requerido.
No Packing Record. Use the new packing flow to scan both vine labels and the combination QR.|Chưa có bản ghi đóng gói. Quét cả hai nhãn cây và QR tổ hợp theo luồng đóng gói mới.|No hay registro de empaque. Escanea ambas etiquetas y el QR de combinación con el nuevo flujo.
Form|Biểu mẫu|Formulario
Cancel form|Hủy biểu mẫu|Cancelar formulario
Cancel operation|Hủy thao tác|Cancelar operación
Existing report date:|Ngày hiện có trong báo cáo:|Fecha existente en el reporte:
. Select the date explicitly to confirm.|. Chọn ngày để xác nhận.|. Selecciona la fecha para confirmar.
OK|OK|Aceptar
Rescan|Quét lại|Volver a escanear
Scan message|Thông báo quét|Mensaje de escaneo
the required label|nhãn bắt buộc|la etiqueta requerida
. Move away from the previous label before scanning.|. Di chuyển khỏi nhãn trước khi quét.|. Aléjate de la etiqueta anterior antes de escanear.
· Combination|· Tổ hợp|· Combinación
· Report No.|· Số báo cáo|· Núm. de reporte
· Size|· Kích cỡ|· Tamaño
· Packed|· Đã đóng gói|· Empacado
-- Select GRAFTING tab --|-- Chọn tab GHÉP --|-- Selecciona pestaña de INJERTO --
-- Select OR tab --|-- Chọn tab OR --|-- Selecciona pestaña OR --
Bin #|Số thùng|Núm. de contenedor
Bin # (required)|Số thùng (bắt buộc)|Núm. de contenedor (obligatorio)
Click Load Tabs to apply the new Google Sheet link before scanning.|Bấm Tải tab để áp dụng liên kết Google Sheets mới trước khi quét.|Presiona Cargar pestañas para aplicar el nuevo enlace de Google Sheets antes de escanear.
Edit Packing Form|Chỉnh sửa biểu mẫu đóng gói|Editar formulario de empaque
Edit Unpacking Form|Chỉnh sửa biểu mẫu mở gói|Editar formulario de desempaque
Finish or reset the current operation before changing the sheet or tabs.|Hoàn tất hoặc đặt lại thao tác hiện tại trước khi đổi trang tính hoặc tab.|Termina o reinicia la operación actual antes de cambiar la hoja o pestaña.
GRAFTING tab name|Tên tab GHÉP|Nombre de pestaña INJERTO
OR tab name|Tên tab OR|Nombre de pestaña OR
Grafting-Packing|Đóng gói cây ghép|Empaque de injertos
Grafting-Unpacking|Mở gói cây ghép|Desempaque de injertos
OR-Packing|Đóng gói cây tự rễ (OR)|Empaque de raíz propia (OR)
OR-Unpacking|Mở gói cây tự rễ (OR)|Desempaque de raíz propia (OR)
Load tabs, then choose OR and GRAFTING tabs. Settings save immediately when you change the dropdowns.|Tải các tab, sau đó chọn tab OR và GHÉP. Cài đặt tự lưu khi đổi lựa chọn.|Carga las pestañas y selecciona OR e INJERTO. Se guarda la configuración al cambiar las listas.
Note (append)|Ghi chú (thêm vào)|Nota (agregar)
Packing / Unpacking Management|Quản lý đóng gói / mở gói|Administración de empaque / desempaque
Packing Date|Ngày đóng gói|Fecha de empaque
Packing Form|Biểu mẫu đóng gói|Formulario de empaque
Packing Quantity|Số lượng đóng gói|Cantidad de empaque
Unpacking Date|Ngày mở gói|Fecha de desempaque
Unpacking Form|Biểu mẫu mở gói|Formulario de desempaque
Unpacking Quantity|Số lượng mở gói|Cantidad de desempaque
Record|Bản ghi|Registro
Rescan matching label|Quét lại nhãn khớp|Volver a escanear etiqueta coincidente
Reset current operation|Đặt lại thao tác hiện tại|Reiniciar operación actual
Save Packing|Lưu đóng gói|Guardar empaque
Save Unpacking|Lưu mở gói|Guardar desempaque
Scan the Combination Label QR.|Quét QR nhãn tổ hợp.|Escanea el QR de la etiqueta de combinación.
Scan the OR label QR.|Quét QR nhãn OR.|Escanea el QR de la etiqueta OR.
Scan the Scion, Rootstock or Combination Label QR.|Quét QR cành ghép, gốc ghép hoặc nhãn tổ hợp.|Escanea el QR del injerto, portainjerto o etiqueta de combinación.
Scan the matching vine or combination label. It must be a different label from the selected report row.|Quét nhãn cây hoặc nhãn tổ hợp khớp. Phải là nhãn khác trong dòng báo cáo đã chọn.|Escanea la etiqueta de vid o de combinación coincidente. Debe ser una etiqueta diferente de la fila seleccionada.
Second QR does NOT match the first QR. OK = Re-scan the second label Cancel = Cancel operation (back to idle)|QR thứ hai KHÔNG khớp QR đầu tiên. OK = Quét lại nhãn thứ hai; Hủy = Hủy thao tác.|El segundo QR NO coincide con el primero. Aceptar = volver a escanear; Cancelar = cancelar la operación.
Setup (Packing / Unpacking Sheet)|Cài đặt trang tính đóng gói / mở gói|Configuración de hoja de empaque / desempaque
Validation: Packing Quantity cannot exceed Processing Quantity.|Kiểm tra: Số lượng đóng gói không thể vượt số lượng xử lý.|Validación: La cantidad de empaque no puede superar la cantidad procesada.
Validation: Unpacking Quantity cannot exceed Packing Quantity.|Kiểm tra: Số lượng mở gói không thể vượt số lượng đóng gói.|Validación: La cantidad de desempaque no puede superar la cantidad de empaque.
Validation: Packing quantity cannot exceed processing quantity. Notes are appended to the existing record.|Kiểm tra: Số lượng đóng gói không được vượt số lượng xử lý. Ghi chú được thêm vào bản ghi hiện có.|Validación: La cantidad de empaque no puede superar la cantidad procesada. Las notas se agregan al registro existente.
Validation: Unpacking quantity cannot exceed processing or packing quantity. Notes are appended to the existing record.|Kiểm tra: Số lượng mở gói không được vượt số lượng xử lý hoặc đóng gói. Ghi chú được thêm vào bản ghi hiện có.|Validación: La cantidad de desempaque no puede superar la cantidad procesada ni empacada. Las notas se agregan al registro existente.
bin number|số thùng|número de contenedor
number|số lượng|cantidad
Scion, Rootstock or Combination QR|QR cành ghép, gốc ghép hoặc tổ hợp|QR de injerto, portainjerto o combinación
Confirmed grafting QR {0}|QR ghép xác nhận {0}|QR de injerto confirmado {0}
Next matching QR ({0} of 3)|QR khớp tiếp theo ({0} / 3)|Siguiente QR coincidente ({0} de 3)
No sheet tabs returned.|Không có tab trang tính.|No se devolvieron pestañas.
Loaded {0} tab(s) from the selected Google Sheet. Choose OR and GRAFTING tabs.|Đã tải {0} tab từ Google Sheets đã chọn. Chọn tab OR và GHÉP.|Se cargaron {0} pestañas de Google Sheets. Elige las pestañas OR e INJERTO.
Google Sheet link changed or is not set. Click Load Tabs first.|Liên kết trang tính đã thay đổi hoặc chưa được đặt. Bấm Tải tab trước.|El enlace cambió o no está configurado. Presiona Cargar pestañas primero.
Grafting tab name is required.|Cần tên tab ghép.|Se requiere el nombre de la pestaña de injerto.
OR tab name is required.|Cần tên tab OR.|Se requiere el nombre de la pestaña OR.
Please select a valid sheet tab.|Chọn tab hợp lệ.|Selecciona una pestaña válida.
Empty QR result.|Kết quả QR trống.|Resultado QR vacío.
Record not found in OR tab. Operation cancelled.|Không tìm thấy bản ghi trong tab OR. Đã hủy thao tác.|No se encontró el registro en la pestaña OR. Operación cancelada.
Record not found in Grafting tab. Operation cancelled.|Không tìm thấy bản ghi trong tab GHÉP. Đã hủy thao tác.|No se encontró el registro en la pestaña de injerto. Operación cancelada.
Failed to lookup record.|Không thể tra cứu bản ghi.|No se pudo buscar el registro.
Missing first scan context. Start OR-Packing again.|Thiếu mã quét đầu tiên. Bắt đầu lại đóng gói OR.|Falta el primer escaneo. Reinicia el empaque OR.
Missing rowIndex.|Thiếu số dòng.|Falta el número de fila.
Packing Date is required.|Cần ngày đóng gói.|Se requiere la fecha de empaque.
Bin # is required.|Cần số thùng.|Se requiere el número de contenedor.
Packing Quantity is required.|Cần số lượng đóng gói.|Se requiere la cantidad de empaque.
Missing or invalid "Processing Quantity" in the record. Cannot validate packing quantity.|Số lượng xử lý trong bản ghi thiếu hoặc không hợp lệ. Không thể kiểm tra số lượng đóng gói.|Falta la cantidad procesada o no es válida. No se puede validar la cantidad de empaque.
Invalid "Packing Quantity". Please enter a numeric value.|Số lượng đóng gói không hợp lệ. Nhập giá trị số.|Cantidad de empaque no válida. Ingresa un valor numérico.
Packing Quantity ({0}) cannot be greater than Processing Quantity ({1}).|Số lượng đóng gói ({0}) không được vượt số lượng xử lý ({1}).|La cantidad de empaque ({0}) no puede superar la cantidad procesada ({1}).
Packing quantity ({0}) cannot exceed processing quantity ({1}).|Số lượng đóng gói ({0}) không được vượt số lượng xử lý ({1}).|La cantidad de empaque ({0}) no puede superar la cantidad procesada ({1}).
Saved packing.|Đã lưu đóng gói.|Empaque guardado.
Failed to save packing.|Không thể lưu đóng gói.|No se pudo guardar el empaque.
No Packing Record|Không có bản ghi đóng gói|No hay registro de empaque
No Packing Record. Operation cancelled.|Không có bản ghi đóng gói. Đã hủy thao tác.|No hay registro de empaque. Operación cancelada.
Unpacking Date is required.|Cần ngày mở gói.|Se requiere la fecha de desempaque.
Unpacking Quantity is required.|Cần số lượng mở gói.|Se requiere la cantidad de desempaque.
Missing or invalid "Packing Quantity" in the record. Cannot validate unpacking quantity.|Số lượng đóng gói thiếu hoặc không hợp lệ. Không thể kiểm tra số lượng mở gói.|Falta la cantidad empacada o no es válida. No se puede validar el desempaque.
Invalid "Unpacking Quantity". Please enter a numeric value.|Số lượng mở gói không hợp lệ. Nhập giá trị số.|Cantidad de desempaque no válida. Ingresa un valor numérico.
Missing or invalid "Processing Quantity" in the record. Cannot validate unpacking quantity.|Số lượng xử lý thiếu hoặc không hợp lệ. Không thể kiểm tra số lượng mở gói.|Falta la cantidad procesada o no es válida. No se puede validar el desempaque.
Unpacking Quantity ({0}) cannot be greater than Processing Quantity ({1}).|Số lượng mở gói ({0}) không được vượt số lượng xử lý ({1}).|La cantidad de desempaque ({0}) no puede superar la cantidad procesada ({1}).
Unpacking Quantity ({0}) cannot be greater than Packing Quantity ({1}).|Số lượng mở gói ({0}) không được vượt số lượng đóng gói ({1}).|La cantidad de desempaque ({0}) no puede superar la cantidad de empaque ({1}).
Unpacking quantity ({0}) cannot exceed processing quantity ({1}).|Số lượng mở gói ({0}) không được vượt số lượng xử lý ({1}).|La cantidad de desempaque ({0}) no puede superar la cantidad procesada ({1}).
Unpacking quantity ({0}) cannot exceed packing quantity ({1}).|Số lượng mở gói ({0}) không được vượt số lượng đóng gói ({1}).|La cantidad de desempaque ({0}) no puede superar la cantidad de empaque ({1}).
Saved unpacking.|Đã lưu mở gói.|Desempaque guardado.
Failed to save unpacking.|Không thể lưu mở gói.|No se pudo guardar el desempaque.
Label Not Match: scan the matching label from the selected report row.|Nhãn không khớp: quét nhãn khớp trong dòng báo cáo đã chọn.|La etiqueta no coincide: escanea la etiqueta correspondiente de la fila seleccionada.
The report record changed. Scan again before packing.|Bản ghi đã thay đổi. Quét lại trước khi đóng gói.|Cambió el registro del reporte. Escanea de nuevo antes de empacar.
Failed to lookup grafting packing record.|Không thể tra cứu bản ghi đóng gói cây ghép.|No se pudo buscar el registro de empaque de injerto.
Record not found in report. Operation cancelled.|Không tìm thấy bản ghi. Đã hủy thao tác.|No se encontró el registro. Operación cancelada.
Scan the matching vine and combination QR labels before packing.|Quét QR cây ghép và tổ hợp khớp trước khi đóng gói.|Escanea los QR de vid y combinación correspondientes antes de empacar.
Saved grafting packing.|Đã lưu đóng gói cây ghép.|Se guardó el empaque de injerto.
Failed to save grafting packing.|Không thể lưu đóng gói cây ghép.|No se pudo guardar el empaque de injerto.
Failed to lookup grafting unpacking record.|Không thể tra cứu bản ghi mở gói cây ghép.|No se pudo buscar el registro de desempaque de injerto.
Saved grafting unpacking.|Đã lưu mở gói cây ghép.|Se guardó el desempaque de injerto.
Failed to save grafting unpacking.|Không thể lưu mở gói cây ghép.|No se pudo guardar el desempaque de injerto.
Unexpected new report row: this operation requires an existing record. Contact the app administrator.|Có dòng mới không mong đợi: thao tác yêu cầu bản ghi hiện có. Liên hệ quản trị ứng dụng.|Fila nueva inesperada: esta operación requiere un registro existente. Contacta al administrador.
Multiple matching records. Choose the correct row by size or report reference (No.).|Có nhiều bản ghi khớp. Chọn dòng đúng theo kích cỡ hoặc số tham chiếu.|Hay varios registros coincidentes. Elige la fila correcta por tamaño o referencia.
Scan a different matching grafting label.|Quét nhãn ghép khác khớp mã.|Escanea otra etiqueta de injerto que coincida.
The scanned label does not match the selected report row.|Nhãn vừa quét không khớp dòng đã chọn.|La etiqueta escaneada no coincide con la fila seleccionada.
Scan the matching second QR before packing.|Quét QR thứ hai khớp trước khi đóng gói.|Escanea el segundo QR correspondiente antes de empacar.
Scan the matching scion, rootstock and combination QR labels before packing.|Quét QR cành ghép, gốc ghép và tổ hợp khớp trước khi đóng gói.|Escanea los QR correspondientes de injerto, portainjerto y combinación antes de empacar.
Enter a valid nonnegative packing quantity.|Nhập số lượng đóng gói hợp lệ không âm.|Ingresa una cantidad de empaque válida no negativa.
Enter a valid nonnegative unpacking quantity.|Nhập số lượng mở gói hợp lệ không âm.|Ingresa una cantidad de desempaque válida no negativa.
Missing or invalid processing quantity in the report.|Số lượng xử lý báo cáo thiếu hoặc không hợp lệ.|Falta la cantidad procesada o no es válida en el reporte.
Missing or invalid packing quantity in the report.|Số lượng đóng gói báo cáo thiếu hoặc không hợp lệ.|Falta la cantidad de empaque o no es válida en el reporte.
Second QR label does not match the first label.|Nhãn QR thứ hai không khớp nhãn đầu tiên.|La segunda etiqueta QR no coincide con la primera.
Close Bin Storage Settings|Đóng cài đặt kho thùng|Cerrar configuración de almacenamiento
Bin Storage Settings|Cài đặt kho thùng|Configuración de almacenamiento
Bin Storage Sheet Setup|Cài đặt trang tính kho thùng|Configuración de hoja de almacenamiento
Google Sheet link (contains your storage tabs)|Liên kết Google Sheets (chứa các tab kho)|Enlace de Google Sheets (contiene las pestañas de almacenamiento)
Bag scan → write to tab|Quét túi → ghi vào tab|Escaneo de bolsas → guardar en pestaña
Bin scan → write to tab|Quét thùng → ghi vào tab|Escaneo de contenedores → guardar en pestaña
Save Bin Storage Setup|Lưu cài đặt kho thùng|Guardar configuración de almacenamiento
Tip: Create tabs first in Google Sheets, then click “Load Tabs”, then choose where each scan mode writes.|Mẹo: Tạo tab trong Google Sheets, bấm “Tải tab”, rồi chọn nơi ghi từng chế độ quét.|Consejo: Crea pestañas en Google Sheets, presiona “Cargar pestañas” y elige dónde guardar cada modo.
Bag → Vines|Túi → Cây nho|Bolsa → Vides
Bin → Bags|Thùng → Túi|Contenedor → Bolsas
Ready. Click Start Scanning.|Sẵn sàng. Bấm Bắt đầu quét.|Listo. Presiona Iniciar escaneo.
Please complete Bin Storage setup above first.|Hoàn tất cài đặt kho thùng ở trên trước.|Primero completa la configuración de almacenamiento.
Scan Bag Label|Quét nhãn túi|Escanear etiqueta de bolsa
Scan Bin Label|Quét nhãn thùng|Escanear etiqueta de contenedor
Parent:|Mã vật chứa:|Contenedor:
Now scan vine labels (bulk)|Quét nhiều nhãn cây nho|Escanea varias etiquetas de vid
Now scan bag labels (bulk)|Quét nhiều nhãn túi|Escanea varias etiquetas de bolsas
. Scanned:|. Đã quét:|. Escaneados:
Existing already in sheet for this parent:|Đã có trong trang tính cho vật chứa này:|Ya registrados para este contenedor:
Resume Scan|Tiếp tục quét|Reanudar escaneo
Scanned|Đã quét|Escaneados
Storage Sheet link invalid (cannot find spreadsheet ID).|Liên kết trang tính kho không hợp lệ (không tìm thấy ID).|Enlace de hoja de almacenamiento no válido (no se encontró el ID).
Loaded {0} tab(s). Choose where to write Bag and Bin scans.|Đã tải {0} tab. Chọn nơi ghi quét túi và thùng.|Se cargaron {0} pestañas. Elige dónde guardar los escaneos de bolsas y contenedores.
Failed to load sheet tabs.|Không thể tải các tab trang tính.|No se pudieron cargar las pestañas.
Select a tab for Bag scans.|Chọn tab quét túi.|Selecciona una pestaña para escaneo de bolsas.
Select a tab for Bin scans.|Chọn tab quét thùng.|Selecciona una pestaña para escaneo de contenedores.
Failed to save Bin Storage settings.|Không thể lưu cài đặt kho thùng.|No se pudo guardar la configuración de almacenamiento.
Duplicate ignored: "{0}" already scanned.|Bỏ qua mã trùng: "{0}" đã quét.|Se omitió el duplicado: "{0}" ya fue escaneado.
Duplicate ignored: Bag "{0}" already contains vine "{1}".|Bỏ qua mã trùng: Túi "{0}" đã chứa cây "{1}".|Se omitió el duplicado: La bolsa "{0}" ya contiene la vid "{1}".
Duplicate ignored: Bin "{0}" already contains bag "{1}".|Bỏ qua mã trùng: Thùng "{0}" đã chứa túi "{1}".|Se omitió el duplicado: El contenedor "{0}" ya contiene la bolsa "{1}".
Vine "{0}" already belongs to another bag: "{1}".|Cây "{0}" đã nằm trong túi khác: "{1}".|La vid "{0}" ya pertenece a otra bolsa: "{1}".
Bag "{0}" already belongs to another bin: "{1}".|Túi "{0}" đã nằm trong thùng khác: "{1}".|La bolsa "{0}" ya pertenece a otro contenedor: "{1}".
{0} added. Scan the next label.|Đã thêm {0}. Quét nhãn tiếp theo.|Se agregó {0}. Escanea la siguiente etiqueta.
{0} queued. Membership will be checked on Save.|Đã xếp hàng {0}. Kiểm tra vật chứa khi lưu.|{0} en espera. Se verificará su pertenencia al guardar.
Failed to load existing records. Duplicates will be blocked on Save.|Không thể tải bản ghi cũ. Mã trùng sẽ bị chặn khi lưu.|No se pudieron cargar registros existentes. Se bloquearán duplicados al guardar.
Now bulk scan Vine labels into this Bag.|Quét nhiều nhãn cây vào túi này.|Escanea varias etiquetas de vid en esta bolsa.
Now bulk scan Bag labels into this Bin.|Quét nhiều nhãn túi vào thùng này.|Escanea varias etiquetas de bolsas en este contenedor.
Missing parent label. Scan Bag/Bin first.|Thiếu nhãn vật chứa. Quét túi/thùng trước.|Falta la etiqueta del contenedor. Escanea la bolsa o el contenedor primero.
No scanned items yet.|Chưa quét mã nào.|Aún no hay elementos escaneados.
Saved Bag → Vines.|Đã lưu túi → cây.|Se guardó bolsa → vides.
Saved Bin → Bags.|Đã lưu thùng → túi.|Se guardó contenedor → bolsas.
Cleared scans.|Đã xóa mã quét.|Se borraron los escaneos.
once|một lần|una vez
Scan multiple|Quét nhiều|Escanea varios
QR codes. Scanned:|mã QR. Đã quét:|códigos QR. Escaneados:
· Checking:|· Đang kiểm tra:|· Verificando:
Latest status:|Trạng thái gần nhất:|Último estado:
New record — will be created on Save|Bản ghi mới — sẽ tạo khi lưu|Registro nuevo; se creará al guardar
Existing record|Bản ghi hiện có|Registro existente
Note (included on each new event)|Ghi chú (thêm vào mỗi sự kiện mới)|Nota (incluida en cada evento nuevo)
Working…|Đang xử lý…|Procesando…
Cancel / New parent scan|Hủy / Quét vật chứa mới|Cancelar / Escanear nuevo contenedor
Storage scan message|Thông báo quét kho|Mensaje de escaneo de almacenamiento
Parent selected. Scan multiple Vine ID QR codes.|Đã chọn vật chứa. Quét nhiều mã QR cây nho.|Contenedor seleccionado. Escanea varios QR de vid.
Parent selected. Scan multiple Bag label QR codes.|Đã chọn vật chứa. Quét nhiều mã QR túi.|Contenedor seleccionado. Escanea varios QR de bolsas.
Checking latest status for {0}…|Đang kiểm tra trạng thái gần nhất của {0}…|Verificando el último estado de {0}…
{0} added. Scan the next Vine ID or Save.|Đã thêm {0}. Quét mã cây tiếp theo hoặc lưu.|Se agregó {0}. Escanea la siguiente vid o guarda.
{0} added. Scan the next Bag label or Save.|Đã thêm {0}. Quét nhãn túi tiếp theo hoặc lưu.|Se agregó {0}. Escanea la siguiente bolsa o guarda.
{0} Vine ID scans added. Scan the next or Save.|Đã thêm {0} mã cây. Quét tiếp hoặc lưu.|Se agregaron {0} escaneos de vid. Escanea el siguiente o guarda.
{0} Bag label scans added. Scan the next or Save.|Đã thêm {0} mã túi. Quét tiếp hoặc lưu.|Se agregaron {0} escaneos de bolsas. Escanea el siguiente o guarda.
Scan not added.|Không thêm mã quét.|No se agregó el escaneo.
Saving {0} scans…|Đang lưu {0} mã quét…|Guardando {0} escaneos…
{0} Vine ID scan(s) saved as {1}.|Đã lưu {0} mã cây với trạng thái {1}.|Se guardaron {0} escaneos de vid como {1}.
{0} Bag label scan(s) saved as {1}.|Đã lưu {0} mã túi với trạng thái {1}.|Se guardaron {0} escaneos de bolsa como {1}.
Batch not confirmed. Review the report and remove or rescan any changed items.|Đợt quét chưa được xác nhận. Kiểm tra báo cáo và xóa hoặc quét lại mã đã thay đổi.|Lote sin confirmar. Revisa el reporte y elimina o vuelve a escanear elementos modificados.
Storage save failed.|Không thể lưu kho.|No se pudo guardar el almacenamiento.
Unexpected storage validation response. Scan again.|Phản hồi kiểm tra kho không mong đợi. Quét lại.|Respuesta inesperada de validación. Escanea de nuevo.
Unable to check latest storage status.|Không thể kiểm tra trạng thái kho gần nhất.|No se pudo verificar el último estado de almacenamiento.
Storage update required. Please contact the app administrator.|Cần cập nhật hệ thống kho. Liên hệ quản trị ứng dụng.|Se requiere actualizar el almacenamiento. Contacta al administrador.
{0}: Scan rejected.|{0}: Mã quét bị từ chối.|{0}: Escaneo rechazado.
Duplicate ignored: {0} is already in this scan batch.|Bỏ qua mã trùng: {0} đã có trong đợt quét.|Se omitió el duplicado: {0} ya está en el lote.
100 items scanned. Save this batch before scanning more.|Đã quét 100 mã. Lưu đợt này trước khi quét thêm.|Se escanearon 100 elementos. Guarda el lote antes de escanear más.
Loading Tabs…|Đang tải các tab…|Cargando pestañas…
Loading Columns…|Đang tải các cột…|Cargando columnas…
Save Harvest first to create a log record.|Hãy lưu thu hoạch trước để tạo dòng nhật ký.|Guarda la cosecha para crear un registro primero.
Scan processing label to continue.|Quét nhãn xử lý để tiếp tục.|Escanea la etiqueta de procesamiento para continuar.
unknown|không rõ|desconocido
· No.|· Số|· Núm.
Missing Proxy URL. Go to Setup first.|Thiếu URL proxy. Vào Cài đặt trước.|Falta la URL del proxy. Ve primero a Configuración.
Label Check file link invalid (cannot find spreadsheet ID).|Liên kết kiểm tra nhãn không hợp lệ (không tìm thấy ID trang tính).|Enlace de verificación no válido (no se encontró el ID de la hoja).
Loaded {0} tab(s).|Đã tải {0} tab.|Se cargaron {0} pestañas.
Failed to load tabs.|Không thể tải các tab.|No se pudieron cargar las pestañas.
Select a tab first.|Chọn tab trước.|Primero selecciona una pestaña.
Columns loaded. Choose Column A and Column B.|Đã tải các cột. Chọn cột A và cột B.|Se cargaron las columnas. Elige A y B.
Label Check file link invalid.|Liên kết kiểm tra nhãn không hợp lệ.|Enlace de verificación no válido.
Tab name is required.|Cần tên tab.|Se requiere el nombre de la pestaña.
Column A / First Label column is required.|Cần cột A / nhãn đầu tiên.|Se requiere la columna A / primera etiqueta.
Column B / Second Label column is required.|Cần cột B / nhãn thứ hai.|Se requiere la columna B / segunda etiqueta.
Label Check settings saved.|Đã lưu cài đặt kiểm tra nhãn.|Se guardó la configuración de verificación.
Harvest Sheet link invalid (cannot find spreadsheet ID).|Liên kết trang tính thu hoạch không hợp lệ (không tìm thấy ID trang tính).|Enlace de hoja de cosecha no válido (no se encontró el ID).
Harvest tab name is required.|Cần tên tab thu hoạch.|Se requiere el nombre de la pestaña de cosecha.
Harvest settings saved.|Đã lưu cài đặt thu hoạch.|Se guardó la configuración de cosecha.
Failed to save Harvest settings.|Không thể lưu cài đặt thu hoạch.|No se pudo guardar la configuración de cosecha.
Harvest saved. Ready to scan next item.|Đã lưu thu hoạch. Sẵn sàng quét cây tiếp theo.|Cosecha guardada. Listo para escanear la siguiente planta.
Processing saved. Ready to scan next item.|Đã lưu xử lý. Sẵn sàng quét cây tiếp theo.|Procesamiento guardado. Listo para escanear la siguiente planta.
Ready to scan next item.|Sẵn sàng quét cây tiếp theo.|Listo para escanear la siguiente planta.
Multiple Rows Same Size|Nhiều dòng cùng kích cỡ|Varias filas con el mismo tamaño
There are multirow in the label check log|Có nhiều dòng trong nhật ký kiểm tra nhãn|Hay varias filas en el registro de verificación
Number of shoots is 2. Enter information for both Shoot 1 and Shoot 2 before saving.|Số chồi là 2. Nhập thông tin cho cả chồi 1 và chồi 2 trước khi lưu.|El número de brotes es 2. Ingresa los datos de ambos brotes antes de guardar.
Number of shoots is 1. Only one shoot length may have information. Clear the extra shoot before saving.|Số chồi là 1. Chỉ được nhập chiều dài một chồi. Xóa chiều dài chồi thừa trước khi lưu.|El número de brotes es 1. Solo una longitud debe tener datos. Borra el brote adicional antes de guardar.
Invalid header row. Use 0 for no header.|Dòng tiêu đề không hợp lệ. Dùng 0 nếu không có tiêu đề.|Fila de encabezados no válida. Usa 0 si no hay encabezado.
Report has too many columns; use a narrower report tab.|Báo cáo có quá nhiều cột; dùng tab ít cột hơn.|El reporte tiene demasiadas columnas; usa una pestaña más estrecha.
This report is not approved for Custom Report mode. Add its spreadsheet ID to the QR_MAPPED_REPORT_SPREADSHEET_IDS script property.|Báo cáo chưa được phê duyệt cho chế độ báo cáo tùy chỉnh. Thêm ID trang tính vào thuộc tính tập lệnh QR_MAPPED_REPORT_SPREADSHEET_IDS.|Este reporte no está autorizado para Reporte personalizado. Agrega el ID de la hoja a la propiedad del script QR_MAPPED_REPORT_SPREADSHEET_IDS.
Unknown report profile.|Hồ sơ báo cáo không xác định.|Perfil del reporte desconocido.
Invalid operation.|Thao tác không hợp lệ.|Operación no válida.
Report tab changed. Load and save its mapping again.|Tab báo cáo đã thay đổi. Tải và lưu lại ánh xạ.|Cambió la pestaña del reporte. Carga y guarda la asignación de nuevo.
Unknown report field: {0}|Trường báo cáo không xác định: {0}|Campo del reporte desconocido: {0}
Invalid mapped column for {0}|Cột ánh xạ không hợp lệ cho {0}|Columna asignada no válida para {0}
Missing mapped header for {0}|Thiếu tiêu đề ánh xạ cho {0}|Falta encabezado asignado para {0}
Header "{0}" is missing or duplicated. Rename duplicate headers and reload the mapping.|Tiêu đề "{0}" thiếu hoặc trùng. Đổi tên tiêu đề trùng và tải lại ánh xạ.|Falta el encabezado "{0}" o está duplicado. Cambia los nombres duplicados y recarga la asignación.
Two app fields cannot use the same destination column.|Hai trường ứng dụng không thể ghi vào cùng một cột.|Dos campos de la app no pueden usar la misma columna de destino.
Map the QR lookup field: {0}|Ánh xạ trường tra cứu QR: {0}|Asigna el campo de búsqueda QR: {0}
Map an IN/OUT status column before scanning.|Ánh xạ cột trạng thái IN/OUT trước khi quét.|Asigna una columna de estado IN/OUT antes de escanear.
Map a result column to distinguish new unverified label pairs.|Ánh xạ cột kết quả để phân biệt cặp nhãn mới chưa xác nhận.|Asigna una columna de resultado para distinguir pares nuevos sin verificar.
Map scion and rootstock QR headers to preserve grafting label checks.|Ánh xạ tiêu đề QR cành và gốc ghép để kiểm tra nhãn ghép.|Asigna los encabezados QR de injerto y portainjerto para mantener la verificación.
Map processing quantity, packing quantity and packing date.|Ánh xạ số lượng xử lý, số lượng và ngày đóng gói.|Asigna la cantidad procesada, la cantidad y fecha de empaque.
Map processing quantity, packing quantity, unpacking quantity and unpacking date.|Ánh xạ số lượng xử lý, số lượng đóng gói, số lượng và ngày mở gói.|Asigna la cantidad procesada, cantidad de empaque, cantidad y fecha de desempaque.
Scan the required QR: {0}|Quét QR bắt buộc: {0}|Escanea el QR requerido: {0}
QR value is too long.|Mã QR quá dài.|El código QR es demasiado largo.
Another scan is saving. Please try again.|Lần quét khác đang lưu. Hãy thử lại.|Se está guardando otro escaneo. Inténtalo de nuevo.
Formula column protected: {0}. Choose an input column instead.|Cột công thức được bảo vệ: {0}. Hãy chọn cột nhập khác.|Columna con fórmula protegida: {0}. Elige otra columna de entrada.
Formula cell protected: {0}|Ô công thức được bảo vệ: {0}|Celda con fórmula protegida: {0}
Protected cell: {0}|Ô được bảo vệ: {0}|Celda protegida: {0}
Value too long: {0}|Giá trị quá dài: {0}|Valor demasiado largo: {0}
Record no longer exists. Scan again.|Bản ghi không còn tồn tại. Quét lại.|El registro ya no existe. Escanea de nuevo.
Multiple records match. Select the correct row again.|Có nhiều bản ghi khớp. Chọn lại dòng đúng.|Coinciden varios registros. Selecciona de nuevo la fila correcta.
Load the record before saving.|Tải bản ghi trước khi lưu.|Carga el registro antes de guardar.
Record changed since it was loaded. Scan again before saving.|Bản ghi đã thay đổi sau khi tải. Quét lại trước khi lưu.|El registro cambió después de cargarse. Escanea de nuevo antes de guardar.
Ambiguous duplicate records. Map a distinct record number or resolve duplicates before saving.|Có bản ghi trùng không rõ ràng. Ánh xạ số tham chiếu riêng hoặc xử lý trùng trước khi lưu.|Registros duplicados ambiguos. Asigna una referencia distinta o resuelve los duplicados antes de guardar.
Unknown storage status '{0}'; use IN or OUT.|Trạng thái kho '{0}' không xác định; dùng IN hoặc OUT.|Estado de almacenamiento '{0}' desconocido; usa IN u OUT.
Scan the child before saving.|Quét mã con trước khi lưu.|Escanea el elemento antes de guardar.
Record changed for {0}. Scan again before saving.|Bản ghi {0} đã thay đổi. Quét lại trước khi lưu.|El registro de {0} cambió. Escanea de nuevo antes de guardar.
Protected formula column: {0}|Cột công thức được bảo vệ: {0}|Columna con fórmula protegida: {0}
Not a storage operation.|Không phải thao tác kho.|No es una operación de almacenamiento.
Scan between 1 and 100 children per batch.|Quét từ 1 đến 100 mã con mỗi đợt.|Escanea entre 1 y 100 elementos por lote.
Duplicate child in scan batch: {0}|Mã con trùng trong đợt quét: {0}|Elemento duplicado en el lote: {0}
Use the correct operation action.|Dùng thao tác đúng.|Usa la operación correcta.
Multiple Rows Same Size. Operation cancelled.|Nhiều dòng cùng kích cỡ. Đã hủy thao tác.|Varias filas del mismo tamaño. Operación cancelada.
Confirmation label does not match the scanned QR.|Nhãn xác nhận không khớp QR đã quét.|La etiqueta de confirmación no coincide con el QR escaneado.
Scan the matching combination QR before packing.|Quét mã QR tổ hợp khớp trước khi đóng gói.|Escanea el QR de combinación correspondiente antes de empacar.
Unmapped or invalid write field: {0}|Trường ghi chưa ánh xạ hoặc không hợp lệ: {0}|Campo de escritura sin asignar o no válido: {0}
Packing quantity cannot exceed processing quantity.|Số lượng đóng gói không thể vượt số lượng xử lý.|La cantidad de empaque no puede superar la cantidad procesada.
Packing date is required.|Cần ngày đóng gói.|Se requiere la fecha de empaque.
Unpacking quantity cannot exceed processing quantity.|Số lượng mở gói không thể vượt số lượng xử lý.|La cantidad de desempaque no puede superar la cantidad procesada.
Unpacking quantity cannot exceed packing quantity.|Số lượng mở gói không thể vượt số lượng đóng gói.|La cantidad de desempaque no puede superar la cantidad de empaque.
Unpacking date is required.|Cần ngày mở gói.|Se requiere la fecha de desempaque.
Enter at least one mapped value to save.|Nhập ít nhất một giá trị đã ánh xạ để lưu.|Ingresa al menos un valor asignado para guardar.
Combination label QR|QR nhãn tổ hợp|QR de etiqueta de combinación
Scion QR|QR cành ghép|QR del injerto
Rootstock QR|QR gốc ghép|QR del portainjerto
`.trim().split("\n");
export const UI_TRANSLATIONS = Object.fromEntries(rows.map(line=>{
  const [en,vi,es]=line.split("|");
  return [en,[vi,es]];
}));
