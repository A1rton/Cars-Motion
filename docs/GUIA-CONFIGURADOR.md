# Crear el configurador de un vehículo

Esta guía usa el panel conectado. En Windows x64 abrí **Abrir Panel de Administracion.cmd** desde la carpeta extraída. Ingresá con una cuenta habilitada para administrar el catálogo. Podés trabajar sin Internet si la aplicación y la base están instaladas en el equipo. El ejemplo autónomo muestra las unidades incluidas en la descarga.

## 1. Empezá por la ficha

En **Vehículos → Agregar vehículo** completá marca, modelo, versión, año, condición nueva y precio. Podés escribir una marca o un modelo nuevo. Si querés aprovechar una foto de la galería, cargala ahí. En **Configurador del vehículo** elegí **Guardar y crear configurador**. En una ficha existente usá **Configurar opciones de fábrica**.

Podés publicar primero la ficha y volver a configurar después. El configurador es opcional y está reservado para vehículos nuevos. Si hay una **Plantilla compatible**, confirmá año, generación, carrocería, versión y mercado antes de cargarla. Reemplaza lo que ves en el editor. Revisá las opciones, los permisos y los importes antes de guardar. Para empezar de cero, dejá la plantilla sin cargar.

## 2. Elegí fotografías que se puedan usar

| Toma | Cómo prepararla |
| --- | --- |
| Lateral | Auto completo, ruedas derechas, cámara nivelada a la altura de los bujes y perpendicular al costado. Alejate hasta que entre sin gran angular. Usá luz pareja, fondo liso contrastado, espacio alrededor y preferentemente 1600 a 2000 píxeles de ancho. |
| Cenital | Toma real desde arriba, sin cortar espejos ni paragolpes. Es opcional. Si querés cambiar su pintura, prepará también una imagen del mismo tamaño con la chapa en blanco y las demás superficies en negro. |
| Llantas | Para la entrada alcanza con la toma lateral. Para una opción visual adicional usá una vista frontal cuadrada, con el buje centrado y el borde de la llanta al ras. El mínimo técnico es 128 × 128 píxeles. Preferí una imagen nítida de mayor tamaño. |
| Ópticas y terminaciones | Fotografiá el detalle real de esa opción y edición. Si solo tenés la óptica original de perfil, podés marcar su ubicación en la vista lateral. |
| Asientos y tablero | Usá tomas amplias del mismo auto en cada combinación. Incluí los dos asientos completos o el volante y la consola. Evitá estirar la imagen para que entre. |

Cargá JPEG, PNG o WebP sin animación, hasta 10 MB y 24 megapíxeles. Se conservan proporciones y transparencia. En **Fuentes** registrá la procedencia. Para una toma propia podés dejar la dirección web vacía. Indicá el permiso de cada foto y comprobá si cubre uso comercial, adaptación y distribución. Las fotos cargadas dentro del estudio quedan fuera de la galería de la ficha. Si una imagen ya pertenece a una ficha publicada, sigue visible allí.

## 3. Prepará el lateral

Elegí **Cargar foto lateral** o **Reutilizar foto de la ficha**. Pulsá **Preparar vehículo**. El análisis se realiza en el equipo y sugiere ajustes según la foto. Leé el resultado y ampliá la imagen con la lupa.

![Panel con dos bujes sobre la fotografía de ensayo del A 200](memoria/capturas/universal-calibracion.png)

- **Ruedas.** El centro debe coincidir con el buje. Si no hay dos sugerencias fiables, marcá primero el centro delantero y luego el trasero. Arrastrá el punto central de cada rueda. El círculo exterior toca el suelo y el interior delimita la parte que gira. Usá el control lateral para la perspectiva y ajustá la inclinación. Elegí hacia dónde mira el auto y la duración de entrada.
- **Pinzas.** Marcá las partes visibles del freno que deben permanecer quietas. Si la pinza está oculta tras los radios, la foto no permite reconstruir la parte invisible. Si aparece un doble borde o el giro resulta artificial, desactivá **Girar las ruedas en la entrada**.
- **Recorte.** En fondos lisos se intenta separar el contorno. Si quedan restos, usá **Delimitar auto** y luego agregá o borrá zonas. Las transparencias de origen se conservan.
- **Pintura.** Revisá puertas, capó, techo y paragolpes. Con **Agregar**, **Borrar**, **Rodear zona** y **Excluir zona** corregí la selección. Dejá fuera vidrio, ópticas, parrilla, ruedas, patentes y fondo. Elegí el color original si se conoce. Probá un color muy oscuro y otro claro para ver errores en bordes y reflejos.
- **Óptica** y **Encuadre.** Marcá el faro y su ancho. Centrá el auto y verificá el aumento. En el resto de las fotos elegí el punto de interés y el aumento en la vista previa de cada recurso.
- **Exterior.** Después de crear una opción de esa categoría podés delimitar la superficie visible afectada y ajustar su luminosidad o pintura.

**Deshacer** recupera ajustes recientes antes de guardar. Reemplazar el lateral reinicia su calibración. Al volver a ejecutar el análisis, revisá todas las propuestas antes de guardar. El fondo complejo, los brillos intensos, una toma oblicua y los objetos delante del auto pueden confundir la detección.

## 4. Armá las etapas de compra

En **Etapas y opciones**, agregá una etapa, elegí su categoría y escribí el título que verá el cliente. Podés usar varias etapas de la misma familia, por ejemplo Asientos y Tapizados dentro de Interior. **Subir** y **Bajar** cambian el orden. Deshabilitá una etapa para conservarla fuera de la publicación. Al quitar una opción revisá también sus relaciones y las fotos que la representaban.

- En selección única, marcá una sola opción de serie a precio adicional cero. Las otras pueden ser gratuitas o pagas. En selección múltiple, lo marcado de serie queda incluido.
- Cargá cada opción con su nombre, descripción, importe, disponibilidad y fuente. Agregá una muestra para pintura, tamaño para llantas y material o combinación de colores para el interior.
- En **Compatibilidades y características**, **Requiere** obliga a elegir otro componente, **Incompatible con** impide una combinación e **Incluye** agrega ese componente sin cobrarlo dos veces.
- Usá **Foto exacta de la opción** para un acabado, una óptica o un interior verificado. En **Otras vistas** vinculá las fotos que representan combinaciones específicas. No uses el habitáculo de otro modelo.
- Para llantas, elegí **Superponer llanta calibrada** solo después de comprobar la alineación sobre las dos ruedas. Con **Solo descripción**, la fotografía identifica la opción en la tarjeta y se conserva la imagen de referencia del auto. El precio y las restricciones siguen activos.

## 5. Comprobá y publicá

**Guardar borrador** conserva el trabajo sin habilitar el botón público. **Vista previa** y **Probar animación** abren el mismo estudio que ve el cliente, con los datos del formulario. La prueba es privada y no envía consultas. Comprobá la entrada, el cambio de colores, los detalles, la ida y vuelta del habitáculo, los importes y el resumen. Si tu equipo tiene activado el movimiento reducido, las transiciones se muestran en su estado final.

Revisá precio base, moneda y adicionales. Los importes de la muestra son ilustrativos. Confirmá los valores de venta antes de quitar la marca de demostración. Elegí **Publicar configurador** y, si la ficha todavía es un borrador, volvé al vehículo y pulsá **Publicar vehículo**. Abrí **Ver página → Autos** y comprobá **Configurar** desde la tarjeta y la ficha.

Para retirar el configurador, desmarcá **Habilitar configurador público** y elegí **Guardar configuración**. La ficha puede seguir publicada. El editor mantiene una única definición por vehículo. Deshabilitar y guardar retira la versión visible mientras trabajás. Para ensayar cambios sin afectar una versión ya publicada, usá la vista previa antes de guardar.

Si falta una vista se muestra una referencia identificada o el detalle textual. Sin cenital se conserva el lateral cuando está disponible. Si el total no se confirma, actualizá la publicación y revisá las opciones. Si falta WhatsApp, verificá el número de la sucursal o el de **WhatsApp comercial**.

![Resumen móvil de una unidad de ensayo con llanta descriptiva e importes ilustrativos](memoria/capturas/universal-resumen.png)
