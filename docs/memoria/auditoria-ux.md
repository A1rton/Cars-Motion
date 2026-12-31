# Cars Motion · Revisión de experiencia

**31 de diciembre de 2026 · En revisión.** Base visual del [PR #54](https://github.com/A1rton/Cars-Motion/pull/54), revisión `95311a6`. Se revisó el [PR #55](https://github.com/A1rton/Cars-Motion/pull/55) antes de intervenir en las etapas. Las pruebas emplearon la demo autónoma, una API con datos temporales y el paquete de Windows en perfiles aislados. Ninguna captura requiere datos de clientes.

El cambio principal es que una persona llega al catálogo en un toque y solo ve acciones que puede completar. La concesionaria conserva la edición, la vista previa y la publicación explícita.

## Comparación en celular

| Antes · 390 × 844 | Ahora · 390 × 844 |
| --- | --- |
| ![Autos antes](capturas/ux/antes-autos-390.png) | ![Autos ahora](capturas/ux/despues-autos-390.png) |
| ![Ficha antes](capturas/ux/antes-ficha-390.png) | ![Ficha ahora](capturas/ux/despues-ficha-390.png) |

En 390 × 844, el anuncio pasó de 407 a 343 px. El borde inferior del buscador pasó de 638 a 567 px y se ve el primer nombre. En 320 × 568 el anuncio ocupa 298 px y el buscador termina en 522 px. La frase comercial cede espacio en los anchos más chicos. Las capturas de comparación usan movimiento reducido. [Escritorio con movimiento](capturas/ux/showcase-autos-1440.png) · [Tablet](capturas/ux/showcase-a200-820.png) · [Celular pequeño](capturas/ux/showcase-mustang-320.png).

## Los 15 hallazgos

| N.º | Qué se corrigió | Cómo se comprobó |
| --- | --- | --- |
| 01 | Se aplicó el mismo CSS de etapas de `59b8c3b`. Se oculta la barra del navegador y se conserva el desplazamiento nativo. | La barra ocupó 0 px en siete tamaños. El gesto recorrió 95, 53 y 29 px a 320, 390 y 414. Tab y Enter llegaron a [Resumen](capturas/ux/recorrido-resumen-390.png). |
| 02 | Anuncio, tarjeta, ficha y ruta directa ahora respetan la misma disponibilidad. Solo se ofrece Configurar si existe una alternativa que el cliente puede elegir. El panel explica qué falta. | Cero etapas, solo serie, categoría oculta, precio faltante, extra opcional, alternativa gratuita y dos pinturas con y sin foto. [Panel](capturas/ux/sin-alternativas.png) · [Prueba con adicionales](capturas/ux/connected-911-summary-mobile.png). |
| 03 | Sin foto propia se muestra una ficha compacta. Una carga fallida intenta otra resolución del mismo archivo o el resto de la galería. | [A 200 de 2023 sin portada](capturas/ux/recorrido-sin-portada-390.png), [fallo simulado de imagen](capturas/ux/recorrido-foto-fallida-390.png) y Porsche con foto válida. |
| 04 | El buscador interpreta los códigos cortos con espacios y guiones sin unir partes de distintos campos. | En demo y API, RS3 y RS 3 devuelven [solo el Audi](capturas/ux/despues-rs3-390.png). A200 y A 200 encuentran dos unidades. También se comprobaron LS300h, BMW y una búsqueda sin resultados. |
| 05 | Se omiten marcadores como «no tiene» y el mercado genérico «Local» al presentar el vehículo. Se preservan los identificadores y valores guardados. | [GR 86 de ensayo](capturas/ux/recorrido-etapas-390.png) con espacios y mayúsculas, comparación con una versión válida. Se probó con datos de vista previa, sin intervenir en el Toyota del cliente. |
| 06 | Nosotros abre el contenido existente. Financiación queda oculta hasta tener una oferta. Contacto requiere WhatsApp, teléfono o correo válidos. | [Menú](capturas/ux/recorrido-menu-390.png), [destino y foco](capturas/ux/recorrido-nosotros-1280.png), Atrás y [reintento tras error 503](capturas/ux/recorrido-reintentar-contacto-1440.png). |
| 07 | Condición se ofrece cuando permite distinguir unidades. Kilometraje se habilita para usados. La API obtiene las condiciones de todo el inventario publicado. | Se contrastaron los 11 nuevos de la demo con datos de ensayo mixtos y paginados. [Filtros de la demo](capturas/ux/despues-filtros-390.png). Se preservaron los datos de referencia originales. |
| 08 | Las tarjetas muestran versión y año y los incluyen en el nombre del enlace accesible. | [Ambos A 200](capturas/ux/despues-mercedes-390.png) quedan diferenciados como 2021 y 2023. |
| 09 | Se compactó el anuncio y se mantuvieron el encuadre, Switzer y la separación de acciones y especificaciones. | Medición y fotos arriba. Al volver desde la ficha se comprobó la posición previa con tolerancia de 3 px. |
| 10 | Buscador y Filtros comparten fila. El contador omite el cero y excluye el texto libre. | [320 px](capturas/ux/showcase-mustang-320.png) y [390 px](capturas/ux/despues-autos-390.png), con y sin término. |
| 11 | La búsqueda tiene un borrado accesible independiente. Limpiar todo se reserva para selecciones con filtros. | Borrar el término conservó Audi. Limpiar todo recuperó los 11 vehículos. |
| 12 | El panel indica la cantidad en vivo y ofrece quitar filtros al llegar a cero. Cerrar conserva los cambios inmediatos. | [Cero resultados](capturas/ux/recorrido-sin-resultados-390.png), Escape, cambio de ancho, conservación de la búsqueda y regreso del foco. |
| 13 | El Porsche tiene un solo título comercial. La denominación larga pasa a las especificaciones y el año deja de repetirse. | [Comparación de ficha](capturas/ux/despues-ficha-390.png), ampliación de galería y regreso a la lista. |
| 14 | Se mantiene la espera de 2,50 s solicitada. La pausa junto al anuncio comparte el control de movimiento del pie. | [Pausa local](capturas/ux/recorrido-pausa-390.png) durante más de un intervalo, reanudación, dos vueltas completas, teclado, puntero y movimiento reducido. Los 6 a 8 segundos de lectura quedan como propuesta. |
| 15 | Ver autos lleva directamente al inventario. Se conserva la selección editorial al desplazarse. | De dos acciones a una desde el botón principal. [Antes](capturas/ux/antes-inicio-390.png) · [Ahora](capturas/ux/despues-inicio-390.png). |

## Revisión adicional

- El catálogo conectado prioriza las unidades con foto dentro de cada grupo de destacados en el orden predeterminado. El orden editado del carrusel y las prioridades guardadas se conservan.
- Una definición antigua que no se puede proyectar ya no bloquea el listado completo. La respuesta del inventario omite el documento interno del configurador. Los borradores y las cotizaciones de base se conservan.
- Se centralizaron los nombres públicos, la interpretación de códigos y la disponibilidad. El panel distingue la opción guardada de la disponibilidad para el cliente y avisa si falta la portada.
- Se alinearon las pruebas del ZIP y de la demo conectada con el nuevo contrato. La compilación del contenedor incluye el módulo compartido. Las pruebas esperan que la información del carrusel vuelva a estar interactiva antes de enviar la navegación inversa.

## Verificación y alcance

- **Interfaz.** Edge con Playwright. Recorridos a 320 × 568, 390 × 844, 430 × 932, 768 × 1024, 844 × 390, 1024 × 768, 1366 × 768, 1440 × 900 y 1920 × 1080. Zoom de 125, 150 y 200 %. El ensayo de etapas agregó 414 × 896. Se verificaron filtros, galerías, accesibilidad por teclado, navegación, errores de red y diseño adaptable.
- **Integración.** 23 pruebas de API con MariaDB. Siete recorridos de navegador para administración, configurador, alta desde cero, tamaños del panel, borradores simultáneos, auditoría del panel y anuncios. Se verificó que dos adicionales en un Porsche de prueba actualizaran la cotización de USD 188.550 a USD 188.800 y el enlace de consulta. No se enviaron mensajes.
- **Distribución.** Se compilaron sitio, panel, backend y modo demo. Dos compilaciones idénticas y 134 archivos de ejecución verificados. El ZIP x86 se abrió en Windows con Edge desde archivo y servidor local. Los dos accesos x64 usaron un perfil nuevo y puertos de ensayo para no interferir con una sesión abierta. Se comprobó el inventario compartido y la persistencia tras reiniciar.
- **Reproducción.** Desde la raíz, con Vite en el puerto 43261 y Playwright instalado en backend, ejecutar `node scripts/test-catalog-ux.mjs`, `node scripts/test-public-responsive.mjs` y las pruebas `test-configurator*.mjs`. Para la API y el panel usar el entorno de pruebas aislado descrito en el repositorio. Para la entrega usar `python scripts/build-download.py --check` y `python scripts/check-download.py --git`.
- **Límites.** Las resoluciones móviles y los gestos se simularon en navegador. Quedan por comprobar Safari en hardware móvil y Windows ARM físico. La ejecución del contenedor Linux y las comprobaciones de GitHub se validan por separado. Las imágenes de prueba del GR 86 y de los adicionales representan escenarios aislados. El A 200 de 2023 sigue sin foto comercial propia en la demo. La concesionaria decide qué foto, condiciones de financiación y opciones reales publicar.
