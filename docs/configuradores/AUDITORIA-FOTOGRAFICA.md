# Auditoría fotográfica de los configuradores

Revisión del 16 de diciembre de 2026 sobre el inventario de demostración de `d120c35`. Se cotejaron las diez definiciones de [opciones](../../shared/configurators/) y la publicación del Lexus con sus mercados de referencia. Cada concesionaria debe identificar sus propias unidades. Los códigos entre comillas de código remiten a la opción de Cars Motion dentro de cada plantilla.

**Faltan juegos fotográficos completos con derechos acreditados.** Los recortes de tres cuartos aportados para el catálogo permiten estudiar la composición. Los archivos disponibles por sí solos no acreditan quién realizó cada toma, si intervino IA, la versión, el mercado, las piezas montadas ni el permiso de redistribución. Hace falta verificar los originales y su procedencia antes de utilizarlos como evidencia de una configuración.

## Qué se puede comprobar en el prototipo

La auditoría encontró un recorrido fotográfico previo para el A 200 de 2023 y nueve perfiles que dibujaban la carrocería, las ruedas y los tapizados. El segundo grupo carecía de fotografías en `visuals`. Las definiciones de fábrica, dependencias, precios y fuentes se mantienen. El configurador recurre ahora a las fotos de cada edición y a una ficha de la selección cuando faltan. [Créditos, fuentes y licencias de las adaptaciones](../../public/media/configurator/creditos.txt).

| Unidad | Vista disponible en la rama | Límites comprobados |
| --- | --- | --- |
| 911 Carrera | Foto lateral, simulación de pintura, acercamiento RS Spyder, rueda Carrera, óptica trasera e insignia 911 | Las dos tomas proceden de EE. UU. El perfil muestra RS Spyder incluso cuando se elige otra rueda. La ficha de cada pieza distingue las tomas disponibles. Queda pendiente documentar la unidad alemana y fotografiar la totalidad de las combinaciones. |
| Audi RS 3 | Tres cuartos delantero con máscara y dos ruedas calibradas. [Original de Alexander-93](https://commons.wikimedia.org/wiki/File:Audi_RS3_8Y_Sedan_1X7A7297.jpg) | Esslingen, abril de 2023. La fecha de captura y el equipo visible no acreditan año modelo ni el código de pedido. |
| BMW 118i | [Toma trasera de Calreyn88](https://commons.wikimedia.org/wiki/File:2020_BMW_118i_M_Sport.jpg) del F40 de 2020 con máscara | La foto, tomada en 2021, oculta los bujes. Se anima el acercamiento en su propio eje. Falta verificar la caja. |
| DS 4 | [Tres cuartos delantero](https://commons.wikimedia.org/wiki/Special:Redirect/page/143807263), [llanta y óptica traseras](https://commons.wikimedia.org/wiki/Special:Redirect/page/143807260) de Maxi-Napo-99, Argentina, 2023 | El cordón oculta el extremo inferior de los neumáticos. |
| BMW X2, Stelvio, Mustang, Compass y A 200 de 2021 | Fichas de opciones con cotización, sin carrocerías dibujadas | Falta material admisible para la versión indicada. |
| A 200 de 2023 y Lexus | Se conserva la experiencia anterior del Mercedes. El Lexus sigue en catálogo con configuración bloqueada. | Ver las salvedades de identificación y procedencia más abajo. |

Las fotos de referencia identifican la carrocería y sirven para comparar tonos aproximados. El resumen conserva el ángulo disponible si falta una toma cenital. Los acercamientos a ruedas y ópticas se habilitan por pieza. Las variantes sin foto conservan la selección y el precio. No se generaron interiores, ruedas ni vistas con IA.

Para incorporar un nuevo perfil, describir la toma en `shared/configurators` con su autor, licencia y opción visible. Incorporar la calibración de ese recorte en `src/configurator-profiles` con identidad exacta, coordenadas de bujes, radios, inclinación, exclusiones y respuesta de la pintura. Las dimensiones documentadas siguen disponibles en las fichas. Las coordenadas de una ilustración anterior no son una calibración válida para una foto. Probar con y sin movimiento, y comparar una cotización de fábrica antes y después de cambiar de vista.

## Evidencia visual

Las capturas de Edge muestran las diez configuraciones públicas de prueba en [escritorio a 1366 × 768](capturas/configuradores-escritorio.jpg) y [móvil a 390 × 844](capturas/configuradores-movil.jpg). Cada fila reúne el estado inicial, pintura, ruedas, iluminación, interior, equipo y resumen. Si la plantilla tiene un único acabado, la segunda captura conserva ese acabado. Las fotos incluidas en las capturas conservan [sus créditos y licencias](../../public/media/configurator/creditos.txt) y la [atribución de la cabina del A 200](../../licencias/A200-interior-CC-BY-SA-4.0.txt).

[Carrera en escritorio](capturas/911-escritorio.jpg) · [Carrera en móvil](capturas/911-movil.jpg). Recorte y pintura a partir de la toma de Kidfly182 bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Primera unidad a documentar

### Porsche 911 Carrera Coupé PDK · 992.1 · Alemania · 2022

Tomar como referencia el Carrera de 385 CV. El recorte del catálogo muestra pinzas rojas y pintura plateada. La selección inicial documentada lleva pinzas negras y pintura blanca. Las fotos del Carrera S, del Carrera T o del 992.2 no acreditan la carrocería y el equipo de este pedido. Consultar las páginas 48 a 53 del [catálogo alemán](https://files.porsche.com/filestore/download/germany/de/modelseries-911carrera992-downloads-catalogue/default/3448ffe0-cdea-11eb-80d7-005056bbdc38/911-Carrera-Brosch%C3%BCre.pdf) y la [matriz de fuentes por opción](porsche-911.md).

| Rueda | Identificadores que debe cubrir la sesión |
| --- | --- |
| Carrera de 19 y 20 pulgadas | `carrera-19-20` |
| Carrera S de 20 y 21 pulgadas, acabado original y Negro Jet | `carrera-s`, `carrera-s-jet` |
| Carrera Classic y RS Spyder Design | `carrera-classic`, `rs-spyder` |
| Carrera Exclusive Design y acabado Aurum | `carrera-exclusive`, `exclusive-aurum` |
| Turbo de 20 y 21 pulgadas | `turbo-20-21` |

Pedir tomas perpendiculares de ambos ejes de cada variante, con centro de buje y radio medidos por separado. Registrar los frenos detrás de las llantas. Documentar los faros LED, PDLS Plus y Matrix con sus acabados, ópticas traseras, techos, SportDesign, Aerokit, alerones, espejos, escapes, cuatro tipos de asiento, cuero y Sport-Tex, volante, tablero, molduras y Sport Chrono. Validar cada combinación con la guía de pedido por fecha de producción.

Se cotejaron los radios dobles de la llanta Carrera y las bifurcaciones de la RS Spyder con las [páginas 4 y 5 del certificado técnico 51/21 de Porsche](https://static.nhtsa.gov/odi/tsbs/2021/MC-10199859-0001.pdf#page=4). La [toma de Kidfly182](https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_May_2022.jpg) acredita un Carrera fotografiado en mayo de 2022. La [foto de Charles](<https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_(992,_2022)_(54871262887).jpg>) acredita el modelo y el año según su autor. Se usa para detalles de la rueda, luz trasera e inscripción. Ninguna identifica el pedido alemán. El [Porsche de Inicio](../../public/media/hero/credits.txt) es un GT3 Touring con retoque asistido.

## Otras publicaciones

Los pedidos de esta tabla se suman a las vistas comunes detalladas al final. Las referencias técnicas sirven para identificar la unidad y sus piezas. La autorización de imagen se verifica por archivo.

| Unidad y mercado | Material específico que falta comprobar o conseguir | Referencia |
| --- | --- | --- |
| Audi RS 3 Sedán quattro 8Y, Alemania 2023 | Confirmar código 8YSRWY y carrocería de cuatro puertas. Ruedas de 19″ `52u`, `52w` y `52v`, pinzas de acero y cerámicas, LED y Matrix, alerón de baúl, carbono, escape, asientos Q1D, napa, volantes y molduras. Las [tomas del 8Y Sedán](https://commons.wikimedia.org/wiki/Category:Audi_RS3_8Y_Sedan) no acreditan la secuencia de este pedido. | [Audi, páginas 7 y 14](https://www.audi.com/en/high-performance-redefined-audi-rs-3-sportback-and-rs-3-sedan-2021-14310/download#page=7) · [Opciones](audi-rs3.md) |
| BMW X2 sDrive20i M Sport F39, Reino Unido 2020 | El recorte tiene manijas enrasadas y carece del emblema lateral del pilar C documentado para el F39. Verificar generación antes de encuadrar. Ruedas `715m`, `715m-performance` y `716m`, neumáticos, Dakota, molduras y tablero con volante a la derecha. | [F39](https://www.press.bmwgroup.com/global/article/detail/T0275174EN/the-new-bmw-x2-exciting-looks-sparkling-dynamics) · [Llantas](https://www.press.bmwgroup.com/global/article/attachment/T0275174EN/442039#page=21) · [Opciones](bmw-x2.md) |
| BMW 118i M Sport F40, Reino Unido 2020 | Cinco puertas con Steptronic 2TF. Verificar ruedas `819m`, `552m` y `554m`, frenos M, combinaciones Dakota, molduras Boston y Berlin, volante a la derecha y consola automática. | [BMW UK](https://www.press.bmwgroup.com/united-kingdom/article/attachment/T0300979EN_GB/438856#page=1) · [Opciones](bmw-serie-1.md) |
| Alfa Romeo Stelvio Veloce 2.0 Turbo Q4, Grecia 2021 | Verificar versión naftera 630.DA8.2. Ruedas `rueda-3ef`, `rueda-3eh`, `rueda-3ej`, `rueda-3er` y `rueda-3et`. Frenos `pinza-negra`, `pinza-roja` y `pinza-amarilla`, Bi-Xenón 8LZ, Carbon Veloce, barras, techo, butacas deportivas y Luxury, aluminio, roble y nogal. | [Alfa Romeo Grecia, página 10](https://www.alfaromeo.gr/content/dam/alfa/gr/price-catalogue/2020/dogana%2029915_2020.12.29b.pdf#page=10) · [Opciones](alfa-stelvio.md) |
| DS 4 Performance Line 215 AT8, Argentina 2023 | Segunda generación, rueda `aleacion-18`, luces diurnas y traseras LED 3D, Alcantara y cuero, consola DS Smart Touch. El techo panorámico y los Matrix LED figuran en la columna Trocadero. Confirmar los tonos por acabado. | [DS Argentina](https://www.media.stellantis.com/uploads/ar/attachment/ft_ds4-62fe67d154450.pdf) · [Opciones](ds-4.md) |
| Jeep Compass Limited T270 AT6 4×2, Argentina 2024 | Segunda generación, rueda `aleacion-19` sin oscurecer, techo panorámico negro separado de la pintura, Bi-LED, cuero ecológico, Uconnect y tablero. Los emblemas oscuros corresponden al Serie S. | [Jeep Argentina](https://www.media.stellantis.com/uploads/ar/attachment/jeepcompassft-665493aa5f68c.pdf) · [Opciones](jeep-compass.md) |
| Ford Mustang GT Performance S650, Argentina 2025 | Verificar producción desde el 2 de mayo de 2025. Registrar `cromadas-19`, pinzas Brembo negras, faros, cuero, SYNC 4, cada juego de bandas y cada accesorio instalado. Separar los acabados del Dark Horse. | [Ford Argentina](https://www.ford.com.ar/content/dam/Ford/website-assets/latam/ar/nameplate/mustang/2025/pdf/far-ficha-tecnica-mustang.pdf) · [Accesorios](ford-mustang.md) |
| Mercedes-Benz A 200 Progressive W177, Argentina 2021 | Hatchback anterior al rediseño, 250 Nm. Confirmar la hoja de pedido 2021 porque la ficha disponible es de agosto de 2020. Rueda B `aleacion-17` de cinco radios dobles, LED High Performance, ARTICO y Fléron, volante y MBUX de esa edición. | [Ficha argentina](https://nd-mediagallery2-public-production.s3.amazonaws.com/15491c00232b8d30a39eb89322ebbfba/ft_clase_a.pdf) · [Opciones](mercedes-a200.md) |
| Mercedes-Benz A 200 Progressive W177, Argentina 2023 | Hatchback actualizado, 270 Nm. Rueda `aleacion-17` de cinco radios dobles, LED, ARTICO y Bertrix, volante y tablero actualizados. La rueda del catálogo tiene cinco radios simples. Las vistas ilustrativas requieren originales acreditados. | [Edición 04.23](https://cdn.motor1.com/pdf-files/a-200-progressive.pdf) · [Mercedes-Benz Argentina](https://www.mercedes-benz.com.ar/models/a-class-hatchback-fl-806-2/) · [Fuentes](../CONFIGURADOR-FUENTES.md) |
| Lexus rotulado «LS 300h», Argentina 2021 | Solicitar ficha de fábrica o identificación documental de la unidad. Toyota distingue ES 300h Luxury y LS 500h Executive. La placa del recorte es insuficiente para determinar modelo, acabado y generación. Mantener pendientes imágenes, rueda, opciones y motorización. | [Toyota Argentina, página 15](https://media.toyota.com.ar/7540371b-5187-40c9-8543-058bd137b2e3.pdf#page=15) · [Identificación](lexus-ls300h.md) |

## Procedencia y derechos

- Porsche limita el uso de su sala de prensa a información periodística y pide autorización previa para usos comerciales. Audi exige aprobación escrita para reproducir y distribuir los contenidos protegidos. BMW UK restringe la copia, adaptación y publicación comercial. [Porsche](https://newsroom.porsche.com/en/images-videos/porsche-newsroom-terms-and-conditions.html) · [Audi](https://www.audi.com/en/legal-information-17121) · [BMW UK](https://www.bmw.co.uk/en/footer/legal/legal-notice.html)
- Stellantis Media reserva las imágenes de Alfa Romeo, DS y Jeep a usos informativos y editoriales. En las condiciones de Ford Argentina y los recursos consultados de Mercedes-Benz falta acreditar la autorización para distribuir las adaptaciones con la aplicación. Lexus USA identifica sus materiales de prensa como editoriales. [Stellantis](https://www.media.stellantis.com/em-en/page/legal-notes) · [Ford](https://www.ford.com.ar/politicas/) · [Mercedes-Benz](https://www.mercedes-benz.com.ar/site/privacy-and-legal/) · [Lexus](https://pressroom.lexus.com/product-images-videos/)
- La foto del X2 de Charles, CC0, carece de confirmación del acabado M Sport británico. La del 118i de Calreyn88, CC BY-SA 4.0, identifica el acabado y deja pendiente confirmar la transmisión. [X2](<https://commons.wikimedia.org/wiki/File:BMW_X2_sDrive20i_(F39,_2020)_(54832863598).jpg>) · [118i](https://commons.wikimedia.org/wiki/File:2020_BMW_118i_M_Sport.jpg)
- El tablero de Alexander Migl, CC BY-SA 4.0, pertenece a un W177 de 2018. Sirve para estudiar el encuadre. Se requiere otra toma para acreditar el tablero argentino actualizado en 2023. Conservar la atribución y las condiciones de la adaptación existente. [Fotografía](https://commons.wikimedia.org/wiki/File:Mercedes-Benz_A_200_Monrepos_2018_IMG_0081.jpg) · [Créditos](../../licencias/A200-interior-CC-BY-SA-4.0.txt)

## Entrega solicitada por vehículo

1. Aportar originales fotográficos o renders fotorrealistas autorizados, sin generación por IA. Identificar fabricante, año modelo, versión, carrocería, mercado, piezas visibles y códigos de pedido. Adjuntar autor, fuente y licencia o permiso escrito para uso comercial, recorte, adaptación, publicación en GitHub y redistribución offline con sus créditos.
2. Registrar perfil perpendicular, frente, trasera y cenital completos. Fijar focal, distancia, iluminación, escala y fondo para las variantes de cada cámara. Mantener las sombras de contacto y señalar los centros de buje. Una vista oblicua debe conservar su perspectiva.
3. Entregar máscaras por vista y acabado que delimiten la chapa pintada y excluyan cristales, ópticas, parrillas, neumáticos y molduras. Separar techo y accesorios cuando cambien por opción. Conservar luces, textura, reflejos y sombras.
4. Entregar detalles de ambas ópticas, ruedas por eje y frenos, asiento completo, tablero, volante, consola y variantes de tapizado y paquetes. Registrar las opciones visibles de cada archivo para contrastarlas con la selección. Documentar con texto los cambios sin efecto visual.
