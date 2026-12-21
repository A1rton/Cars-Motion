# Arquitectura y operación

## Mapa del código

| Área | Archivos que conviene revisar primero |
| --- | --- |
| Inicio | `index.html`, `src/main.js`, `src/style.css`, `src/car-arrival.js` |
| Autos y fichas | `src/auto-routes.js`, `src/catalog.js`, `src/catalog-data.js`, `src/reference-vehicles.js`, `src/public-inventory.js`, `src/vehicle-detail.js` |
| Configurador | `src/configurator.js` coordina etapas y cotización. `configurator-selection.js` concentra las reglas del cliente. `configurator-scene.js` intercambia fotos decodificadas. La API y Vite comparten la selección de opciones visibles en `backend/src/commercial-options.ts`. `shared/configurators/` contiene definiciones de la demo. |
| Panel | `admin/` usa Vite y TypeScript. `admin/src/vehicles.ts` y `admin/src/configurator.ts` manejan inventario y configuraciones. |
| API y persistencia | `backend/` usa Fastify, TypeScript y MariaDB. `backend/src/configurator-model.ts` valida definiciones y calcula cotizaciones. Las migraciones están en `backend/migrations/`. |
| Windows | `scripts/launcher.cmd.in` y `scripts/portable/`. El sitio autónomo usa el servidor portable en Go. La demo conectada x64 incluye Node, MariaDB y el panel. `dist/` y `SHA256SUMS.txt` forman parte de la entrega. |

El frontend usa módulos ES, Vite, CSS, fuentes locales, GSAP, ScrollTrigger, Flip y Swiper. El servidor conectado sirve el catálogo, el panel en `/admin/`, la API en `/api/` y los recursos publicados en `/media/`. Consultá [README](../../README.md), [backend](../../backend/README.md) y [contrato de API](../../backend/API.md) para opciones de ejecución. XAMPP se utilizó para desarrollo de MariaDB. La demo portable ya incluye su propia base. Producción requiere servidor, persistencia de fotos y base, contacto comercial y configuración del entorno.

## Obligatorio

- La modalidad conectada usa el inventario público de la API. Si falla, permitir reintentar. Los ejemplos estáticos pertenecen al modo autónomo. En conectado, una baja o despublicación debe desaparecer del catálogo y su URL directa debe dejar de resolver.
- Mantener el ID público estable. Validar publicación, fotos y permisos en servidor. Conservar controles de sesión, rol, origen, CSRF y revisión. El enlace de WhatsApp se habilita si el servidor devuelve un número, con preferencia por el contacto de la sucursal cuando corresponde. Las pruebas inspeccionan el enlace sin enviar mensajes.
- Mantener la validación de identidad, dependencias, incompatibilidades y cálculo de precios en cliente y servidor. El navegador actualiza la cotización al cambiar la revisión publicada. La publicación y la configuración se verifican juntas antes de exponer datos.
- Las instalaciones existentes conservan unidades editadas, desactivadas, archivadas o eliminadas. El contenido inicial de la demo se instala o migra solo cuando coincide con los registros de ejemplo esperados. Probá las migraciones en bases temporales con casos de edición y repetición.
- Actualizá el ZIP portable, las huellas y `dist/` siguiendo [AGENTS.md](../../AGENTS.md) cuando toque la distribución. Un lanzamiento desde un ZIP recién descargado y extraído debe funcionar en Windows con Node y npm fuera del PATH. Verificá x64, x86 y ARM conforme al workflow. El panel portable corresponde a x64.

## Si la carpeta dice una cosa y el navegador muestra otra

1. Comprobá la ruta abierta, la rama y la igualdad de `HEAD` con el commit publicado en `origin/main`. Conservá archivos locales y stashes al sincronizar.
2. Identificá el modo del sitio y consultá la ficha y su configuración en la API que usa la pestaña. En Windows, los accesos pueden reutilizar una instancia activa. Si quedó cargada una versión anterior, cerrá Cars Motion de forma ordenada y volvé a abrir desde la carpeta actualizada.
3. Confirmá que la publicación y las etapas coincidan con la nueva versión, y que el inventario conectado siga disponible. Si la instancia ya es nueva pero quedó la unidad anterior, revisá si es una publicación modificada o una baja protegida por la migración. Preservá los datos y diagnosticá el caso antes de editar.
4. Si un CMD abierto desde dentro del ZIP dice que faltan archivos, probá la distribución vigente y la extracción completa desde Explorer. Un éxito en una copia de desarrollo con sus dependencias instaladas deja sin verificar la experiencia de quien descarga.

## Comprobaciones recomendadas

Usá `node scripts/test-catalog-filters.mjs`, `node scripts/test-configurator.mjs` y `node scripts/test-configurator-catalog.mjs` con el servidor local cuando correspondan. Para la modalidad conectada, ejecutá las pruebas de `backend/` en una base de prueba y verificá panel, catálogo y ficha en navegador. Consultá [VERIFICACION-DOWNLOAD-ZIP.md](../VERIFICACION-DOWNLOAD-ZIP.md) y [VERIFICACION.md](../VERIFICACION.md) para el paquete y la verificación visual. Contrastá informes históricos con la configuración y resultados de los workflows vigentes.

## Editor comercial

El [flujo del panel](../GUIA-CONFIGURADOR.md) reemplaza la calibración del [estudio anterior](https://github.com/A1rton/Cars-Motion/issues/40). La API conserva las reglas de precios, permisos y compatibilidad. El editor usa la identidad y la portada de la ficha, ordena las categorías y registra procedencia sin pedir enlaces. Sin portada en Autos se muestra «Sin imagen». Las opciones alternativas sin foto quedan pendientes. El cliente tampoco puede incluirlas indirectamente mediante un paquete.

Antes de actualizar una instalación, respaldá MariaDB y el directorio de fotos. La migración 005 copia las definiciones previas con su revisión y estado en `configurator_archive`. No reescribe las originales ni recupera bajas. La copia se conserva con la unidad y sus fotos privadas no se reciclan por quedar fuera de la interfaz. La copia desaparece al borrar definitivamente el vehículo. Para volver a la versión anterior usá el respaldo coherente de base, fotos y aplicación. No edites migraciones ya aplicadas.

### Evidencia de la revisión

- [Alta desde el panel](../../backend/test/universal.browser.ts) en una base desechable. Las fotos de ensayo usan el A 200 ya incluido, con dos cargas independientes para probar el cambio de recurso. La prueba verifica la ruta, la carga y el total. No certifica dos colores comerciales diferentes. El navegador recorta una rueda de la toma de ensayo. Revisá manualmente los recortes en fondos complejos.
- [Panel en escritorio](capturas/opciones-panel.png), [llanta en celular](capturas/opciones-llantas.png) y [resumen móvil](capturas/opciones-resumen.png). Importes de ensayo en USD. Base 20.000 más pintura 100, llanta 200 e interior 450 dan 20.750. Se comprueba también la actualización del precio de la unidad y el alta de portada desde el editor.
- [Inventario y ajustes del Porsche](../../backend/test/configurator.browser.ts), [archivo y migración repetida](../../backend/test/portable-catalog.test.ts), [diez plantillas en cinco tamaños](../../scripts/test-configurator-catalog.mjs) y [precio animado y navegación](../../scripts/test-configurator.mjs). El estado real de cada oferta depende de las fotos y la disponibilidad que registre la concesionaria.
- Los diez configuradores de la demo abren el resumen hasta que se carguen opciones. Las definiciones históricas de ejemplo se reconocen por código de demo y huella de la definición completa al leerlas, sin modificar los registros. Una edición o una versión desconocida se conserva. El Lexus sigue fuera del configurador mientras se identifica la versión.
