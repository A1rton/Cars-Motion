# Arquitectura y operación

## Mapa del código

| Área | Archivos que conviene revisar primero |
| --- | --- |
| Inicio | `index.html`, `src/main.js`, `src/style.css`, `src/car-arrival.js` |
| Autos y fichas | `src/auto-routes.js`, `src/catalog.js`, `src/catalog-data.js`, `src/reference-vehicles.js`, `src/public-inventory.js`, `src/vehicle-detail.js` |
| Configurador | `src/configurator.js` coordina etapas y cotización. `configurator-selection.js` concentra las reglas del cliente. `configurator-scene.js`, `configurator-camera.js` y `configurator-profile.js` administran escenas y animación. La API devuelve la calibración de la unidad en `visuals.profile`. `shared/configurators/` contiene definiciones de la demo. |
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

## Estudio administrable

El [issue #40](https://github.com/A1rton/Cars-Motion/issues/40) conserva el alcance. Antes, el editor ya ordenaba etapas y opciones, relacionaba imágenes y manejaba precios y compatibilidades. El cliente elegía uno de cinco módulos por identidad y completaba algunas vistas conectadas con datos empaquetados. Ahora el sitio conectado obtiene geometría, máscaras y recursos exclusivamente de la definición publicada. En el modo autónomo se lee el mismo formato desde las plantillas empaquetadas. Una alta conectada no recompila la web ni aparece en una descarga estática anterior.

- El panel usa [análisis de píxeles](../../admin/src/analyze-profile.ts) sobre una copia de hasta 800 px de lado mayor. El fondo se estima desde el borde. Se buscan centros en las normales de bordes y se contrasta cada candidato con anillos. La silueta y los indicios de una luz trasera sugieren el sentido de marcha. El contraste propone un foco de óptica. El tono de la chapa y las regiones conectadas generan una selección inicial. Los resultados requieren revisión. Se descartan detecciones insuficientes.
- Se evaluaron el [método de gradiente para círculos de OpenCV](https://docs.opencv.org/4.x/d4/d70/tutorial_hough_circle.html) y [selección por conectividad](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html). El editor usa [Canvas local](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData) y TypeScript. No descarga modelos ni usa tokens o servicios externos. El servidor conserva Sharp para verificar y optimizar fotografías.
- El [editor](../../admin/src/calibration.ts) permite mover centros y focos y corregir la máscara. [Los contornos](../../admin/src/contours.ts) pasan al plano de la toma. El visor superpone las caras de la misma foto sobre sus bujes y aplica el ángulo de rodadura en radianes como desplazamiento dividido por radio en la misma escala. Se deshace la perspectiva antes del giro y se vuelve a aplicar después. El final devuelve cada cara a su posición original. La pintura transforma la luminancia dentro de la máscara. Una selección de pinza fija reutiliza píxeles visibles y no reconstruye geometría oculta.
- El contrato y las rutas están en [API](../../backend/API.md#editor-visual-de-la-unidad). La vista previa comparte el visor público, entrega la definición validada solo entre ventanas del mismo origen y estima importes en memoria. La cotización pública conectada se confirma en el servidor, con control de revisión. No se envían mensajes durante las pruebas.
- La base persistente necesita respaldo de MariaDB y del directorio de fotos. La migración 003 separa las cargas del estudio. La 004 compara la huella de la definición de cada ejemplo anterior y agrega el perfil solo a copias reconocidas, públicas y activas. Se conserva cada revisión personalizada, baja o borrador. En una copia editada anterior sin perfil, revisá las fotos y cargá el lateral en el panel. Usar una plantilla completa reemplaza los campos del editor. El instalador de una demo nueva usa las plantillas ya migradas.
- Para añadir otra clase de efecto, definí el parámetro y sus límites en el [esquema](../../backend/src/configurator-visuals.ts), agregá el control en el editor y resolvé su ausencia en la escena compartida. Verificá recursos privados, funcionamiento sin el dato, movimiento reducido y sesiones antiguas. Para nuevas marcas basta la [guía del panel](../GUIA-CONFIGURADOR.md).

### Evidencia de la revisión

[Prueba de una marca inédita](../../backend/test/universal.browser.ts) en base temporal con fotografías de ensayo del A 200. Carga, reutilización, ajuste de buje, borrador privado, compatibilidad, vista previa, llantas con y sin superposición, publicación desde el panel, total de USD 20.750, reinicio de Fastify sobre la misma base y edición del precio. [Migraciones repetidas](../../backend/test/portable-catalog.test.ts), [edición de ambos ejemplos](../../backend/test/configurator.browser.ts) y [prueba del editor](../../scripts/test-calibration.mjs).

La comparación con `a82b6af` usó Chromium a 1440 × 900 y 390 × 844, escala 1 y movimiento reducido. Se registraron 28 capturas. Las doce del Mercedes coincidieron byte por byte. En el Porsche coincidieron pintura, llantas y resumen en ambas resoluciones. En las otras cinco etapas se incorporaron descripciones breves y una aclaración general para Exterior. Los recorridos con movimiento se prueban aparte con los scripts del configurador.

| Muestra | Antes | Después |
| --- | --- | --- |
| A 200 en escritorio | [Perfil](capturas/a200-antes.png) | [Perfil](capturas/a200-despues.png) |
| GT3 Touring en celular | [Óptica](capturas/gt3-antes.png) | [Óptica](capturas/gt3-despues.png) |
| Alta de ensayo | [Calibración](capturas/universal-calibracion.png) | [Resumen móvil](capturas/universal-resumen.png) |
