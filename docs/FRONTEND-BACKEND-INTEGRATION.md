# Integración comercial de Cars Motion

## Auditoría inicial

Base de integración: main en 3e63ab5. Las ramas feature/admin-foundation, feature/admin-auth y feature/admin-inventory ya son ancestros de esa base. Los cambios de Autos de frontend/mas-vendidos están incorporados mediante PR. La propuesta de colaboración de equipo/flujo-pr se revisó por separado. El trabajo se realiza en otro worktree y conserva la copia local, su README adicional y su stash.

El sitio público usa Vite, JavaScript, GSAP, Flip y Swiper. Antes de esta integración sus tarjetas, carrusel y fichas provenían del módulo de ejemplos. Los filtros operaban correctamente sobre esa colección pero nunca consultaban PostgreSQL. El Inicio presenta fotografías editoriales propias. El panel Vite/TypeScript edita inventario mediante Fastify. PostgreSQL conserva las unidades, taxonomías, contacto, sesiones, bitácora y metadatos de fotos. El almacenamiento conserva los archivos y miniaturas. Las migraciones y el editor ya distinguen publicación y disponibilidad. El servidor aplica autenticación por sesión, permisos por rol, origen, CSRF, validación de datos y control de revisión en escrituras.

La API ya separaba los datos públicos de las filas administrativas. El panel solo conservaba el historial anterior al editar, sin ofrecer controles de carga. Las opciones compatibles de un vehículo nuevo carecían de representación. En la ficha faltaban las ofertas, la disponibilidad traducida y algunos datos técnicos. Los botones de consulta generales eran marcadores para una sección futura.

## Matriz del inventario

V = GET /api/public/vehicles y GET /api/public/vehicles/:id. B = GET /api/public/brands. C = GET /api/public/contact. A = /api/admin/* con sesión y permiso. La columna inicial registra lo observado antes del desarrollo.

| Campos del panel o servidor | Destino y uso | API | Estado inicial |
|---|---|---|---|
| Identificador público, marca, modelo, versión y sus relaciones | Enlace permanente, tarjeta, ficha, búsqueda, filtros y mensaje | V, B | API existente, sitio estático |
| Logo de marca, nombre, orden, activo | Selector y encabezado de ficha. Activo condiciona visibilidad | B, V | Selector con logos locales |
| Condición, año, km | Tarjeta, filtros, ficha y plantilla de consulta | V | Ejemplos estáticos |
| Carrocería, color | Ficha, filtro de carrocería | V | Conexión pendiente |
| Precio y moneda | Tarjeta, ficha, rangos separados por moneda y plantilla | V | Sin precios del panel |
| Oferta, precio anterior | Filtro, indicador, comparación y descuento verificable | V | Solo API |
| Disponibilidad y entrega inmediata | Ficha y resumen de stock. Fuera de stock sigue publicado | V | Etiqueta sin traducir en ficha |
| Financiación y garantía | Información comercial en ficha | V | Garantía solo en usados |
| Descripción pública | Texto comercial autorizado en ficha | V | Conexión pendiente |
| Destacado | Selección en Inicio y portada de Autos | V | Selección estática |
| Estado de unidad, mantenimiento, services, único dueño | Historial de usados. Filtro de dueño cuando hay dato | V | Campos persistidos y fuera del editor |
| Motor, potencia, torque, consumo, combustible, caja, tracción, puertas, plazas, dirección y control de tracción | Ficha y subconjunto técnico de filtros. Caja y puertas en tarjeta | V | Torque y consumo omitidos |
| Rendimiento, exterior, interior, seguridad, tecnología y dimensiones | Pares de característica y valor en ficha | V | Editor y API implementados |
| Combinaciones compatibles | Selección de un nuevo y texto de WhatsApp | V | Funcionalidad ausente |
| Fotos, portada, orden, texto alternativo, dimensiones y miniaturas | Tarjeta, galería y destacados. La confirmación de unidad real controla publicación del usado | V, /media | Administración implementada |
| Sucursal activa, nombre, horario, dirección, teléfono de WhatsApp | Ubicación y destino de consulta | C, V | API existente |
| Nombre comercial, teléfono, email, dirección, horarios y WhatsApp principal | Contacto general y destino alternativo de unidad | C, V | API existente, enlaces pendientes |
| Plantillas para nuevo y usado | Texto preparado con marca, modelo, versión, año, km, precio, identificador y enlace según plantilla | A, V | Construcción en servidor |
| Borrador, publicado, archivado y activos de taxonomía | Regulan visibilidad. Los únicos estados de stock públicos son disponible y fuera de stock | A, V | Reglas de publicación existentes |
| Código interno, observaciones privadas, revisiones, fechas de gestión, rutas de almacenamiento, usuarios, roles, sesiones, auditoría y credenciales | Exclusivamente administrativos. Las operaciones de escritura validan los permisos en servidor | A | Separación existente |
