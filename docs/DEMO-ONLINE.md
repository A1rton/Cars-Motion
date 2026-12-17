# Demo online y despliegue

Cars Motion tiene dos modalidades; no es necesario publicar un backend para permitir que alguien explore la interfaz.

## Demo estática del catálogo (GitHub Pages)

El código de `src/public-inventory.js` distingue explícitamente el modo `demo`, por eso **no** se debe subir el build convencional a un dominio público esperando que funcione sin API.

```sh
npm ci
npm run build -- --mode demo --outDir dist-demo
npm run preview -- --outDir dist-demo
```

El preview local permite revisar el catálogo, fichas y opciones de demostración. Se genera en `dist-demo` para no alterar `dist/`, el lanzador de Windows ni sus SHA-256. No confirma el funcionamiento del panel remoto.

### Publicación manual

El workflow [Demo web](../.github/workflows/demo-pages.yml) prepara un artefacto cuando se solicita en Actions. Por defecto **no publica**. Antes de activar el despliegue público:

1. Revisar la [auditoría de fotografías](configuradores/AUDITORIA-FOTOGRAFICA.md) y [licencias](../licencias/). Confirmar derechos de publicación de cada imagen, adaptación, marca y recurso; retirar/reemplazar los no autorizados. La existencia de una imagen en Git no acredita derechos.
2. Confirmar que no existan datos reales, contactos comerciales sin permiso, credenciales ni contenido privado. Mantener los importes como estimaciones de demostración.
3. Revisar el artefacto en escritorio y móvil. Probar filtros, fichas, pintura, llantas, resumen, navegación directa por hash y que no se solicite la API del modo conectado.
4. En Settings → Pages, elegir GitHub Actions como origen. En Actions → Demo web, seleccionar la rama `main`, activar la confirmación de derechos y publicación y ejecutar. La URL real aparece en los resultados del deploy y en Settings → Pages. Añadirla al README solo una vez verificada.
5. Verificar que abrir un enlace en una sesión sin acceso de GitHub no requiera iniciar sesión y que los recursos carguen desde el subdirectorio del repositorio.

La versión de portafolio solo sirve archivos estáticos; inventario administrable, login y cotizaciones confirmadas requieren el servidor Fastify. El frontend servido siempre es inspeccionable por el navegador.

Referencia: [GitHub Pages con GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Demo conectada, para una fase posterior

Para ofrecer una instancia persistente, usar un alojamiento que ejecute Node.js 22.12+ y MariaDB con almacenamiento persistente. Seguir la [guía de backend](../backend/README.md). Antes de exponerla:

- Configurar HTTPS y los orígenes públicos correctos; usar secretos como variables del entorno, no dentro del repositorio.
- Usar una base y directorio de fotos exclusivos de la demo, separados de producción y del entorno local.
- Preparar backups, restauración, límites de escritura y dependencias.
- No habilitar un registro público de administradores ni compartir una cuenta de escritura. Si se desea demostrar el panel, hacerlo en entorno aislado con acceso autorizado y recuperación de datos.
- Verificar el recorrido conectado y permisos en CI y en el alojamiento antes de compartir el enlace.
- Completar el control de derechos y fuentes indicado para la demo estática.

No se requiere publicar el backend para mostrar el configurador actual; una futura demo conectada permite demostrar la administración, el almacenamiento y la cotización de servidor.
