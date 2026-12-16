> Archivo histórico del Carrera anterior. La publicación de demostración actual corresponde al [GT3 Touring](porsche-911.md).

# Porsche 911 Carrera Coupé · 2022

**Estado al 15 de diciembre de 2026** · Plantilla de demostración para Alemania. Datos y reglas probados con el motor compartido. La homologación de combinaciones para venta y los recursos fotográficos completos siguen pendientes.

## Identidad y alcance

La referencia `porsche-911` corresponde al 992.1 con motor bóxer biturbo de 385 CV, propulsión trasera y PDK de ocho marchas. La ficha de Cars Motion no declara mercado. El [lanzamiento latinoamericano de la octava generación](https://newsroom.porsche.com/es/ppdb/2019/07/porsche-lanza-el-911-carrera-coup-y-el-911-carrera-cabriolet.html) acredita la mecánica y Sport Chrono. El [configurador de Argentina](https://configurator.porsche.com/es-AR/mode/model/9921B2) muestra el MY 2027 de [394 CV](https://www.porsche.com/latin-america-es/_argentina_/models/911/carrera-models/911-carrera/). Pendiente la guía de pedidos de Nordenwagen para el 992.1 de 2022.

La [plantilla](../../shared/configurators/porsche-911.json) usa el catálogo de especificación alemana de Porsche AG vigente desde junio de 2021 y ejemplos del mismo derivado de 2022 en la red Porsche alemana. El catálogo distingue explícitamente el equipamiento alemán en su introducción. Las fichas de reventa documentan cómo salieron equipados los autos. La fecha de primera matriculación y el año modelo pueden diferir. Estas referencias no se publican como usados configurables.

La base de USD 178.500 procede del catálogo de prueba. Los adicionales en USD son **estimaciones de demostración**. La cifra histórica en euros de un vehículo equipado no permite deducir el precio individual de sus opciones. Los colores en pantalla son aproximados.

## Cobertura

Hay 118 registros en 19 grupos, contando el modelo fijo, la dotación de serie, las combinaciones documentadas y los adicionales. Los identificadores de fuente de cada opción enlazan con el registro al pie.

| Área | Datos verificados | Principales referencias |
| --- | --- | --- |
| Base | 2.981 cm³, 450 Nm, 4.519 × 1.852 × 1.298 mm, batalla de 2.450 mm. PASM, PSM, modo Wet y discos de 330 mm con pinzas negras de cuatro pistones en ambos ejes. | der-911, pp. 18–28 y 56–57, serie, aschaffenburg |
| Pinturas | Blanco inicial, Amarillo Racing, Rojo Guardia y Negro sin recargo. Siete metalizadas, cinco especiales y tres muestras históricas identificadas por Porsche. | der-911, pp. 48–49, serie, pts |
| Llantas | Carrera de 19/20″ de cinco radios dobles, 235/40 ZR19 y 295/35 ZR20. Alternativas de 20/21″ Carrera S, S Negro Jet, Classic, RS Spyder, Exclusive Design, Exclusive Design Aurum y Turbo. | der-911, pp. 52–53, freiburg, serie, regensburg, tequipment, wuppertal |
| Ópticas | LED con cuatro puntos diurnos, PDLS Plus, variantes negras y Matrix. Luces traseras Exclusive Design y proyección en puertas. | der-911, pp. 30–31 y 42–43, serie, tequipment, regensburg, aschaffenburg |
| Exterior | Paquetes SportDesign y Aerokit en dos acabados, faldones, techo fijo o corredizo en dos variantes, cristales, espejos, insignia, rejilla y molduras. | aero, der-911, pp. 40–43, tequipment, serie, wuppertal, regensburg |
| Interior | Asientos deportivos y Plus, eléctricos de 14 vías y adaptativos Plus de 18. Cuero granulado negro inicial, cuero, bicolores, Club y Sport-Tex. Molduras, volantes, cinturones, iluminación, tapizado de parasoles y detalles de aluminio. | der-911, pp. 44–51, serie, wuppertal, munich, regensburg, freiburg |
| Mecánica y audio | Sistema de escape de serie o deportivo en dos acabados, dirección Plus, Smartlift, depósito de 90 l, Sport Chrono, PCM de 10,9″ y audio de 150, 570 u 855 W. | der-911, pp. 24–29 y 36–37, opciones, serie, regensburg, aschaffenburg |
| Asistencia | ParkAssist, cámara trasera o vista envolvente, crucero adaptativo, InnoDrive, asistentes de carril y visión nocturna. | der-911, pp. 32–35, opciones, serie, aschaffenburg |

## Reglas y pruebas

- Los grupos de elección única reemplazan el componente anterior. Aerokit incorpora la base SportDesign en un único importe, tal como describe Porsche. No se suma otra vez SportDesign.
- InnoDrive incluye el control de velocidad adaptativo. Si se agrega tras elegir el crucero, el adicional efectivo conjunto es USD 3.370. Al quitar InnoDrive vuelve el crucero individual por USD 1.850.
- La esfera roja del cronómetro requiere Sport Chrono. Los cinturones en Tiza y Rojo Guardia son acabados alternativos de la misma pieza.
- Las variantes con ventilación reproducen asientos y calefacción delanteros documentados en Múnich y Wuppertal. Se cotizan juntos para esas dos combinaciones. No se afirma que constituyan paquetes comerciales de Porsche ni que sean las únicas posibilidades de fábrica.
- Se validaron la plantilla con `parseConfigurator`, el acceso a los 118 registros, el total base, la igualdad entre `previewQuote` y `calculateQuote`, la protección contra dobles cobros y las restricciones anteriores. Se probó la recuperación de serie y la permanencia de una opción independiente. Estas pruebas de datos no acreditan disponibilidad de stock ni sustituyen la revisión visual.

## Recursos y límites

La [prueba fotográfica](AUDITORIA-FOTOGRAFICA.md) incorpora el perfil de un Carrera y tres detalles fotografiados. El repositorio ya contiene imágenes ilustrativas del Porsche en `public/media/hero/` y `public/media/catalog/studio/`. La ficha técnica no certifica que esas imágenes muestren cada selección. El material de prensa del fabricante queda fuera de la distribución. El aviso final del catálogo exige autorización escrita de Porsche AG. Antes de publicar fotografías o renders comerciales debe verificarse que los derechos cubran exhibición, edición y redistribución dentro del ZIP.

Pendientes para una correspondencia fotográfica completa del mismo 992.1 alemán:

1. Perfil ortogonal y vista cenital con máscaras de pintura y sombras. Centros de las ruedas y radios delantero y trasero calibrados para cada juego.
2. Toma perpendicular de las ocho variantes de rueda, detalles de las cinco ópticas, techos, alerones, insignias, espejos y escapes con los ángulos del perfil.
3. Tomas compatibles de los cuatro tipos de butaca y sus tapizados, molduras, cinturones, volante, tablero, equipo de sonido e iluminación. Registrar para cada toma la fuente, los derechos y las opciones visibles en `match`.

La matriz alemana integral de pedidos por fecha de producción sigue pendiente. Las restricciones aplicadas cubren el subconjunto documentado. Se necesitan pruebas específicas para PCCB, PDCC y otras personalizaciones de frenos en el Carrera base, neumáticos alternativos por código de rueda, otras pinturas a muestra, costuras a medida, cuero 930, Heritage, Remote ParkAssist y combinaciones de accesorios. Porsche distingue el [PASM Sport rebajado y la dirección trasera del Carrera T](https://newsroom.porsche.com/de/2022/produkte/porsche-neuer-911-carrera-t-touring-weltpremiere-30078.html). Esos componentes se excluyeron del Carrera básico.

## Fuentes consultadas el 15 de diciembre de 2026

- `der-911` · [Porsche AG · Der 911, catálogo WSLC2201000210 DE/WW, vigente desde junio de 2021](https://files.porsche.com/filestore/download/germany/de/modelseries-911carrera992-downloads-catalogue/default/3448ffe0-cdea-11eb-80d7-005056bbdc38/911-Carrera-Brosch%C3%BCre.pdf)
- `serie` · [Porsche Finder · Carrera 992 I, serie y opcionales, 5 Seen (01/2022)](https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-243D42)
- `wuppertal` · [Porsche Finder · Carrera 992 I, Wuppertal (06/2022)](https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-7063GD)
- `aschaffenburg` · [Porsche Finder · Carrera 992 I, Aschaffenburg (10/2022)](https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-7N44P4)
- `regensburg` · [Porsche Zentrum Regensburg · Carrera 2022, SportDesign, Sport-Tex y Race-Tex](https://regensburg.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-P0D5VE)
- `freiburg` · [Porsche Zentrum Freiburg · Carrera modelo 2022, llantas Carrera S y asientos Plus](https://offenburg.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-82D2DG)
- `munich` · [Porsche Zentrum Olympiapark · Carrera 2022, calefacción y ventilación delanteras](https://olympiapark.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-4GP95Q)
- `aero` · [Porsche Exclusive Manufaktur · SportDesign y Aerokit para el 992 Coupé](https://newsroom.porsche.com/de/2020/produkte/porsche-exclusive-manufaktur-911-aerodynamik-styling-sportdesign-pakete-19952.html)
- `pts` · [Porsche Exclusive Manufaktur · programa de pinturas históricas](https://newsroom.porsche.com/de/2021/produkte/porsche-modelle-comeback-historischer-farben-farbe-nach-wahl-optionen-26036.html)
- `opciones` · [Porsche AG · InnoDrive, Smartlift, iluminación y vidrios para el 992 europeo](https://newsroom.porsche.com/en/2020/products/porsche-911-carrera-s-4s-models-manual-transmission-20685.html)
- `tequipment` · [Porsche Tequipment · catálogo alemán de accesorios para el 911, pp. 46–47](https://files.porsche.com/filestore/download/germany/none/tequipment-katalog/default/bbb0d676-354e-11eb-80d0-005056bbdc38/Download-Zubeh%C3%B6rkatalog.pdf)

Las fichas de inventario pueden dejar de estar disponibles al venderse la unidad. El catálogo se consultó mediante el índice web. En la descarga directa posterior, el servidor devolvió acceso denegado. Se conserva su identificador editorial para localizar la edición en el archivo del fabricante.
