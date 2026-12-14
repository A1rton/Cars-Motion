# Recorrido del A 200 Progressive

La ficha de **Autos → Mercedes-Benz → A 200 Progressive → Configurar** y el acceso de **Más vendidos** abren el mismo estudio. La flecha junto al logo vuelve a la ficha. El logo vuelve a Inicio. La demostración está identificada como tal y el [inventario de componentes](CONFIGURADOR-FUENTES.md) explica las diferencias entre el mercado argentino de 2023 y otras versiones.

![Perfil del vehículo, controles y precio en una única escena](configurador/estudio.png)

## Recorrido y contraste con la referencia

Se analizaron los 824 fotogramas del video de 27,47 s a 30 fps, con muestreo de cambios y revisión visual de los momentos de transición. La comparación toma como área útil el estudio dentro de la pantalla del video.

| Referencia | Versión anterior | Implementación |
| --- | --- | --- |
| 0 a 4,3 s · perfil y pintura | El auto estaba limitado a una banda sobre el formulario. | El estudio ocupa el alto dinámico del navegador. La posición de la cámara depende del espacio libre entre la navegación y los controles. El perfil entra una vez. El cambio de pintura avanza desde el centro con una máscara de carrocería. |
| 4,3 a 9 s · llanta | Ampliación con escala fija. | La cámara sigue la rueda delantera. El radio en pantalla determina la escala. Se puede pasar al faro manteniendo el mismo perfil. El detalle de serie no agrega un cargo. |
| 9 a 11 s · ingreso | Cambio de escala y opacidad entre dos fotos. | Al entrar en Interior o Equipo y al volver, un círculo se expande desde el centro de la pantalla con la misma duración y curva que el cambio de pintura. Ambas vistas conservan su encuadre. |
| 11 a 17 s · habitáculo | Dos imágenes fijas sin zonas de detalle. | Se puede recorrer asiento, tejido y costura antes de pasar al tablero de referencia, volante, consola y moldura. En celular, las vistas generales de Asientos y Tablero muestran la foto completa entre la navegación y los controles. Los acercamientos se activan con los botones de detalle y el encuadre se adapta al girar el dispositivo. |
| 17 a 22,4 s · circulación | El video final estaba excluido. | Se pasa de equipamiento al resumen sin reproducir video ni agregar pasos. |
| Desde 22,4 s · vista cenital | Listado de texto y total. | Se conserva la pintura, con seis miniaturas editables y desglose de importes. Una modificación vuelve a validar el conjunto y deja intactas las elecciones compatibles. |

## Implementación y límites

- `configurator.js` mantiene las solicitudes, la revisión de inventario y el estado de selección. Los botones de acercamiento solo cambian la cámara. `configurator-components.js` prepara las miniaturas y las vistas de detalle. Los artículos configurables siguen usando el cálculo de `configurator-selection.js` y la validación de la API.
- `configurator-profile.js` contiene las coordenadas en el original de 1774 × 887, los centros de las ruedas y el radio de rodadura. El giro usa la distancia recorrida dividida por el radio proyectado. El mismo movimiento de llegada de Inicio se reutiliza sin cambiar el Porsche. La silueta recorta los residuos del fondo y la transferencia de luminancia conserva reflejos en las zonas pintadas.
- `configurator-scene.js` administra las capas y prepara la vista siguiente. `configurator-camera.js` aplica las trayectorias y limita las ampliaciones para cubrir el escenario. Se usaron las [líneas de tiempo de GSAP](https://gsap.com/docs/v3/GSAP/Timeline/) y [recortes de CSS y SVG](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path). Con movimiento reducido se muestran directamente las posiciones finales.
- Para otro vehículo, primero registrar la configuración y las imágenes autorizadas con `visuals`, `match`, `focus` y `rig`. Las capas genéricas admiten centros y radios propios. El revelado usa las dimensiones de la pantalla y es independiente del perfil del vehículo. Si falta una foto compatible, se identifica la ausencia.
- La cámara combina proyecciones de fotografías. El revelado circular enlaza el exterior, las butacas y el tablero. Los acercamientos dentro de una misma foto conservan el desplazamiento de cámara. La geometría oculta y las variaciones de paralaje no se pueden reconstruir con exactitud desde una sola foto. La vista del tablero de **2018** está identificada en Equipo y conserva los créditos. La vista cenital y los materiales son ilustrativos. Ver [tomas y licencias necesarias para una reproducción exacta](CONFIGURADOR-FUENTES.md#recursos-necesarios-para-una-reproducción-fotográfica-de-la-unidad).
- El único cambio comercial con alternativas verificadas es la pintura. La concesionaria gestiona el contacto y la API calcula la cotización. El enlace de WhatsApp solo se habilita si el servidor devuelve un número. Se agrega la URL de la ficha en sitios públicos HTTPS y se evita compartir el servidor local.

## Verificación

El recorrido se grabó en Edge con la versión conectada y se revisaron fotogramas de la llegada, el cambio de pintura, las transiciones de ida y vuelta del habitáculo, los acercamientos y el resumen. La revisión corrigió la miniatura del faro, el contraste del precio y la superposición del techo con las tarjetas en teléfonos pequeños.

- Con el servidor de desarrollo abierto, ejecutar `node scripts/test-configurator.mjs http://127.0.0.1:43275/` indicando el puerto correspondiente. Se puede definir `CM_BROWSER` con la ruta del navegador. El script usa Playwright de `backend`. Verifica movimiento reducido, teclado, acceso desde ficha y catálogo, cambio y retiro de adicionales, cobertura de pantalla, resumen, revelado circular en ambas direcciones, interrupciones por navegación rápida o cambio de orientación y el vehículo de ensayo.
- Se comprobaron 1440 × 900, 1366 × 768, 768 × 1024, 390 × 844, 320 × 568 y 844 × 390. En el paquete x64 se probaron ambos accesos con un perfil aislado de Windows y MariaDB. Se verificaron la cotización de USD 52.850, el destinatario de prueba y el texto del enlace sin enviar la consulta.
- Para reproducir la distribución, seguir [AGENTS.md](../AGENTS.md). Las capturas corresponden a una instalación de prueba con un número de ejemplo configurado en el panel.

[Resumen en escritorio](configurador/resumen.png) · [Resumen en celular](configurador/movil.png)
