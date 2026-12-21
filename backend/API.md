# API de Cars Motion · Fase 1

La API y el panel se sirven desde el mismo origen. Los ejemplos siguientes usan registros de prueba. El inventario real se carga desde `/admin/`. Los identificadores son slugs permanentes y permiten conservar los favoritos y enlaces existentes `#autos/ficha/{id}`. El esquema relacional está en `migrations/001_foundation.sql`.

## Convenciones

JSON UTF-8. Las escrituras administrativas reciben `Content-Type: application/json`, la cookie de sesión, `Origin` igual a `APP_ORIGIN` y `X-CSRF-Token` con el valor de la cookie `cm_csrf`. La cookie `cm_session` es HttpOnly. El navegador envía ambas cookies automáticamente con `credentials: 'same-origin'`.

Un error devuelve `{"error":"Mensaje para la persona"}`. La validación agrega `details`, una lista de `{field,message}`. Los códigos son 400 para datos inválidos, 401 para sesión ausente o vencida, 403 para permisos u origen inválidos, 404 para registros inaccesibles, 409 para identificadores duplicados o ediciones concurrentes, 413 para archivos grandes y 429 para exceso de intentos de ingreso.

Los `PUT` reemplazan los campos editables del recurso y exigen su `revision` actual. Campos opcionales omitidos vuelven a su valor por defecto. Ante un 409, recargá el registro y reconciliá los cambios antes de reenviar. La interfaz mantiene los datos del formulario al fallar el guardado. Las cargas, eliminaciones y cambios de fotos también incrementan la revisión del vehículo o marca.

`null` representa un dato desconocido o sin publicar. Los precios administrativos se devuelven como cadenas decimales de MariaDB. La API pública los serializa como números. Las escrituras aceptan números con hasta dos decimales. Precio y moneda se completan juntos. Las comparaciones y el orden por precio requieren una moneda explícita.

## Acceso público

| Método y ruta | Respuesta |
| --- | --- |
| `GET /api/health` | `{ok:true}` cuando MariaDB responde |
| `GET /api/public/brands` | Marcas activas con `id`, `name`, `sort_order`, `logo` opcional |
| `GET /api/public/vehicles` | `{items,total,page,limit}` con publicaciones visibles |
| `GET /api/public/vehicles/:id` | Una publicación visible o 404 |
| `GET /api/public/contact` | Datos comerciales y sucursales activas |
| `GET /media/:id/full` | Fotografía WebP optimizada |
| `GET /media/:id/thumb` | Miniatura WebP |

Una publicación pública requiere `publication=published`, marca y modelo activos y, cuando corresponda, versión activa. Las fotografías de borradores o archivos requieren una sesión administrativa con permiso de inventario. Las respuestas y los archivos usan políticas de caché que permiten reflejar una despublicación inmediatamente.

Los filtros son `page` (desde 1), `limit` (1–100, por defecto 20), `search`, `brand`, `model`, `condition`, `availability`, `currency`, `priceMin`, `priceMax`, `yearMin`, `yearMax`, `mileageMin` y `mileageMax`. `sort` admite `recent`, `name`, `price_asc` y `price_desc`. El parámetro `publication` únicamente filtra la vista administrativa. Las marcas de la demostración conservan sus identificadores.

```js
const response = await fetch('/api/public/vehicles?condition=used&currency=USD&priceMax=30000');
if (!response.ok) throw new Error('No se pudo cargar el inventario');
const { items, total } = await response.json();
```

Ejemplo abreviado de una publicación de prueba.

```json
{
  "id": "unidad-ejemplo",
  "brand": "ford",
  "name": "Modelo de prueba",
  "modelId": "modelo-ejemplo",
  "versionId": null,
  "version": null,
  "condition": "used",
  "year": 2022,
  "mileage": 12000,
  "price": 22500,
  "currency": "USD",
  "availability": "out_of_stock",
  "availabilityLabel": "Fuera de stock",
  "immediate": false,
  "images": [],
  "actions": { "consult": null }
}
```

La respuesta real incluye las imágenes publicadas con `src`, `small`, `alt`, `width` y `height`. También incluye los campos comerciales y técnicos confirmados, con el formato consumido por las fichas actuales. `internal_code`, `observations`, revisiones, auditoría, credenciales y procedencia administrativa de fotos se mantienen dentro de los endpoints administrativos.

Para la integración del frontend, `brand` sigue siendo el identificador de marca y `name` el nombre de modelo. La ficha puede presentar `availabilityLabel` como texto de disponibilidad, conservar `availability` para las decisiones de interfaz y usar `actions.consult` como destino de consulta. Los grupos `performance`, `exterior`, `interior`, `safety`, `technology` y `dimensions` son listas de `{label,value}`. Las imágenes se resuelven contra el origen del backend.

```js
const catalog = items.map(item => ({ ...item, availability: item.availabilityLabel }));
const contactResponse = await fetch('/api/public/contact');
const contact = await contactResponse.json();
// Renderizá los textos con textContent y conservá item.id para favoritos y enlaces.
```

El despliegue público puede servir `/api` y `/media` mediante un reverse proxy hacia este backend y `/admin` desde el mismo servicio. El modo conectado consume la API. La muestra autónoma conserva los datos de `src/catalog-data.js`.

## Sesiones y empleados

| Método y ruta | Cuerpo o resultado |
| --- | --- |
| `POST /api/auth/login` | `{email,password}`, establece cookies |
| `GET /api/admin/session` | Cuenta actual, rol, permisos y `must_change_password` |
| `POST /api/admin/logout` | Revoca la sesión actual |
| `POST /api/admin/password` | `{current_password,password}`, revoca todas las sesiones de la cuenta |
| `GET /api/admin/users` | Cuentas administrativas, requiere `users:write` |
| `POST /api/admin/users` | `{name,email,password,role_id}`, requiere cambio de contraseña inicial |
| `PUT /api/admin/users/:id` | `{name,role_id,active,revision}`, revoca sesiones de la cuenta modificada |
| `GET /api/admin/roles` | Permisos asignados a cada rol |
| `PUT /api/admin/roles/:id` | `{permissions:[...]}` para `admin` o `seller`, revoca sesiones del rol |

El bootstrap inicial y la recuperación asistida se ejecutan mediante los comandos del servidor documentados en el README. El cambio de contraseña inicial habilita el resto del panel. Cada contraseña requiere 12–128 caracteres. Los hashes usan Argon2id, 64 MiB, tres iteraciones y un hilo. Las sesiones vencen a las ocho horas o tras treinta minutos de inactividad. El login permite cinco intentos fallidos por cuenta y treinta intentos por IP cada quince minutos, con contadores persistentes.

Los permisos disponibles son `inventory:read`, `inventory:write`, `catalog:write`, `contact:write`, `users:write` y `audit:read`. La asignación inicial figura en las migraciones. La gestión de empleados y permisos permanece en superadministradores. Una persona necesita otro superadministrador para modificar su propia cuenta. El servidor revalida los permisos en las operaciones protegidas.

## Inventario

| Método y ruta | Operación y permiso |
| --- | --- |
| `GET /api/admin/dashboard` | Contadores reales y actividad de inventario, `inventory:read` |
| `GET /api/admin/vehicles` | Inventario paginado, mismos filtros públicos más `publication`, `inventory:read` |
| `GET /api/admin/vehicles/:id` | Registro editable y fotos, `inventory:read` |
| `POST /api/admin/vehicles` | Alta como borrador, `inventory:write` |
| `PUT /api/admin/vehicles/:id` | Edición, publicación, despublicación y archivo, `inventory:write` |
| `POST /api/admin/vehicles/:id/duplicate` | `{revision}`, crea otro borrador con identificador y código propios |
| `GET /api/admin/audit?page=1` | 50 operaciones por página, `audit:read` |

El cuerpo de alta incluye `id`, `internal_code`, `model_id` y `condition`. El esquema completo y sus límites están en `src/validation.ts`. Los campos opcionales se agrupan a continuación.

| Grupo | Campos |
| --- | --- |
| Identificación | `version_id`, `year`, `category_id`, `color`, `branch_id` |
| Comercial | `price`, `currency`, `previous_price`, `offer`, `financing`, `immediate`, `warranty`, `description`, `featured` |
| Estado | `availability` con `available` o `out_of_stock`, `publication` con `draft`, `published` o `archived` |
| Unidad usada | `mileage`, `unit_state`, `maintenance`, `service_records`, `single_owner`, `observations` |
| Especificaciones | `specifications` con `engine`, `power`, `torque`, `fuel`, `transmission`, `drive`, `doors`, `seats`, `consumption`, `steering`, `tractionControl` y los seis grupos de fichas |

Una unidad nueva acepta kilometraje cero o desconocido. Publicar requiere referencias activas. Las imágenes son opcionales. Para publicar una unidad usada se requiere año y kilometraje. Las fotos que se adjunten deben corresponder a esa unidad. Al pasar a fuera de stock, el servidor desactiva entrega inmediata. Duplicar conserva los datos generales y crea un borrador que requiere cargar y verificar los datos de la nueva unidad.

```json
{
  "id": "unidad-ejemplo",
  "internal_code": "DEMO-001",
  "model_id": "modelo-ejemplo",
  "condition": "new",
  "publication": "draft",
  "availability": "available",
  "specifications": {}
}
```

## Marcas, modelos, versiones y sucursales

`/api/admin/brands`, `/api/admin/models`, `/api/admin/versions`, `/api/admin/categories` y `/api/admin/branches` aceptan `GET` y `POST`. `PUT /api/admin/{recurso}/:id` edita con `revision`. Los identificadores permanecen estables. La desactivación se realiza con `active=false`.

Marcas y categorías reciben `{id,name,active,sort_order}`. Los modelos agregan `brand_id` y las versiones agregan `model_id`. Las versiones deben pertenecer al modelo seleccionado para la unidad. Las sucursales reciben `{id,name,address,whatsapp,hours,active}`. Consultar requiere `inventory:read`, modificar taxonomía requiere `catalog:write` y modificar sucursales requiere `contact:write`.

## Fotografías

`POST /api/admin/vehicles/:id/photos?revision=1&alt=Descripción&real_unit=true` recibe `multipart/form-data` con un único campo `file`. El panel envía cada archivo de una selección múltiple en una petición y actualiza la revisión entre cargas. El máximo es de treinta fotos por unidad, diez MB por archivo y veinticuatro megapíxeles. Se decodifican JPEG, PNG y WebP estáticos, se elimina metadata y se generan WebP de hasta 2000×1600 y miniaturas de hasta 800×640.

`PUT /api/admin/vehicles/:id/photos` recibe `{revision,photos:[{id,alt,real_unit,cover}]}`. La lista debe contener exactamente las fotos actuales, en el orden deseado, con una portada. `DELETE /api/admin/photos/:id` recibe `{revision}`. Eliminar la portada elige otra de forma transaccional. Al eliminar la última foto, la publicación muestra «Sin imagen».

`POST /api/admin/brands/:id/photos?revision=1&alt=Logotipo` carga o reemplaza el logotipo mediante el mismo procesamiento. Requiere `catalog:write`. El borrado usa el endpoint de fotos y la revisión de la marca. Los nombres originales de archivos nunca se usan como rutas de almacenamiento.

## Contacto y WhatsApp

`GET /api/admin/contact` obtiene la configuración editable. `PUT /api/admin/contact` requiere `contact:write` y los campos `business_name`, `whatsapp`, `phone`, `email`, `address`, `hours`, `message_new`, `message_used` y `revision`. Los números usan formato internacional con `+` y 8–15 dígitos. Los campos opcionales admiten `null`.

Las plantillas aceptan `{marca}`, `{modelo}`, `{version}`, `{anio}`, `{kilometraje}`, `{precio}`, `{enlace}` e `{id}`. El servidor completa valores confirmados, codifica el mensaje y genera `https://wa.me/`. El número de una sucursal activa tiene prioridad sobre el principal. `actions.consult` es `null` cuando falta un número configurable. La apertura y envío se realizan por acción de la persona en WhatsApp. La Fase 1 proporciona el enlace de contacto. Las estadísticas de interacción pertenecen a una etapa posterior.

### Inventario conectado

`GET /api/public/vehicles?featured=true&limit=6` devuelve los destacados publicados de Inicio. Los elementos de la lista y la ficha incluyen `brandName`, precios con moneda, `offer`, `previousPrice`, disponibilidad comercial y campos de historial con valores nulos cuando corresponda. Los grupos técnicos y `configurations` se guardan en el objeto JSONB de especificaciones existente. Un nuevo admite hasta 40 combinaciones completas, distintas, de hasta 200 caracteres cada una. Un usado admite la lista vacía. El sitio agrega la combinación elegida al mensaje de WhatsApp antes de abrirlo.

## Configuración individual de vehículos nuevos

| Método y ruta | Resultado |
| --- | --- |
| `GET /api/admin/vehicles/:id/configurator` | Con `inventory:read`, devuelve `{revision,enabled,definition}`. Una unidad nueva sin definición devuelve revisión cero, deshabilitada y definición nula. |
| `PUT /api/admin/vehicles/:id/configurator` | Con `catalog:write`, cookies, Origin y CSRF, guarda los tres campos y devuelve la revisión siguiente. |
| `GET /api/public/vehicles/:id/configurator` | Devuelve `{revision,definition}` para una unidad nueva publicada cuyo modelo, versión y año coinciden con la definición habilitada. |
| `POST /api/public/vehicles/:id/configurator/quote` | Recibe `{revision,selected:["id-de-opcion", ...]}` y el Origin de la web. Devuelve precio base, adicionales, total, moneda, tipo de precio, selección efectiva y enlace de WhatsApp. |

Las publicaciones elegibles llevan `configuratorUrl` con el enlace `#autos/ficha/{id}/configurar`. Deshabilitar el configurador, despublicar la unidad o cambiar su identidad retira el acceso y la cotización. Cada consulta calcula los importes en centavos con la definición vigente en MariaDB. Una revisión vencida devuelve 409 y requiere recargar antes de cotizar. Una selección incompatible devuelve 400. La consulta carece de efectos sobre el inventario.

La definición identifica `model`, `version`, `year`, `market`, `basePrice`, `currency` y `estimated`. Un valor `estimated:true` identifica importes de demostración. Cada fuente registra `id,title,market,consulted` y puede agregar `url` HTTP(S) y cada opción cita al menos una fuente por ID. La correspondencia de la fuente con la generación, motorización, mercado y equipamiento debe revisarse al cargar el catálogo.

Cada etapa en `stages` agrupa opciones en modo `single` o `multiple`. En modo único debe haber exactamente una opción de serie. Las opciones de serie de un grupo múltiple participan siempre en la cotización. Cada opción tiene identificador único, nombre comercial, descripción, adicional y disponibilidad. `requires` exige que sus requisitos formen parte de la configuración efectiva. `excludes` prohíbe combinaciones. `includes` incorpora componentes transitivamente y cubre su importe aunque también se hayan elegido expresamente. Los importes de serie son cero.

La respuesta contiene `revision,basePrice,extras,total,currency,estimated,lines,whatsappUrl`. Cada línea identifica `stageId,optionId,label,price,included`. Las líneas incluidas y de serie llevan importe cero. El enlace lleva todas las líneas y el desglose de importes, con el número de la sucursal activa o el contacto global vigente. Cuando ambos faltan, el enlace vale `null`.

Los medios en `visuals.exterior,wheels,lighting,interior,equipment,overhead` son listas de imágenes locales. La vista `overhead` se reserva para el resumen. Cada entrada identifica `src,alt,sourceId,rights`. `match` referencia la combinación de opciones que ilustra y `focus` permite centrar el encuadre con coordenadas porcentuales y escala de 1 a 5. Se admiten recursos instalados bajo `media/` y fotos cargadas en la unidad en `/media/{uuid}/full` o `thumb`. El editor debe registrar el fundamento del uso comercial y asignar la vista a su configuración exacta. Un grupo vacío expresa que la vista está pendiente. El objeto opcional `rig` especifica ancho/alto del plano en píxeles, carrocería y dos ruedas del modelo con centro x/y y radio en el mismo plano. El esquema y las comprobaciones ejecutables se encuentran en `src/configurator-model.ts`.

La publicación de una unidad sigue las reglas del inventario, con fotografías opcionales. Para quitar una foto referenciada por el configurador, primero reemplazala en su editor. La consulta de WhatsApp incluye las opciones efectivas y los importes. En configuraciones extensas se resumen las líneas por su nombre comercial. Las fichas técnicas completas quedan en el configurador.

En el rig, `direction` acepta `left` o `right` e indica hacia dónde apunta el auto. El semieje horizontal opcional `radiusX` permite describir la perspectiva de una rueda. `radius` es el radio vertical que relaciona rodadura y distancia recorrida.

### Editor visual de la unidad

Las operaciones siguientes cuelgan de `/api/admin/vehicles/:id/configurator`. Los POST requieren sesión con permiso `catalog:write`, origen y CSRF. No cambian la revisión de la definición. El PUT sigue siendo la única forma de activarla o guardar una revisión.

| Operación | Entrada y resultado |
| --- | --- |
| GET | Incluye `templates` con identificadores y títulos de otras unidades compatibles cuando existen. La definición del editor incluye etapas desactivadas. |
| POST `/photos` | Un archivo multipart `file`, mismas restricciones y conversión que en la galería. Devuelve `{src,width,height}`. Se almacena fuera de la galería. |
| POST `/copy` | Recibe `{id}` de origen. Verifica modelo, versión, año y carrocería compatible, duplica las fotos privadas con identificadores propios y devuelve `{definition}`. El administrador debe confirmar el mercado. |
| POST `/preview` | Recibe `{definition}`, exige identidad y validación de publicación y devuelve la proyección visible en `{definition}` sin guardar. El panel la entrega en memoria al visor del mismo origen, sin enlace público a datos privados. |
| PUT | Con `enabled:false` admite borradores sin etapas y grupos sin opciones. Mantiene validación de estructura, identidad, referencias y medios. Con `enabled:true` valida además la selección inicial y la posibilidad de cotizarla. Guardar deshabilitado retira la versión anterior. |

La tabla `configurator_photos` vincula cada carga a su vehículo. El límite de almacenamiento es de 300 fotos de estudio por unidad. La recolección de cargas sin asociar o sustituidas tiene un período de gracia de 24 horas. Solo se sirve anónimamente una foto de estudio asociada a la proyección habilitada de una unidad pública y compatible. Una foto de galería sigue las reglas de la ficha. Las rutas son locales y el servidor comprueba existencia y titularidad antes de guardar.

#### Datos de escena

- `stage.enabled` es opcional. El valor falso quita la etapa y sus recursos específicos de la proyección y el cálculo públicos. `stage.representation` admite `auto` o `descriptive`. Cada opción admite además `visual` y los campos opcionales `material`, `color`, `size` e `image` con la misma estructura de recurso que las vistas. La representación descriptiva mantiene el cálculo y evita simular el componente.
- `visuals.profile` contiene `src,label,sourceId,rights,geometry`. El plano `geometry.width,height` tiene la proporción de la foto. `hubs` se deja vacío o contiene dos centros en píxeles, delantero primero, con `x,y,radius,face` y opcionalmente `ratio,tilt`. `radius` mide el neumático, `face` la región rotatoria. Se admite un radio de cara compartido en `wheelFace`. La superposición de otra llanta requiere ambos bujes y una imagen cuadrada de al menos 128 px por lado. El control humano confirma perspectiva y centro.
- `geometry.headlight` admite `x,y,span`. `direction` acepta `left` o `right`, `rotation` controla el giro y `duration` la llegada en segundos de 0,5 a 3. `focus` describe punto porcentual y escala. Las vistas `interior`, `equipment` y `overhead` pueden estar calibradas en el perfil. La última requiere dimensiones en `geometry.overhead` y admite una máscara ráster local.
- `outline` recorta la foto. `paintMask` incluye chapa y reemplaza las exclusiones e inclusiones originales. Vacía deja la fotografía sin recolorar. `staticMask` conserva partes fijas sobre las ruedas originales. `wheelFinishes` y `exteriorDetails` enlazan acabados a los identificadores de opción. El servidor limita longitud, rangos y órdenes geométricas absolutas M/L/H/V/Q/C/Z. El navegador construye las formas con atributos del DOM. No se reciben archivos SVG ni plantillas HTML.

Ejemplo del fragmento opcional para una foto lateral de demostración sin detección aprobada. El identificador de fuente debe existir en la definición.

```json
{
  "profile": {
    "label": "Lateral ilustrativo del A 200", "src": "media/configurator/a200-profile.webp",
    "sourceId": "clase-a-ar", "rights": "Demostración local",
    "geometry": {"width": 1774, "height": 887, "hubs": []},
    "direction": "left", "rotation": false, "duration": 1.35
  }
}
```

El [esquema visual](src/configurator-visuals.ts), las [pruebas del contrato](test/universal-configurator.test.ts) y el [recorrido de alta](test/universal.browser.ts) cubren los casos admitidos.
