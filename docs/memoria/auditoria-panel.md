# Auditoría del panel de Cars Motion

La revisión parte de d0fdd4d. La columna de origen resume el comportamiento documentado en el diagnóstico independiente. Las comprobaciones corresponden a la rama de trabajo con datos ficticios. El diagnóstico inicial combinaba simulaciones y lectura de código. Las pruebas posteriores usaron Edge, Fastify y MariaDB 10.4.32 en Windows x64.

## Verificación por hallazgo

Las rutas abreviadas de esta tabla se encuentran en [admin/src](../../admin/src) y [backend/src](../../backend/src). Los casos numerados se pueden repetir en [panel-audit.browser.ts](../../backend/test/panel-audit.browser.ts). Las pruebas de inventario, configurador y borradores complementan esos recorridos.

| Nº | Problema de origen | Corrección y comprobación |
| --- | --- | --- |
| 01 | El editor seguía habilitado al fallar la lectura posterior a publicar. | draft.ts, vehicles.ts y configurator.ts sustituyen el editor vencido. Un GET 502 después de un PUT real dejó bloqueada la edición en ambas pantallas. Reintentar recuperó 61.000 y hubo un solo PUT por publicación. |
| 02 | La ficha podía cambiar la moneda de un adicional sin revisar el importe. | configurator.ts en ambas capas y editor-drafts.ts conservan el importe original y exigen la revisión. De USD 750 a ARS 725.000 se cotizaron ARS 90.725.000. De vuelta en USD se confirmaron 800 y el total fue 60.800. Se verificaron la moneda del enlace y el rechazo de una revisión incompleta en servidor. |
| 03 | Volvía una copia anterior al reconectar. | draft.ts reconoce reintentos de la misma escritura. Con dos fallos se recuperaron 52.000 y luego persistieron 57.000 al recargar. Dos pestañas con Rojo y Azul mantuvieron la diferencia. |
| 04 | Retirar aplicaba precio y fotos privados. | inventory.ts y vehicles.ts separan el retiro de la edición. La ficha aplicada conservó 50.000 y cero fotos. El borrador recuperó 43.000 y dos fotos. La consulta pública devolvió 404. |
| 05 | Una opción sin nombre bloqueaba el retiro. | configurator.ts retira por revisión, incluso con Interior incompleto. La consulta pública devolvió 404 y el borrador conservó la opción oculta. |
| 06 | Los kilómetros ocultos de un usado bloqueaban el alta como nuevo. | vehicles.ts y validation.ts toman la condición final. Al alternar se recuperaron 42.000 km y al aplicar como nuevo se verificó cero. |
| 07 | Repetir Duplicar generaba dos unidades. | vehicles.ts e inventory.ts bloquean la acción y recuperan el resultado por operación con la migración 007. Se cortó la respuesta después de crear la copia. El reintento devolvió la misma unidad, con un registro de duplicación y precio aplicado. |
| 08 | La primera pintura recibía blanco automáticamente. | configurator-options.ts y configurator-media.ts separan pendiente de confirmado. Negro sin confirmar llevó el foco a la muestra. Se comprobó el negro confirmado y se probaron pinturas con fotos en vista previa y catálogo. |
| 09 | El mensaje de publicación ignoraba la visibilidad de la ficha. | El servidor calcula la visibilidad con las condiciones del catálogo. El editor advierte cuando usa datos aplicados. Se contrastó el estado con la consulta pública al cambiar la moneda y retirar la oferta. |
| 10 | Un conflicto de revisión se confundía con otros errores. | errors.ts, ui.ts, draft.ts y draft-review.ts permiten comparar versiones antes de resolver. Una edición intercalada entre guardado y publicación mostró 58.000 frente a 59.000 y se pudo volver a la copia privada. |
| 11 | Otro administrador podía sobrescribir permisos y guardar sin cambios cerraba sesiones. | auth.ts y settings.ts comparan permisos iniciales y vigentes. Dos sesiones detectaron la colisión. La sesión del vendedor siguió abierta al repetir permisos y venció al modificarlos. Se conservó la edición del otro rol. |
| 12 | Fallaba el descarte y quedaba detenido el guardado. | draft.ts ofrece reintentar o conservar. Se interrumpió el descarte antes del autoguardado y se recuperó el valor 58.000 al elegir conservar. |
| 13 | El panel intentaba leer todo como JSON. | ui.ts y main.ts tratan el estado HTTP y el contenido por separado. Se probaron 401 y 502 con HTML y 204 vacío. La sesión vencida vuelve al ingreso, la conexión interrumpida admite reintento. |
| 14 | Se recortaban los espacios de la contraseña inicial. | ui.ts respeta el valor literal. Se creó una cuenta ficticia y se inició sesión con espacios al principio y al final. |
| 15 | El resumen de una opción de serie quedaba viejo. | configurator-options.ts y configurator-fields.ts actualizan las opciones hermanas. La anterior plegada pasó a precio pendiente. Con dos de serie se impidió cambiar a elección única. |
| 16 | Se podían duplicar pinturas y superar límites. | El editor reabre Pintura y limita a 20 categorías y 50 opciones por categoría. Se ensayaron los dos límites. Al ocultar todas se comprobó la oferta vacía y el borrador privado. |
| 17 | Una foto inválida detenía un lote y los descartes agotaban el cupo. | vehicles.ts, draft.ts, storage.ts y editor-drafts.ts aíslan errores. Se rechazaron un archivo corrupto y otro de 24,6 MP. Falló una carga y se guardó el precio. Tras descartar tres lotes de 30 se pudo cargar otra foto. La migración 008 libera cupo y la limpieza de ensayo conservó la foto referenciada después de simular 25 horas. |
| 18 | Cambiaba la portada sin aviso y centrar la llanta exigía arrastrar. | vehicles.ts y wheel-photo.ts explicitan la portada y devuelven el foco. Se usaron flechas del teclado, botones de dirección, cancelación y aceptación del recorte. |
| 19 | Al cambiar la marca quedaban combinaciones incompatibles. | vehicles.ts filtra sugerencias activas y pide revisar dependencias. Al cambiar la marca el modelo quedó inválido. Al restaurarla se pudo publicar. |
| 20 | El alta carecía de elección de sucursal. | vehicles.ts e inventory.ts conservan la asignación y validan la sede. Con dos sucursales se comprobó el destino elegido. En la cotización se verificó el contacto principal al desactivar la sede. Se inspeccionaron enlaces sin enviar mensajes. |

## Revisión adicional y capturas

La revisión encontró que un fallo transitorio al abrir el panel llevaba al ingreso aunque la sesión siguiera vigente. Ahora se puede reintentar desde esa pantalla. También se agruparon las acciones secundarias, se identificó cada enlace de edición por vehículo y se renombró el acceso a la contraseña como **Mi cuenta**. La comparación de ediciones omite diferencias de formato decimal y presenta nombres para las relaciones entre opciones.

[Recarga tras publicar](capturas/auditoria-panel/publicado-recarga.png) · [Comparación de precios](capturas/auditoria-panel/comparar-ediciones.png) · [Moneda](capturas/auditoria-panel/revision-moneda.png) · [Lote de fotos](capturas/auditoria-panel/fotos-por-archivo.png) · [Centrado](capturas/auditoria-panel/centrar-llanta.png) · [Permisos](capturas/auditoria-panel/permisos-concurrentes.png)

[Inventario móvil](capturas/auditoria-panel/inventario-320x568.png) · [Inventario de escritorio](capturas/auditoria-panel/inventario-1366x768.png) · [Inventario con zoom al 200 %](capturas/auditoria-panel/inventario-escala-200.png)

## Instalación de Windows

La primera prueba desde una carpeta vacía detectó que la migración 008 requería ALTER. La versión corregida registra las fotos liberadas en una tabla vinculada con borrado en cascada. La cuenta de la demo conserva sus permisos originales. Se repitió la extracción con el lanzador en modo de preparación y se inició el servidor incluido en el ZIP en un perfil temporal. La página del panel coincidió byte a byte con la compilación y el catálogo devolvió 11 vehículos de ensayo. El proceso se cerró normalmente.

Se verificaron la integridad del ZIP, 20 archivos del panel, 18 del backend, 9 archivos de migraciones, 99 del sitio y el manifiesto del backend. Dos compilaciones reprodujeron la distribución. El control de 129 archivos verificó las huellas y los ejecutables del sitio para x64, x86 y ARM64. La prueba de ejecución fue en Windows x64.

## Alcance y repetición

Usar Node 22, una base de ensayo descartable y las dependencias de cada carpeta. Compilar con npm run build en backend y admin. Con TEST_DATABASE_URL de ensayo, ejecutar npm test y npm run test:browser desde backend. En Windows se usó Edge mediante BROWSER_CHANNEL=msedge. Los recorridos se ejecutaron por archivo. Verificar el paquete con scripts/build-download.py --check y scripts/check-download.py --git después de preparar los cambios.

Se probaron 320×568, 390×844, 430×932, 768×1024, 844×390, 1024×768, 1366×768, 1440×900 y 1920×1080. También se midió el contenedor a 819, 820 y 821 px, y el zoom del navegador al 125 %, 150 % y 200 %. La navegación incluyó teclado, movimiento reducido y una ventana de altura reducida para simular el espacio disponible con el teclado virtual.

Los cortes y errores HTTP fueron inducidos en el navegador. Quedan pendientes los dispositivos físicos, el teclado nativo de celular, una red móvil real y la revisión del equipo. Las capturas corresponden a datos de prueba. La foto pequeña de ensayo permite repetir la prueba de lotes sin almacenar fotografías de clientes.
