# Verificación de Fase 1

Verificación local realizada el 2 de diciembre de 2026 sobre Windows, Node.js 22.23.5, PostgreSQL 17.12 y Chrome instalado. El panel y la API se ejecutaron con datos temporales en esquemas aislados. Las cuentas y contraseñas de prueba se generaron durante la ejecución.

## Resultados locales

| Comprobación | Resultado |
| --- | --- |
| `npm run build` en `backend/` | TypeScript aprobado |
| `npm run build` en `admin/` | TypeScript y compilación Vite aprobados |
| `npm test` con `TEST_DATABASE_URL` | Cuatro pruebas integradas aprobadas |
| `npm run test:browser` | Recorrido administrativo en Chrome aprobado |
| `node scripts/test-catalog-filters.mjs` | Filtros existentes aprobados |
| `git diff --check` | Aprobado |
| Auditoría npm de backend y admin | Sin vulnerabilidades reportadas al instalar las dependencias fijadas |

Las pruebas integradas cubren migraciones repetibles y transaccionales, restricciones, bootstrap único, cookies y CSRF, permisos por rol, cambio obligatorio de contraseña, revocación, inactividad, límites de login persistentes, archivos inválidos, optimización de fotografías, textos y portada, eliminación, precios y moneda, stock independiente de publicación, borradores privados, datos públicos autorizados, WhatsApp y dos ediciones concurrentes del mismo registro.

La prueba de persistencia cierra la aplicación, crea una conexión y una instancia nuevas y comprueba que sobreviven las publicaciones, fotografías y sesiones. PostgreSQL utiliza almacenamiento persistente durante estas pruebas.

## Recorrido de navegador

El recorrido crea una marca, un modelo y una unidad usada desde el panel. Carga una fotografía de referencia de pruebas, publica la unidad, configura WhatsApp, cambia el precio y la disponibilidad, verifica la API pública, despublica y cierra sesión. Comprueba el bloqueo de acceso administrativo después de salir. Las capturas muestran datos identificados como pruebas y se generan desde la misma API y base real usadas por el panel.

Se revisaron las vistas de escritorio de 1440 px y de móvil de 390 px. El script también verifica el ancho del resumen a 1024 y 768 px. El navegador termina sin errores de JavaScript.

![Inventario de pruebas en escritorio](../admin/docs/captures/inventory-desktop.png)

![Resumen de pruebas en escritorio](../admin/docs/captures/dashboard-desktop.png)

![Resumen de pruebas en móvil](../admin/docs/captures/dashboard-mobile.png)

## Distribución pública

El workflow Download ZIP del commit `3696acf` aprobó las cuatro comprobaciones en la ejecución [46918469268](https://github.com/A1rton/Cars-Motion/actions/runs/46918469268). Incluyó dos compilaciones reproducibles del sitio, reproducción de los ejecutables y pruebas de ZIP en Windows x64, x86 y ARM64. La PR muestra las comprobaciones correspondientes a su commit más reciente.

La comparación contra `origin/main` mantiene las fuentes públicas, los recursos, `dist/`, el lanzador y el manifiesto de hashes idénticos. Los cambios administrativos están concentrados en `backend/`, `admin/` y el workflow adicional de pruebas.

## Entrega y operación

La PR acumulada contiene la Fase 1 para revisión del equipo. La integración del frontend público con la API, el configurador, las estadísticas y los módulos comerciales posteriores corresponden a las siguientes etapas. La recuperación por correo depende de incorporar infraestructura de envío. La puesta en producción requiere configurar la base y el volumen persistente de imágenes, HTTPS, respaldo y una primera cuenta propia mediante el asistente.

## Configurador de unidades nuevas, 9 de diciembre de 2026

La rama de integración usa MariaDB. La verificación del configurador se ejecutó en Windows con Node 22.23.5 y MariaDB 10.4.32 extraída del ZIP portable, en una instancia temporal independiente de los datos del panel. La compilación TypeScript y las pruebas de backend se aprobaron en ese entorno.

La prueba integrada guarda una definición desde la API administrativa y comprueba que una actualización concurrente produzca un conflicto de revisión. Verifica la configuración base, precios en centavos, requisitos, exclusiones, disponibilidad por opción y componentes incluidos por un paquete. Retirar el paquete recupera el precio individual del equipamiento elegido. Rechaza importes proporcionados por el cliente. Comprueba también el cambio de año o condición, el retiro de la publicación y la desactivación desde el panel. La cotización genera el texto y enlace de WhatsApp con la sucursal o el contacto global y admite ausencia de teléfono.
