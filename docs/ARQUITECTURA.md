# Arquitectura y decisiones técnicas

Esta guía es el recorrido técnico para una revisión de portafolio. Describe la estructura comprobada en main (`a82b6af`); no reemplaza la [memoria de operación](memoria/arquitectura-y-operacion.md) ni promete funciones pendientes.

## Diagrama del sistema

```mermaid
flowchart LR
    U["Visitante"] --> Web["Catálogo / configurador • JS + Vite"]
    A["Administrador"] --> Admin["Panel • TypeScript + Vite"]
    Web -->|"GET inventario / POST cotización"| API["API REST • Fastify"]
    Admin -->|"Sesión, permisos, CSRF, revisiones"| API
    API --> DB[("MariaDB")]
    API --> Storage["Almacenamiento de fotos"]
    Web -->|Consulta preparada| WA["WhatsApp"]
    Demo["Muestra estática: dist, definiciones y medios"] --> Web
```

- **Conectado:** Fastify sirve el sitio y el panel desde el mismo origen. El servidor consulta el inventario persistente, valida permisos y calcula las cotizaciones.
- **Autónomo:** los recursos de la demo permiten recorrer el catálogo sin servidor de base de datos. No se presenta este modo como inventario comercial ni como panel editable.
- **Portable Windows:** el ZIP fuente incorpora recursos y ejecutables. En x64 la distribución conectada usa el panel y la base incluida; las demás alternativas tienen los límites de la guía de instalación.

## Código fuente

| Área | Punto de entrada |
| --- | --- |
| Sitio público | [src/main.js](../src/main.js), [src/auto-routes.js](../src/auto-routes.js), [src/public-inventory.js](../src/public-inventory.js) |
| Configurador | [src/configurator.js](../src/configurator.js), [src/configurator-scene.js](../src/configurator-scene.js), [src/configurator-profile.js](../src/configurator-profile.js) |
| Panel | [admin/](../admin/), [editor del configurador](../admin/src/configurator.ts) |
| API y reglas | [backend/src/](../backend/src/), [modelo de configuración](../backend/src/configurator-model.ts), [contrato HTTP](../backend/API.md) |
| Persistencia | [migraciones](../backend/migrations/), [guía de operación](../backend/README.md) |
| Datos de referencia | [shared/configurators/](../shared/configurators/), [fuentes por vehículo](configuradores/README.md) |
| Entrega | [scripts/](../scripts/), [workflows](../.github/workflows/) |

## Configurador

```mermaid
sequenceDiagram
    participant B as Navegador
    participant F as Fastify
    participant D as MariaDB
    B->>F: GET configuración publicada
    F->>D: Leer definición y revisión
    D-->>F: Opciones y medios
    F-->>B: Definición válida
    B->>B: Selección y escena visual
    B->>F: POST quote (revisión, IDs de opciones)
    F->>D: Consultar definición vigente
    F-->>B: Total confirmado o error de validación
    B->>B: Mostrar resumen y consulta comercial
```

La previsualización permite interactuar; en modo conectado el servidor es la autoridad del precio y de las opciones compatibles. Los IDs estables y revisiones permiten conservar enlaces y detectar versiones obsoletas. El motor comparte cámaras y transiciones; todavía existen calibraciones por modelo en el código. La transformación hacia un editor visual universal no debe darse por terminada hasta verificarse desde el panel sin cambios de fuente.

## Decisiones y compromisos

| Decisión | Motivo / límite |
| --- | --- |
| Módulos ES y animación por capas | Reutilizar comportamiento y conservar el detalle fotográfico; una toma 2D no demuestra todas las perspectivas. |
| Cotización autoritativa en API | Evitar confiar en importes del cliente y detectar cambios de revisión. |
| MariaDB y migraciones | Integridad, persistencia y control de cambios; copias de seguridad y almacenamiento durable se configuran en producción. |
| Sesiones y permisos en servidor | Separar catálogo público de operaciones administrativas. No usar cuentas de demostración compartidas en un panel público. |
| Muestra autónoma y conectada separadas | Evaluación sin instalación en una demo estática y gestión persistente en la modalidad conectada. |
| Imágenes con procedencia y aviso de faltantes | No equiparar una imagen de referencia con una combinación de fábrica verificada. |

Para decisiones aprobadas y pendientes consultá [memoria del proyecto](memoria/README.md) y [registro](memoria/decisiones.md). Para ver las condiciones de imagen consultá la [auditoría fotográfica](configuradores/AUDITORIA-FOTOGRAFICA.md).

## Recorrido para evaluación técnica

1. Abrir la demo portable según el [README](../README.md#abrir-en-windows).
2. Buscar el A 200 Progressive 2023, cambiar pintura y revisar transición, precio y resumen. Comparar con [capturas de referencia](memoria/a200-referencia.md).
3. Recorrer el Porsche GT3 Touring; observar qué variantes tienen representación visual y cuáles solo información.
4. En Windows x64, abrir el panel local, crear una cuenta propia y editar una publicación de ejemplo; verificar el cambio en el catálogo. No usar datos de clientes.
5. Consultar el [contrato de API](../backend/API.md) y el [código del cálculo](../backend/src/configurator-model.ts).
6. Revisar [CI](https://github.com/A1rton/Cars-Motion/actions). Las comprobaciones de Backend y administración y Download ZIP terminaron correctamente en la referencia `a82b6af`: [backend](https://github.com/A1rton/Cars-Motion/actions/runs/49967217375) · [distribución](https://github.com/A1rton/Cars-Motion/actions/runs/49967217351). Para cualquier commit posterior, revisar sus propias ejecuciones; no extrapolar esos resultados.

### Reproducir pruebas

- [Guía del backend](../backend/README.md): configurar una MariaDB exclusiva para tests y ejecutar `npm test` y `npm run test:browser` desde backend.
- [Configuradores](configuradores/README.md): pruebas de catálogo y recorrido en Chromium.
- [README](../README.md#servidor-portable-y-pruebas): comprobación de distribución y reproducibilidad.
- Los tests inspeccionan enlaces de WhatsApp sin enviar consultas. No ejecutar tests contra una base de producción.

## Alcance

Prototipo de portafolio en evolución. La configuración universal sin cambios de código, la cobertura fotográfica completa y el despliegue comercial deben verificarse antes de considerarlos terminados. No se anuncia un concesionario real, venta online ni una integración oficial con los fabricantes.
