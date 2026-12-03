# Backend y administración de Cars Motion

La Fase 1 incorpora un servicio Node.js 22 con TypeScript, Fastify y PostgreSQL 16 o posterior. PostgreSQL mantiene relaciones, restricciones, transacciones, sesiones y auditoría. Las consultas parametrizadas usan `pg`. Zod valida entradas y Sharp decodifica y vuelve a codificar las fotografías. El panel independiente usa Vite y TypeScript con la tipografía y los colores del sitio.

El backend sirve el sitio conectado en `/`, el panel en `/admin/` y el inventario público en `/api/public/`. El ZIP portable conserva los ejemplos para uso offline. Al volver a abrir Inicio, Autos o una ficha, el sitio conectado consulta los datos publicados. Cada unidad usa el identificador permanente cargado en el panel.

El contrato público, los permisos, filtros, cuerpos de escritura y ejemplos de integración están en [API.md](API.md).

## Preparación

1. Instalá Node.js 22.12 o posterior y PostgreSQL 16 o posterior.
2. Creá una base vacía y un usuario exclusivo con permiso sobre ella. Usá una contraseña propia.
3. Desde `backend/`, ejecutá `npm ci`, copiá `.env.example` a `.env` y configurá `DATABASE_URL`.
4. Ejecutá `npm run db:migrate`. Las migraciones se aplican de manera transaccional, con bloqueo y verificación de checksum.
5. Ejecutá `npm run admin:create`. El asistente solicita nombre, correo y contraseña oculta con confirmación. Solo crea la primera cuenta en una base sin administradores.
6. Desde `admin/`, ejecutá `npm ci` y `npm run build`.
7. Desde la raíz, ejecutá `npm ci` y `npm run build` para generar `dist/`, o usá la distribución comprometida en Git. Definí `PUBLIC_SITE_URL` con el origen público que debe aparecer en las consultas.
8. Desde `backend/`, ejecutá `npm run build` y `npm start`. Abrí `http://localhost:3001/` para el sitio y `http://localhost:3001/admin/` para el panel.

Para desarrollar el backend ejecutá `npm run dev`. Para desarrollar el panel ejecutá `npm run dev` en `admin/` y configurá `APP_ORIGIN=http://localhost:5174` en el backend. Vite reenvía `/api` y `/media` al puerto 3001.

## Operación

### Dos computadoras de desarrollo

En Windows, desde la raíz del repositorio, con Node 22.12 o superior y npm en el PATH:

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
# Configurá DATABASE_URL en backend/.env antes de preparar.
.\backend\panel.ps1 Preparar
.\backend\panel.ps1 CrearCuenta
.\backend\panel.ps1 Iniciar
```

Preparar instala ambos proyectos desde sus lockfiles, compila y aplica las migraciones pendientes. CrearCuenta se usa una sola vez por base. Cada desarrollador elige su propia contraseña. El primer superadministrador da de alta al segundo desde Usuarios y permisos. Para arrancar otro día, iniciá PostgreSQL y ejecutá Iniciar. Abrí el origen exacto configurado en APP_ORIGIN seguido de /admin/. Comprobá la conexión en /api/health.

Para probar juntos, ejecuten una sola instancia del backend con su base y su carpeta persistente STORAGE_DIR en el equipo anfitrión. Ambos pueden usar el mismo panel y ver las mismas fotos. El anfitrión debe elegir el nombre privado accesible desde las dos computadoras, configurar un proxy HTTPS hacia 127.0.0.1:3001 y poner ese origen HTTPS en APP_ORIGIN. Restrinjan el acceso a la red privada o VPN. La segunda computadora abre esa misma dirección. PostgreSQL puede escuchar solo en loopback cuando reside en el anfitrión.

Si necesitan ejecutar dos backends a la vez, provisionen una base PostgreSQL de desarrollo compartida con usuarios autorizados para las migraciones y operaciones de la aplicación. Configuren DATABASE_URL en cada equipo mediante un canal privado, TLS con validación del certificado y acceso restringido a sus IP o VPN. Cada backend necesita su propio APP_ORIGIN y acceso al mismo volumen de imágenes con permisos de lectura y escritura. Una base remota por sí sola comparte los registros de las fotos. Los archivos se guardan en STORAGE_DIR. Elijan el anfitrión o proveedor, habiliten la conectividad privada y creen las cuentas personales en el entorno elegido.

Para verificar un cambio, configurá TEST_DATABASE_URL en la terminal apuntando a una base exclusiva de pruebas y ejecutá `.\backend\panel.ps1 Probar` después de Preparar. Los casos crean esquemas temporales y prueban sesiones, permisos, inventario, fotografías, contacto, persistencia y el recorrido del panel. En Linux, con las dependencias del sistema de Chromium instaladas, usá los comandos npm de la sección Verificación.

La Fase 1 incluye dashboard, cuentas y permisos, auditoría, inventario, precios, stock, marcas, modelos, versiones, fotografías y WhatsApp. Quedan pendientes la integración del catálogo público, el configurador, contenido comercial, estadísticas, recuperación por correo y despliegue de producción. Las capturas y el alcance de las pruebas están en [VERIFICATION.md](VERIFICATION.md).

La base comienza sin unidades comerciales. Incluye los identificadores de las marcas existentes y categorías básicas. Creá un modelo y, si corresponde, una versión. Agregá la unidad, guardá el borrador, cargá fotografías con su descripción y confirmá su procedencia. Publicá cuando la información esté verificada. Una unidad usada requiere año, kilometraje y fotografías confirmadas de esa unidad para publicarse.

El identificador público es permanente. Podés reutilizar un identificador de la demo al crear una publicación real que corresponda a él. Duplicar genera un borrador con un identificador y código propios, sin copiar fotografías de otra unidad.

Los administradores gestionan inventario, taxonomía y contacto. Los vendedores consultan inventario. Los superadministradores también gestionan empleados, permisos por rol y auditoría. Las cuentas creadas desde el panel cambian su contraseña inicial al entrar. Los permisos se comprueban en cada operación del servidor.

Las sesiones duran hasta ocho horas y expiran tras treinta minutos de inactividad. Cambiar la contraseña, desactivar un empleado o cambiar su rol revoca sus sesiones. En producción la cookie requiere HTTPS. Las escrituras exigen origen autorizado y token CSRF. Los intentos de login se limitan en PostgreSQL por cuenta y dirección, compartidos entre procesos y reinicios.

La recuperación asistida está disponible con `npm run admin:reset-password`, que solicita los datos de forma interactiva desde el servidor y revoca las sesiones. La recuperación por correo se incorporará al disponer de infraestructura de envío.

## Persistencia y archivos

`STORAGE_DIR` contiene fotografías WebP optimizadas y miniaturas, con nombres aleatorios. El servidor verifica la publicación o la sesión antes de servirlas. Montá un volumen persistente en producción o un filesystem compartido compatible con POSIX si usás varias instancias. La implementación de almacenamiento está concentrada en `src/storage.ts` para adaptar un servicio de objetos privado en producción.

Las eliminaciones se registran en una cola transaccional. `npm run storage:clean` reintenta la limpieza de archivos eliminados. Respaldá PostgreSQL y el directorio de imágenes juntos. Restaurá ambos antes de iniciar el servidor.

## Verificación

`npm run build` verifica TypeScript. `TEST_DATABASE_URL` debe apuntar a una base PostgreSQL exclusiva para pruebas y `npm test` ejecuta pruebas integradas en un esquema temporal aislado. La cuenta de pruebas necesita permiso para crear esquemas. Las pruebas comprueban migraciones, permisos, sesiones, inventario, archivos y persistencia con una nueva instancia del servidor.

Después de compilar el panel, ejecutá `npx playwright install chromium` y `npm run test:browser` desde `backend/`, con `TEST_DATABASE_URL` configurada. También podés usar Chrome instalado configurando `BROWSER_CHANNEL=chrome`. El recorrido de navegador crea una cuenta aleatoria y un esquema exclusivo, comprueba escritorio y móvil, guarda capturas en `.work/admin-captures` y elimina el esquema de prueba al terminar. Sus datos y fotografías de referencia pertenecen exclusivamente al entorno de pruebas.

El workflow **Backend y administración** compila ambos proyectos y ejecuta estas comprobaciones en PostgreSQL 17. **Download ZIP** verifica el frontend y la entrega portable por separado.

Desde la raíz, `node scripts/test-catalog-filters.mjs` y las comprobaciones de Download ZIP verifican la distribución pública. Los resultados concretos de esta entrega se registran en `VERIFICATION.md`.
