# Integración comercial de Cars Motion

## Auditoría inicial

Base de integración: main en 3e63ab5. Las ramas feature/admin-foundation, feature/admin-auth y feature/admin-inventory ya son ancestros de esa base. Los cambios de Autos de frontend/mas-vendidos están incorporados mediante PR. La propuesta de colaboración de equipo/flujo-pr se revisó por separado. El trabajo se realiza en otro worktree y conserva la copia local, su README adicional y su stash.

El sitio público usa Vite, JavaScript, GSAP, Flip y Swiper. Antes de esta integración sus tarjetas, carrusel y fichas provenían del módulo de ejemplos. Los filtros operaban correctamente sobre esa colección pero nunca consultaban la base de datos. El Inicio presenta fotografías editoriales propias. El panel Vite/TypeScript edita inventario mediante Fastify. MariaDB conserva las unidades, taxonomías, contacto, sesiones, bitácora y metadatos de fotos. El almacenamiento conserva los archivos y miniaturas. Las migraciones y el editor ya distinguen publicación y disponibilidad. El servidor aplica autenticación por sesión, permisos por rol, origen, CSRF, validación de datos y control de revisión en escrituras.

La API ya separaba los datos públicos de las filas administrativas. El panel solo conservaba el historial anterior al editar, sin ofrecer controles de carga. Las opciones compatibles de un vehículo nuevo carecían de representación. En la ficha faltaban las ofertas, la disponibilidad traducida y algunos datos técnicos. Los botones de consulta generales eran marcadores para una sección futura.

## Matriz del inventario

V = GET /api/public/vehicles y GET /api/public/vehicles/:id. B = GET /api/public/brands. C = GET /api/public/contact. A = /api/admin/* con sesión y permiso. La columna inicial registra lo observado antes del desarrollo.

| Campos del panel o servidor | Destino y uso | API | Estado inicial | Estado en esta rama |
|---|---|---|---|---|
| Identificador público, marca, modelo, versión y sus relaciones | Enlace permanente, tarjeta, ficha, búsqueda, filtros y mensaje | V, B | API existente, sitio estático | Conectado. Se conserva el ID por unidad. |
| Logo de marca, nombre, orden, activo | Selector y encabezado de ficha. Activo condiciona visibilidad | B, V | Selector con logos locales | Marcas activas de B y logo administrado con respaldo local de la misma marca. |
| Condición, año, km | Tarjeta, filtros, ficha y plantilla de consulta | V | Ejemplos estáticos | Conectado. La ficha distingue nuevo y usado. |
| Carrocería, color | Ficha, filtro de carrocería | V | Conexión pendiente | Conectado. Las carrocerías disponibles proceden de las unidades publicadas. |
| Precio y moneda | Tarjeta, ficha, rangos separados por moneda y plantilla | V | Sin precios del panel | Conectado. Los rangos exigen la moneda elegida. |
| Oferta, precio anterior | Filtro, indicador, comparación y descuento verificable | V | Solo API | Implementado. El descuento requiere precio anterior mayor al actual. |
| Disponibilidad y entrega inmediata | Ficha y resumen de stock. Fuera de stock sigue publicado | V | Etiqueta sin traducir en ficha | Implementado. La ficha usa la etiqueta comercial en español. |
| Financiación y garantía | Información comercial en ficha | V | Garantía solo en usados | Implementado en la ficha de ambas condiciones cuando hay dato. |
| Descripción pública | Texto comercial autorizado en ficha | V | Conexión pendiente | Conectado. Las notas internas quedan fuera de V. |
| Destacado | Selección en Inicio y portada de Autos | V | Selección estática | Inicio muestra hasta seis destacados. Autos usa los destacados publicados. |
| Estado de unidad, mantenimiento, services, único dueño | Historial de usados. Filtro de dueño cuando hay dato | V | Campos persistidos y fuera del editor | Implementado en el editor y en la ficha del usado. |
| Motor, potencia, torque, consumo, combustible, caja, tracción, puertas, plazas, dirección y control de tracción | Ficha y subconjunto técnico de filtros. Caja y puertas en tarjeta | V | Torque y consumo omitidos | Conectado. Torque y consumo conservan sus unidades declaradas. |
| Rendimiento, exterior, interior, seguridad, tecnología y dimensiones | Pares de característica y valor en ficha | V | Editor y API implementados | Conectado. Se omiten los grupos vacíos. |
| Combinaciones compatibles | Selección de un nuevo y texto de WhatsApp | V | Funcionalidad ausente | Implementado para nuevos en specifications.configurations. |
| Fotos, portada, orden, texto alternativo, dimensiones y miniaturas | Tarjeta, galería y destacados. La confirmación de unidad real controla publicación del usado | V, /media | Administración implementada | Conectado. Las URLs se sirven tras validar la publicación. |
| Sucursal activa, nombre, horario, dirección, teléfono de WhatsApp | Ubicación y destino de consulta | C, V | API existente | La consulta de unidad prioriza WhatsApp de la sucursal activa. |
| Nombre comercial, teléfono, email, dirección, horarios y WhatsApp principal | Contacto general y destino alternativo de unidad | C, V | API existente, enlaces pendientes | El sitio usa WhatsApp. Los demás datos públicos quedan disponibles en C. |
| Plantillas para nuevo y usado | Texto preparado con marca, modelo, versión, año, km, precio, identificador y enlace según plantilla | A, V | Construcción en servidor | Implementado. El comprador puede revisar la combinación seleccionada en el mensaje. |
| Borrador, publicado, archivado y activos de taxonomía | Regulan visibilidad. Los únicos estados de stock públicos son disponible y fuera de stock | A, V | Reglas de publicación existentes | Implementado. Una ficha despublicada responde 404. |
| Código interno, observaciones privadas, revisiones, fechas de gestión, rutas de almacenamiento, usuarios, roles, sesiones, auditoría y credenciales | Exclusivamente administrativos. Las operaciones de escritura validan los permisos en servidor | A | Separación existente | Interno. Los controles de escritura siguen en servidor. |

## Ejecución y actualización

Fastify sirve el sitio en `/`, el panel en `/admin/`, la API en `/api/` y las fotos autorizadas en `/media/`. Las instrucciones de entorno y persistencia están en [la guía del backend](../backend/README.md). Cada navegación a Autos o a una ficha consulta el servidor. El comprador que mantiene una ficha abierta puede actualizar sus datos al recargarla. Las fichas se enlazan mediante el ID público estable. El comprador elige una de las combinaciones completas ingresadas para ese nuevo y revisa su consulta en WhatsApp.

El editor utiliza la columna JSONB de especificaciones existente para las combinaciones. Los registros anteriores sin esa clave admiten una lista vacía. Garantía, mantenimiento y services admiten texto libre. Se muestran en la ficha para conservar su significado. Oferta y único dueño sí admiten filtros con valores comparables. Los campos desconocidos se omiten.

En la distribución estática local y el lanzador de Windows se usan los ejemplos portables. El HTML servido por Fastify activa expresamente la conexión incluso en localhost. En un dominio público se consulta la API del mismo origen. Una caída del servicio muestra un aviso y permite reintentar.

## Pruebas realizadas

Se repitieron las pruebas con MariaDB 10.4.32 de XAMPP en bases temporales. El recorrido usó dos sesiones independientes de navegador (administrador y visitante), el sitio y el panel compilados. Las capturas del recorrido se generan en `.work/admin-captures/`. El workflow de administración conserva las capturas como artefacto. Los importes, números de contacto, imágenes y registros utilizados en las pruebas pertenecen a la prueba.

| Comprobación | Evidencia |
|---|---|
| 1. Alta y publicación | Se creó desde el panel una unidad, se cargó una foto y se publicó. El comprador encontró la tarjeta y abrió su ficha. |
| 2–3. Precio y oferta | El cambio de USD 21.000 a USD 22.500 se leyó al recargar. Con precio anterior de USD 25.000 apareció un descuento del 10 %. |
| 4–5. Usado, historial y equipamiento | Alta con único dueño, año, kilómetros, mantenimiento, services y equipamiento. Se verificaron la ficha, el texto de service y los datos de la API. |
| 6. Filtros | Filtros de oferta y dueño en navegador, moneda y límites en pruebas de API y de reglas del catálogo. |
| 7. Stock | La unidad publicada pasó a fuera de stock y siguió accesible con esa etiqueta. |
| 8. Fotos | Carga y actualización del texto alternativo visibles en la ficha. La prueba de inventario también cambia portada, orden y eliminación de imágenes. |
| 9. Despublicación | Tras volver a borrador, la ficha devolvió 404 y el catálogo quedó vacío. Se probó un error de conexión y su recuperación sin mostrar ejemplos. |
| 10–11. Nuevo y consulta | Se guardaron dos combinaciones desde el editor, se seleccionó una en la ficha y se verificaron el teléfono y el mensaje del enlace. La prueba termina antes del envío en WhatsApp. |
| 12. Permisos | Pruebas de sesión, CSRF, restricciones de vendedor, revocación y acceso a fotos de unidades despublicadas. |
| 13–14. Identidad y adaptación | Se revisaron capturas reales de Inicio, catálogo, ficha y filtros móviles. El formulario administrativo se verificó a 1440, 1024, 768 y 390 px. En el catálogo conectado la foto destacada se encuadra completa. |
| 15. Persistencia | La prueba cerró la aplicación y volvió a abrirla con otra conexión a la misma base y almacenamiento. Releyó precio y foto, y verificó la sesión persistente. |

La compilación del sitio se reprodujo dos veces, se verificaron los 97 archivos del manifiesto y se probó el CMD desde un ZIP de Git con Node y npm fuera del PATH. La demo recorrió Inicio, filtros, fichas y animación del Porsche. La puesta en producción requiere el servidor, su base MariaDB, almacenamiento persistente de fotos y la configuración de contacto de la concesionaria.
