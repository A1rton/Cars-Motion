# Registro de decisiones

Esta síntesis registra el criterio disponible y la evidencia que otro integrante puede consultar. Los estados «aprobado» y «rechazado» se usan para instrucciones explícitas o resultados incorporados al repositorio. Las limitaciones y las tareas sin verificación se registran aparte.

| Estado | Decisión y motivo | Evidencia |
| --- | --- | --- |
| Aprobado | Separar frontend, backend y panel con ramas por tarea y revisar mediante PR. Guardar fuentes y los archivos que componen la distribución cuando correspondan. | [AGENTS.md](../../AGENTS.md) y [acuerdo inicial](https://github.com/A1rton/Cars-Motion/commit/33021ee) |
| Aprobado | Probar el ZIP de GitHub como usuario final. Incluir un acceso identificable al panel, creación inicial de cuenta desde el flujo del panel y base incluida en la demo x64. La web y el panel comparten inventario en modo conectado. | [PR #12](https://github.com/A1rton/Cars-Motion/pull/12) y [PR #15](https://github.com/A1rton/Cars-Motion/pull/15) |
| Aprobado | Mostrar fotos de cualquier orientación completas en catálogo. Permitir publicaciones sin foto, carga al seleccionar y alta de marca, modelo y versión desde Vehículos. | [PR #13](https://github.com/A1rton/Cars-Motion/pull/13), [PR #16](https://github.com/A1rton/Cars-Motion/pull/16) y [alta de vehículos](https://github.com/A1rton/Cars-Motion/commit/3b71ed6) |
| Aprobado | Dar a Autos su propia portada editorial «Más vendidos», con tipografía comercial, vehículo protagonista y acceso hacia ficha y configuración. El configurador debe poder abrirse también desde la ficha que se encuentra buscando el auto. | [PR #14](https://github.com/A1rton/Cars-Motion/pull/14) y [PR #19](https://github.com/A1rton/Cars-Motion/pull/19) |
| Rechazado | La transición de cabina que hacía zoom sobre la ventanilla y mostraba allí una miniatura del tablero. La corrección usa revelado de pantalla y respeta el encuadre al entrar y volver. | [PR #23](https://github.com/A1rton/Cars-Motion/pull/23) |
| Aprobado | Quitar zoom de Interior y Equipo, conservar selectores de equipamiento real y mostrar el habitáculo completo en dispositivos compactos. Repartir las etapas de forma equilibrada en el menú del A 200. | [PR #25](https://github.com/A1rton/Cars-Motion/pull/25) y [PR #29](https://github.com/A1rton/Cars-Motion/pull/29) |
| Aprobado | Simplificar el resumen, apilar importes y presentar el auto con entrada lateral y llegada cenital. Se descartaron las flechas decorativas, la versión redundante y el círculo creciente en el resumen. | [PR #27](https://github.com/A1rton/Cars-Motion/pull/27) y [PR #31](https://github.com/A1rton/Cars-Motion/pull/31) |
| Rechazado | El cuadrado verde al sumar un adicional. Se reemplazó con una cifra firmada que transiciona: verde al sumar, roja al restar. El total cuenta en el sentido correspondiente. | [PR #35](https://github.com/A1rton/Cars-Motion/pull/35) |
| Rechazado | Carrocerías dibujadas, llantas geométricas genéricas y materiales que fingían ser el habitáculo. También se descartó el Porsche brillante usado en una iteración. Se eligió la foto blanca de Inicio y se alinearon ficha, versión y opciones con el 911 GT3 Touring. | [PR #37](https://github.com/A1rton/Cars-Motion/pull/37), [detalle del Porsche](../configuradores/porsche-911.md) y [auditoría](../configuradores/AUDITORIA-FOTOGRAFICA.md) |
| Aprobado | El GT3 Touring agrega Exterior, Acabados y otros extras documentados. El equipo y los nombres de las etapas siguen un criterio común, con categorías extra donde la edición lo justifica. | [PR #37](https://github.com/A1rton/Cars-Motion/pull/37) |
| Verificado | Una copia local puede coincidir con `main` y seguir mostrando el Carrera si una instancia portable anterior reutiliza el mismo puerto. Reiniciar de forma ordenada y confirmar la publicación en la API permitió ver el GT3 Touring con el inventario conservado. | [Diagnóstico operativo](arquitectura-y-operacion.md#si-la-carpeta-dice-una-cosa-y-el-navegador-muestra-otra) y `scripts/portable/admin-demo.mjs` |
| Aprobado | El catálogo usa la toma de tres cuartos del GT3 Touring aportada para su tarjeta. El configurador abre con la misma portada publicada en Autos. La toma lateral calibrada pertenece al diseño anterior. La paleta se centra y usa flechas cuando hay más muestras, con desplazamiento horizontal táctil también para las marcas de Inicio. | `src/catalog.js`, `src/configurator.js` y `src/style.css` |

## Antecedente del 17 de diciembre de 2026

**Flujo anterior.** El [editor de fotografías y opciones](../GUIA-CONFIGURADOR.md) guarda la escena en la definición de cada unidad. La [migración](../../backend/migrations/004_demo_profiles.sql) evita restaurar o sobrescribir ejemplos modificados. El motor conserva las referencias aprobadas y ofrece correcciones sobre la foto cuando falla la detección local. La vista previa es privada y el servidor confirma los precios de las publicaciones. Ver [evidencia, comparación y límites](arquitectura-y-operacion.md#evidencia-de-la-revisión) y [seguimiento #40](https://github.com/A1rton/Cars-Motion/issues/40).

## Simplificación comercial del 21 de diciembre de 2026

**Obligatorio en [#47](https://github.com/A1rton/Cars-Motion/issues/47), implementación en revisión.** Este criterio reemplaza las decisiones anteriores sobre máscaras, capas, acercamientos, ruedas animadas, habitáculo y cenital. La foto de la ficha permanece visible. Solo se cambia con una fotografía real por pintura. Las llantas aparecen en las tarjetas y las demás categorías son de texto. Respetar el precio de la ficha y el cálculo validado por el servidor. Mantener opciones sin medios como pendientes y conservar su procedencia.

**Recomendado.** Probar cada alta desde una cuenta con los permisos del empleado y comprobar también el resultado como visitante. Ver [evidencia y límites](arquitectura-y-operacion.md#evidencia-de-la-revisión).

## Configuradores sin ejemplos

**Obligatorio.** Mantener las fichas y precios. Iniciar sin opciones de ejemplo y conservar las configuraciones del panel. Mostrar las categorías visibles aunque solo tengan una opción de serie. Mantener muestras de pintura compactas y reservar el reordenamiento para categorías. La foto se encuadra completa y solo cambia al elegir una pintura con imagen. Ver la [guía](../GUIA-CONFIGURADOR.md).

## Portada única y opciones a cargo de la concesionaria

- El catálogo, la ficha y la entrada al configurador utilizan la primera foto publicada, con la miniatura correspondiente en la tarjeta. Una foto alternativa se aplica al elegir la pintura. Sin opciones se muestran el auto y el total, sin etapas ficticias.
- El instalador conserva la lateral original del GT3 Touring como segunda foto solo al actualizar la portada de ejemplo intacta. La migración exige coincidencia de la publicación, los metadatos y los bytes de la foto. Se ejecuta una vez y respeta las elecciones posteriores.
- Se retiran solo personalizaciones publicadas de ejemplo reconocidas por código y huella exacta, con copia verificada en el archivo de configuraciones. El paso de actualización deja intactos los Mercedes, las ediciones y los borradores. No restaurar ejemplos al reiniciar ni usar la marca como criterio para vaciar fichas.
- Interior empieza con selección única. Pintura prescinde de descripción. La procedencia y la compatibilidad son desplegables. Las categorías conservan Subir y Bajar. Las llantas usan el recorte transparente incluso al desplazar o ampliar y solo aparecen en su tarjeta. Ver [guía y capturas](../GUIA-CONFIGURADOR.md).

## Más vendidos · 28 de diciembre de 2026

**Requisito aprobado.** Se reemplaza la selección automática de portadas por una selección editorial ordenada, con imágenes publicitarias propias. La marca, el modelo, la versión y los destinos corresponden a la publicación elegida. Descripción y especificaciones promocionales se editan manualmente en el anuncio y nunca se deducen de la foto. Mantener autoguardado por cuenta, revisión de conflictos y publicación explícita. [Flujo del empleado](producto-y-diseno.md) y [contrato](../../backend/API.md#más-vendidos).

**Composición actualizada.** Las fotos publicitarias del Porsche 911, Mercedes-Benz A 200 Progressive 2023 y Ford Mustang ocupan el fondo de Autos con identidad y acciones a la izquierda y datos técnicos a la derecha. El título de sección, las flechas y el contador dejan de mostrarse. La publicidad usa Switzer, entrada escalonada y desplazamiento automático con 2,50 segundos de lectura entre transiciones, pausa al interactuar y movimiento reducido. La vista previa comparte la distribución y el desplazamiento horizontal. El encuadre móvil reserva la parte superior para el auto.

**Actualización de la demo.** Se sustituyen únicamente los tres ejemplos intactos de la primera edición, verificando revisión, selección, archivos y ausencia de borradores. Se conservan las ediciones propias, incluso una selección vacía. El Lexus sigue disponible en el inventario. [Pruebas de servidor](../../backend/test/showcase.test.ts) y [recorrido de navegador](../../backend/test/showcase.browser.ts).

## Pendientes verificados

- Conseguir fotos autorizadas de cada color y llanta opcional por variante. Priorizar los casos de la [auditoría fotográfica](../configuradores/AUDITORIA-FOTOGRAFICA.md). Mantener el estado sin foto hasta contar con una toma compatible.
- Completar la evidencia de combinaciones del Porsche GT3 Touring 2022 para el mercado alemán. Una ficha de otro mercado puede respaldar la existencia del componente, con el alcance indicado en la [ficha del Porsche](../configuradores/porsche-911.md).
- Confirmar identidad y edición del Lexus antes de asignarle equipamiento o imágenes. [Ficha de investigación](../configuradores/lexus-ls300h.md).
- Cuando se prepare una publicación comercial, verificar precios, contacto y disponibilidad con la concesionaria y configurar la infraestructura persistente. Las muestras actuales corresponden a una demo.

- Propuesta de despliegue de evaluación (2026-12-17, [issue #43](https://github.com/A1rton/Cars-Motion/issues/43)): separar la demo conectada de la distribución Windows y de producción. Contenedor desechable, datos de referencia y panel con acceso privado de evaluador sin gestión de cuentas. La URL pública no se considera verificada hasta probar el servicio real después de la revisión. Ver [guía](../../deploy/README.md).

## Experiencia comercial y borradores privados

**En revisión · 2026-12-27.** La publicación confirmada invalida el editor anterior. Retirar una oferta conserva los cambios privados. Al cambiar de moneda se revisa cada adicional antes de cotizar. La instalación portable debe funcionar con los permisos originales de la cuenta de la demo. Ver [pruebas y capturas de la auditoría](auditoria-panel.md).

**Requisito aprobado, implementación en revisión.** El inventario administrativo se adapta a tarjetas con acceso directo a la edición en móvil. Los filtros se mantienen al regresar. La ficha, la galería y el configurador conservan borradores privados, con recuperación local, revisiones y publicación explícita. Los adicionales desconocidos se distinguen de los gratuitos. La selección de color amplía la muestra con una transición de 300 ms y el foco de teclado es independiente. Ver [arquitectura, pruebas y límites](experiencia-y-borradores.md).

**En revisión · 2026-12-31.** La [auditoría de experiencia](auditoria-ux.md) reúne las pruebas del catálogo, las fichas y el panel. El sitio ofrece Configurar cuando el cliente puede elegir. Los accesos sin contenido quedan fuera de la navegación. Los rótulos vacíos se omiten al presentar los datos. Se conservan la edición privada, las fotos y la identidad de las unidades. La solución de desplazamiento del [PR #55](https://github.com/A1rton/Cars-Motion/pull/55) se reutiliza sin sumar otro estilo.
