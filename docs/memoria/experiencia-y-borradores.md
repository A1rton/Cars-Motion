# Experiencia comercial y borradores privados

## Criterio

Esta revisión parte de main en 7a2ec3b (PR #50). Conserva los datos y la identidad del sitio. Los ejemplos utilizados por las pruebas son desechables y no se incorporan al catálogo comercial.

| Área | Cambio y motivo |
| --- | --- |
| Administración | Las tablas del inventario, actividad y usuarios adaptan su presentación al espacio disponible. La búsqueda lleva espera breve, cancela la solicitud anterior y conserva filtros, página y posición durante la sesión. |
| Navegación | El menú móvil tiene estados accesibles, foco contenido al abrir, Escape y devolución del foco. El acceso al contenido evita interferir con el hash del enrutador. |
| Ficha y galería | Se mantiene la portada completa. Las miniaturas se desplazan y se seleccionan con teclado. Las imágenes completas se solicitan al seleccionar o precargar las adyacentes. |
| Configurador | Se mantienen los nombres, descripciones, precios y datos con poco alto. El resumen crece y permite desplazamiento. Las muestras de color tienen área de interacción fija y escala animada de 300 ms. El contorno se reserva para el foco de teclado. Las cotizaciones fallidas permiten reintentar. |
| Inventario público | Consulta de 18 unidades por página, filtros y orden aplicados en servidor, opciones de filtro distintas devueltas con la consulta inicial, y una portada por tarjeta. Las fichas solicitan su galería completa al acceder. El catálogo local conserva sus datos existentes. |
| Precios | De serie y adicional explícito de 0 son estados válidos. Un importe pendiente es null y las alternativas disponibles requieren confirmar el precio antes de publicar. Las dependencias de opciones pendientes tampoco se ofrecen al visitante. |

## Persistencia

- La migración 006 agrega tablas para borradores y fotografías pendientes. Los datos existentes de vehículos y configuraciones mantienen sus tablas originales. El borrador pertenece a la cuenta y a la unidad. Las altas incompletas se recuperan desde Agregar vehículo.
- Los formularios guardan con una breve espera, al navegar y al recuperar la conexión. El navegador conserva el trabajo pendiente en almacenamiento local. IndexedDB conserva los archivos que todavía se deben subir. El estado de guardado distingue una operación pendiente de una escritura confirmada por el servidor.
- Publicar vehículo y Publicar cambios validan la ficha, la galería y sus revisiones dentro de una transacción. Crear ficha privada crea una unidad formal que se puede configurar y publicar después.
- El editor de opciones guarda los cambios privados. Vista previa valida y utiliza el borrador. Publicar configurador o Publicar cambios actualiza expresamente la definición pública. La retirada de publicaciones y las bajas de vehículos requieren confirmación.
- Los identificadores de operación evitan repetir altas o cargas en reintentos. Si cambia una revisión, el editor conserva la copia y avisa al usuario. Se puede descargar el contenido del borrador antes de revisar la versión actual. Los conflictos requieren reconciliación humana. No hay fusión automática campo por campo.
- El acceso a la API, las fotos pendientes y las mutaciones mantiene permisos, sesión, token CSRF y origen. Una foto privada solo se incorpora a la galería comercial al aplicar la ficha. Los medios de configurador conservan las restricciones del servidor.

## Pruebas

Los recorridos de API usan bases temporales separadas de cualquier instalación. Los recorridos de navegador verifican DOM, teclado, contenido y tamaños de componentes y generan capturas. Referencias:

- `backend/test/catalog.test.ts` con 1.002 unidades, filtrado y paginación.
- `backend/test/drafts.test.ts` con revisiones, escrituras repetidas, privacidad, consumo de borradores y reintento de cargas.
- `backend/test/drafts.browser.ts` con campos incompletos, navegación, recarga, desconexión, fotos, publicación y dos sesiones.
- `backend/test/admin-responsive.browser.ts`, `scripts/test-configurator-ux.mjs` y `scripts/test-public-responsive.mjs` con 320 × 568, 390 × 844, 430 × 932, 768 × 1024, 844 × 390, 1024 × 768, 1366 × 768, 1440 × 900, 1920 × 1080 y zoom del navegador al 125 %, 150 % y 200 %. El configurador de ensayo tiene 16 pinturas y 11 categorías, paquetes, importes grandes y falla de cotización controlada. Hay galerías de 1, 5, 15 y 30 fotos.
- El workflow de administración conserva los recorridos anteriores y ejecuta estas pruebas adicionales. Los workflows de Download ZIP y Demo conectada siguen verificando distribución e integración.

## Límites

La simulación del teclado virtual reduce el espacio disponible del navegador. Conviene verificar además en teléfonos físicos con teclado y lectores de pantalla. La recuperación local continúa disponible mientras el almacenamiento del navegador conserve los datos y hay que recuperar la conexión para sincronizar. La vista previa de opciones requiere datos comerciales suficientes para validar una cotización. Los conflictos de edición se resuelven con revisión y elección explícita, y el JSON exportado registra el formulario, no incluye los archivos binarios pendientes. El rendimiento del catálogo se ensayó con 1.002 unidades sintéticas. Un entorno comercial con tráfico concurrente y miles de fotografías merece mediciones adicionales.

## Capturas de ensayo

Los importes y los textos largos de estas capturas son deliberadamente extremos para comprobar la distribución del contenido. La captura de pintura conserva el foco por teclado.

- [Inventario en 320 px](capturas/experiencia/inventario-320x568.png) y [escritorio](capturas/experiencia/inventario-1366x768.png).
- [Filtros](capturas/experiencia/filtros-390x844.png) y [usuarios en orientación horizontal](capturas/experiencia/usuarios-844x390.png).
- [Portada de Autos](capturas/experiencia/1440x900-autos.png), [menú móvil](capturas/experiencia/390x844-menu.png) y [galería con 30 fotografías](capturas/experiencia/390x844-ficha.png).
- [Pintura](capturas/experiencia/configurador-1440x900-pintura.png), [opciones en horizontal](capturas/experiencia/configurador-844x390-opciones.png) y [resumen extenso](capturas/experiencia/configurador-390x844-resumen.png).
