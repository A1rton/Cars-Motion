# Configuradores de fábrica

Registro al 15 de diciembre de 2026. El sitio de demostración carga diez definiciones para publicaciones nuevas. Cada precio identifica su carácter estimado. En la demo conectada de Windows se instalan únicamente sobre publicaciones de ejemplo que conservan su identidad, edición, estado público y datos iniciales. Las instalaciones posteriores conservan las bajas y ediciones. El panel ofrece las mismas plantillas para unidades compatibles, con confirmación de mercado y carrocería.

| Referencia de Cars Motion | Edición | Mercado de la muestra | Registros de fábrica y accesorios |
| --- | --- | --- | ---: |
| [Mercedes-Benz A 200 Progressive](../CONFIGURADOR-FUENTES.md) | W177 actualizado 2023 | Argentina | 12 |
| [Porsche 911 Carrera](porsche-911.md) | 992.1 Coupé PDK 2022 | Alemania | 118 |
| [Audi RS 3 Sedán quattro](audi-rs3.md) | 8Y 2023 | Alemania | 94 |
| [BMW X2 sDrive20i M Sport](bmw-x2.md) | F39 2020 | Reino Unido | 45 |
| [BMW 118i M Sport](bmw-serie-1.md) | F40 2020 | Reino Unido | 41 |
| [Ford Mustang GT Performance](ford-mustang.md) | S650 2025 | Argentina | 20 |
| [Alfa Romeo Stelvio Veloce](alfa-stelvio.md) | 2.0 Turbo Q4 2021 | Grecia | 67 |
| [DS 4 Performance Line](ds-4.md) | 215 AT8 2023 | Argentina | 12 |
| [Jeep Compass Limited](jeep-compass.md) | T270 AT6 2024 | Argentina | 6 |
| [Mercedes-Benz A 200 Progressive](mercedes-a200.md) | W177 anterior al rediseño, ficha 08.2020, muestra 2021 | Argentina | 6 |
| [Lexus identificado como «LS 300h»](lexus-ls300h.md) | Identificación pendiente | Argentina, fuente consultada | Pendiente |

El mercado y el período de referencia están en cada ficha. Para Porsche, Audi, BMW y Alfa se siguió la documentación regional de la edición del catálogo cuando faltaba la guía argentina correspondiente. Los registros cuentan el modelo, el equipo de serie y las alternativas. El Jeep y el Mercedes de 2021 presentan el inventario incluido que se pudo acreditar.

## Vistas y recursos para publicación

El motor conserva el recorrido del A 200 en pantalla completa. Las otras nueve fichas usan ilustraciones técnicas propias de perfil y cenital, dimensiones documentadas y ruedas calibradas. Cambian la pintura, los diseños de rueda documentados, ciertas terminaciones exteriores y muestras de tapizados o molduras. Las vistas indican cuando muestran una ilustración o cuando falta el recurso exacto. Las ruedas de diseño pendiente se muestran esquemáticamente. Las fichas por vehículo detallan las imágenes de carrocería, faros, ruedas, asientos y tablero que faltan. Se necesitan tomas fieles con permiso de adaptación, uso comercial y distribución offline.

Para incorporar una unidad comercial se carga su definición desde el panel. Se comprueba modelo, versión, año y mercado antes de asignar fuentes y precios. Los medios de una combinación exacta tienen prioridad. El [contrato de la API](../../backend/API.md#configuración-individual-de-vehículos-nuevos) especifica cómo cargar las tomas, la vista cenital y los ejes de giro. Una unidad usada queda fuera del configurador.

## Verificación

Con Node 22 y las dependencias instaladas en raíz y en `backend/`, iniciá Vite con `npm run dev -- --port 43261`. Instalá Chromium con Playwright desde `backend/`. Desde la raíz se pueden repetir estas comprobaciones.

```sh
node scripts/test-catalog-filters.mjs
node scripts/test-configurator.mjs
node scripts/test-configurator-catalog.mjs
```

El segundo comando recorre el Mercedes de 2023, sus precios, ajustes para pantallas compactas, transiciones interrumpidas y encuadres de fotografías. El tercero visita las diez unidades en escritorio, notebook, tablet y celular, incluido el celular en horizontal. Durante la entrada mide el centro de cada llanta ilustrada respecto de su neumático. También comprueba el giro, las dependencias, los materiales, la selección de llantas y la vista cenital.

Con una MariaDB de pruebas y `TEST_DATABASE_URL` se ejecuta `npm test` en `backend/`. Las pruebas comprueban 421 registros disponibles, precios del servidor, compatibilidad, actualización de la demo y sus bajas. Para el recorrido del editor, compilá el frontend y el panel y ejecutá `npm run test:browser` en `backend/`. Se prueba el cambio de precio, el WhatsApp generado y la baja de un configurador con el resumen abierto. El navegador inspecciona el enlace sin enviar la consulta.

## Distribución Windows

La extracción del ZIP pasó en Windows x64 con los dos accesos, MariaDB y Chromium con las conexiones externas bloqueadas. En esta máquina el servidor x86 reproducido con Go 1.27.4 devolvió código cero antes de publicar la dirección local. La copia del sitio incorporada en el CMD está disponible en x86 cuando falta el ejecutable o este vuelve al lanzador. La validación del servidor x86 en otro equipo y de ARM64 nativo sigue pendiente.
