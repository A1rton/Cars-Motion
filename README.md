# Cars Motion

Plataforma web automotriz de portafolio: catálogo de vehículos, configurador interactivo y administración del inventario con API y base de datos. Proyecto en desarrollo colaborativo; la muestra usa unidades y precios ilustrativos, no constituye una oferta comercial.

![Inicio de Cars Motion, captura de referencia](docs/captures/inicio-1440.jpg)

## Evaluar el proyecto

| Quiero ver | Dónde |
| --- | --- |
| Probar la versión actual | [Descargar y abrir en Windows](#abrir-en-windows) |
| Preparar la demo online | [Guía de publicación](docs/DEMO-ONLINE.md) |
| Entender las decisiones del sistema | [Arquitectura y recorrido técnico](docs/ARQUITECTURA.md) |
| Revisar el contrato HTTP | [Documentación de la API](backend/API.md) |
| Ver el configurador en escritorio y móvil | [Mercedes A 200: referencia y capturas](docs/memoria/a200-referencia.md) · [Porsche y demás modelos: auditoría visual](docs/configuradores/AUDITORIA-FOTOGRAFICA.md) |
| Revisar las pruebas de CI | [GitHub Actions](https://github.com/A1rton/Cars-Motion/actions) · [Verificación del ZIP](docs/VERIFICACION-DOWNLOAD-ZIP.md) |

### Stack

| Capa | Tecnologías |
| --- | --- |
| Sitio público | HTML, CSS, JavaScript (módulos ES), GSAP, Swiper y Vite |
| Panel administrativo | TypeScript y Vite |
| API y persistencia | Node.js 22+, TypeScript, Fastify, Zod, Sharp, MariaDB, mysql2 |
| Distribución autónoma | Go, Batchfile de Windows, PowerShell y Python para compilación/verificación |
| Calidad | Pruebas Node.js, Playwright y GitHub Actions |

El [motor del configurador y sus definiciones](docs/ARQUITECTURA.md#configurador) permiten seleccionar opciones, consultar compatibilidades y obtener una cotización. Los límites de cobertura visual y procedencia de los recursos están documentados; no se afirma que todas las configuraciones tengan fotografía exacta.

![Configurador del A 200: captura de referencia](docs/memoria/capturas/escritorio-perfil.jpg)

*Capturas de referencia guardadas en el repositorio; consultá la [fecha, versión y atribuciones](docs/memoria/a200-referencia.md).*

Para colaborar en el proyecto, consultá [AGENTS.md](AGENTS.md) y la [memoria compartida](docs/memoria/README.md).

## Abrir en Windows

En GitHub, elegí **Code → Download ZIP** y luego **Extraer todo** en el Explorador de Windows.

1. Entrá en la carpeta extraída y hacé doble clic en **Abrir Panel de Administracion.cmd** (Windows x64).
2. En el navegador, creá tu primera cuenta con tu nombre, correo y contraseña. En los próximos accesos, iniciá sesión con esa cuenta.
3. Elegí **Ver página** en el panel para ver los vehículos publicados. Dejá abierta la ventana del servidor mientras lo usás.

El ZIP incluye el servidor y la base de datos. Funciona sin Internet y sin instalar Node.js ni XAMPP. La cuenta, los vehículos y las fotos se guardan en `%LOCALAPPDATA%\CarsMotion-Demo` para tu usuario de Windows.

### Abrir el catálogo

En Windows x64, **Abrir CarsMotion.cmd** y **Abrir Panel de Administracion.cmd** abren el sitio y el panel del mismo servidor. El catálogo arranca con once publicaciones de ejemplo editables, con precios ilustrativos. Diez publicaciones de ejemplo tienen configurador con opciones o equipamiento de fábrica, vistas de detalle y un resumen editable. La identificación del Lexus está pendiente. Podés eliminar las publicaciones definitivamente. Los borradores quedan en el panel hasta que los publiques.

El botón **Configurar** está en Autos y en la ficha de cada unidad nueva con un configurador habilitado. La demo indica el mercado de cada versión y separa los importes estimados de una cotización comercial. En la versión conectada, la [guía del configurador](docs/GUIA-CONFIGURADOR.md) explica cómo preparar el lateral, calibrar las ruedas, cargar opciones y previsualizar un borrador antes de publicarlo. El resumen usa el número publicado en **WhatsApp comercial**.

Consultá [los vehículos, las guías de pedido y el registro de pruebas](docs/configuradores/README.md).

En ARM64, x86 y cuando el Explorador extrae únicamente el CMD, se abre la muestra independiente. Para gestionar el inventario, extraé la carpeta completa en Windows x64.

### Compatibilidad

Se necesita Windows y un navegador moderno ya instalado, como Microsoft Edge.

| Windows | Servidor incluido |
| --- | --- |
| Windows 10 u 11, Intel/AMD de 64 bits | Servidor y base del panel portable |
| Windows 10 u 11, ARM64 | `runtime/CarsMotion-arm64.exe` |
| Windows 10 de 32 bits, procesador con SSE2 | `runtime/CarsMotion-x86.exe` |

El lanzador elige la arquitectura automáticamente, incluso desde un proceso de 32 bits en Windows de 64 bits. Windows 11 no tiene edición x86 de 32 bits. No se admite Windows 7/8. El servidor solo escucha en tu computadora (`127.0.0.1`) y usa las DLL incluidas en Windows. Los avisos de redistribución están en `licencias/`.

### Qué incluye la página

La franja de marcas permite recorrer nueve emblemas con las flechas laterales o deslizando en una pantalla táctil. Cada emblema abre la colección filtrada por marca. El inicio también incluye un menú adaptable, filtros, ampliación de fotografías y un control para pausar las animaciones. Imágenes, fuentes y JavaScript están incluidos localmente.

En **Autos** podés buscar modelos, combinar filtros, cambiar el orden y abrir las fichas con imágenes y datos técnicos del fabricante. El catálogo inicial incluye modelos de referencia. Los precios, años y kilometrajes de ejemplo son ilustrativos. En la demo offline, Contacto muestra un aviso. En la versión conectada, Inicio y Autos leen las publicaciones del panel y Contacto usa su WhatsApp. Para ejecutar el sitio conectado y el panel en el mismo servidor, seguí la [guía del backend](backend/README.md).

## Editar el código (solo para desarrolladores)

Los archivos editables siguen en `index.html`, `src/`, `public/` y `vite.config.js`. Para editarlos necesitás Node.js 22.12 o posterior:

```sh
npm ci
npm run dev
```

Antes de publicar cambios en el diseño, regenerá y **agregá la compilación al mismo commit**. Python 3 se usa solamente para las verificaciones de mantenimiento:

```sh
python scripts/build-download.py
git add dist "Abrir CarsMotion.cmd" SHA256SUMS.txt
python scripts/check-download.py --git
git commit
git push
```

GitHub incluye los archivos del commit de la rama seleccionada al descargar. Por eso `dist/`, `runtime/`, `licencias/` y el lanzador se guardan directamente en Git, sin Git LFS. `node_modules/` y `.work/` quedan excluidos. No hay un paso de instalación en el equipo del visitante.

### Servidor portable y pruebas

El código del servidor está en `scripts/portable/`. Resuelve `dist` desde la ubicación del ejecutable, independientemente de la carpeta de trabajo. Para regenerar los tres ejecutables, el mantenedor necesita Go **1.27.4**:

```sh
python scripts/build-runtime.py
python scripts/check-download.py --refresh
git add runtime licencias SHA256SUMS.txt
python scripts/check-download.py --git
```

`python scripts/build-runtime.py --check` recompila en una carpeta temporal y compara los tres binarios y las licencias, sin sobrescribirlos.

La comprobación **Download ZIP** en GitHub Actions verifica la inclusión en Git, recompila la página para detectar un `dist` desactualizado, descarga el archivo fuente del commit desde GitHub y ejecuta el lanzador desde una extracción nueva. Prueba x64, x86 sobre Windows x64 y ARM64 nativo; el proceso de CarsMotion no tiene Node.js en su PATH. Las pruebas de navegador x64 bloquean las solicitudes que no sean locales.

La ejecución de esas pruebas requiere publicar el commit y que GitHub Actions esté habilitado. Su existencia no implica que hayan pasado. Consultá el registro de [verificación](docs/VERIFICACION-DOWNLOAD-ZIP.md) para distinguir las pruebas realizadas de las pendientes.
