# Mercedes-Benz A 200 Progressive 2023

El A 200 W177 actualizado de Argentina es la referencia de calidad y comportamiento del configurador. La [ficha de fuentes](../CONFIGURADOR-FUENTES.md) distingue modelo, equipo y procedencia de las imágenes. El [recorrido técnico](../CONFIGURADOR-ESTUDIO.md) registra la evolución de la cámara y las transiciones. El A 200 anterior al rediseño tiene [su propia ficha](../configuradores/mercedes-a200.md).

## Criterio comercial vigente en esta rama

La [simplificación #47](https://github.com/A1rton/Cars-Motion/issues/47) sustituye los requisitos históricos de pintura simulada, bujes, vistas interiores y cenitales. Se mantienen la pantalla completa, la tipografía, la entrada lateral, las transiciones, el movimiento reducido y el contador del precio. En la [revisión de experiencia](auditoria-ux.md), el A 200 de 2023 sin alternativas abre su ficha. Si no tiene portada propia se indica «Sin imagen». Las siguientes capturas de resumen son históricas. Compará [escritorio](capturas/comercial-a200.png) y [celular](capturas/comercial-a200-movil.png). Para comprobar una selección con fotos y adicionales consultá la [guía del editor](../GUIA-CONFIGURADOR.md).

## Capturas históricas y criterios anteriores

Capturas del sitio autónomo compilado en `d6146c9`, en Edge, a escala 1 y con movimiento reducido para registrar el estado final. Escritorio a 1440 × 900 y celular a 390 × 844. En ambas resoluciones el perfil comienza en Blanco polar, y se selecciona Azul denim antes de entrar al habitáculo y al resumen. Son importes de demostración. Las capturas muestran posiciones y encuadres. Las transiciones se comprueban aparte con movimiento activado.

| Etapa | Escritorio | Celular |
| --- | --- | --- |
| Perfil | [1440 × 900](capturas/escritorio-perfil.jpg) | [390 × 844](capturas/movil-perfil.jpg) |
| Interior | [1440 × 900](capturas/escritorio-interior.jpg) | [390 × 844](capturas/movil-interior.jpg) |
| Equipo | [1440 × 900](capturas/escritorio-equipo.jpg) | [390 × 844](capturas/movil-equipo.jpg) |
| Resumen | [1440 × 900](capturas/escritorio-resumen.jpg) | [390 × 844](capturas/movil-resumen.jpg) |

![Perfil del A 200 en escritorio](capturas/escritorio-perfil.jpg)

![Resumen del A 200 en celular](capturas/movil-resumen.jpg)

## Obligatorio

| Momento | Qué conservar | Qué comparar al revisar |
| --- | --- | --- |
| Entrada | Estudio a pantalla completa, con auto protagonista y controles sobre la escena. Llegada animada con giro independiente de cada rueda alrededor del buje. | La rueda conserva su centro durante el desplazamiento. El auto cabe entre navegación y controles. |
| Pintura | Revelado circular limitado a la carrocería. Mantener sombras, reflejos, relieve, cristales, ópticas y neumáticos. | Revisar extremos claros y oscuros. Mantener intactas las superficies excluidas. |
| Llantas y Luces | Acercamiento calibrado al componente real. Opciones y fotos vinculadas a la edición correcta. | Buje y faro centrados. La imagen corresponde a la selección o se indica que falta. |
| Interior y Equipo | Cambio de escena con revelado circular en ambos sentidos, con ritmo de pintura. Celular y tablet en vertical muestran completa la foto. En tablet horizontal se admite encuadre de pantalla completa si preserva asientos, volante y consola según la escena. | Sin tablero insertado en la ventanilla ni saltos al volver. Mantener el aspecto de la imagen al rotar el dispositivo. |
| Opciones de habitáculo | Mostrar selectores si existen alternativas reales para ese modelo. Eliminar controles que solo hacen zoom. | Las secciones del A 200 que solo tienen equipo de serie se ven sin selectores. No duplicar una etapa fija de versión. |
| Resumen | Entrada lateral desde la derecha. Cuando exista cenital, el auto entra, desacelera y se detiene al centro con la pintura elegida. Precios en vertical. Mostrar solo el total cuando no hay adicionales. | Auto por encima de las tarjetas, textos breves, tarjetas editables cuando corresponda, sin flechas decorativas. Evitar el revelado circular y el video intermedio en esta etapa. |
| Precio | Subida gradual con importe firmado verde y bajada con importe firmado rojo. La cifra adicional entra y sale, y vuelve «Total estimado». En modo conectado esperar el total confirmado. | Sin caja verde ni roja. Probar quitar una opción y cambiar de opción rápidamente. Con movimiento reducido o mismo total, actualización directa. |

## Tiempos de referencia

En esta versión, pintura y cabina comparten 0,68 s y `power2.inOut`. El barrido lateral del resumen dura 1,04 s con `power3.inOut`. La llegada cenital calibrada dura 1,36 s con `power2.out`. El total animado tarda 0,8 s. Consultá `src/configurator-camera.js` y `src/configurator-price.js` para reproducir el ritmo y coordinar interrupciones.

Las atribuciones de las imágenes del A 200 están en [sus fuentes y licencias](../CONFIGURADOR-FUENTES.md). Las capturas reproducen el sitio con esas mismas vistas.

## Criterio para otros modelos

Reutilizá el motor y el lenguaje de animación. Prepará perfil, ejes, cámaras y máscaras específicos. Usá fotos o renders fotorrealistas autorizados de la generación y versión correctas. Los SVG sirven para máscaras o efectos sobre fotos. Las carrocerías esquemáticas, las llantas inventadas y los interiores prestados de otro modelo quedaron rechazados como sustitutos. Cuando falta una toma, usá información precisa y un aviso. Una imagen lateral no acredita una vista cenital, una combinación de fabricación ni la identidad de una unidad individual.

El A 200 ofrece calidad de interacción y encuadre. La documentación técnica identifica el tablero de referencia de 2018 y el cenital ilustrativo. Mantené esa distinción visible y aplicá el mismo criterio de transparencia al incorporar nuevas imágenes.

## Verificación recomendada

Repetí las capturas en los mismos tamaños para comparar. Añadí 320 × 568, 768 × 1024, 1024 × 768 y 844 × 390 para revisar recortes y jerarquía. Con movimiento activado, inspeccioná entrada, cambio de pintura, paso a Interior y vuelta, paso a Equipo y vuelta, transición lateral, aumentos y descuentos. Probá interrupciones, teclado y movimiento reducido. Ejecutá las pruebas descritas en [CONFIGURADOR-ESTUDIO.md](../CONFIGURADOR-ESTUDIO.md). Las imágenes fijas no sustituyen esa verificación.
