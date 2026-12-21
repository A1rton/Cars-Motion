# Demo conectada para portafolio

Este contenedor sirve **el sitio original**, la API, el panel de administración y una MariaDB aislada. No sustituye el ZIP de Windows ni es una instalación comercial. Los precios, unidades y opciones son los ejemplos ya versionados; no se importan bases externas. El administrador puede probar publicaciones y el configurador.

## Publicación gratuita

Después de revisión e integración del PR, iniciá sesión en https://dashboard.render.com/ y creá un Blueprint conectado a este repositorio, rama main. El archivo render.yaml define un servicio Docker de plan gratuito; no contrates recursos pagos. Render genera dos secretos únicos, sin guardarlos en Git. El origen HTTPS se toma de RENDER_EXTERNAL_URL. No hace falta publicar la base de datos ni crear una cuenta en MySQL.

- Sitio: URL HTTPS que muestra el servicio al finalizar el despliegue.
- Panel: esa misma URL + /admin/.
- Propietario: owner@demo.example y valor de DEMO_OWNER_PASSWORD en Environment.
- Evaluador: evaluador@demo.example y valor de DEMO_ADMIN_PASSWORD. Rol admin (inventario, catálogo y configuradores; sin cuentas/roles ni configuración global de contacto).

Compartí únicamente la credencial del evaluador con personas de confianza, por un canal privado. No la publiques en GitHub, LinkedIn ni el README. No copies fotos personales ni números reales. El entorno es compartido entre los evaluadores autorizados, **no** es una sesión individual. Podés regenerar la credencial y reiniciar el servicio después de la evaluación.

## Límites y pruebas

El servicio gratuito puede suspenderse por inactividad y demorar en arrancar. Cada arranque crea un inventario y contraseñas de ejemplo desde cero; los cambios de la demo se pierden al reiniciar. Dos servicios gratuitos comparten la cuota del workspace. No uses esta infraestructura para una concesionaria real. En producción, separar base de datos, almacenamiento persistente, backups, monitoreo y capacidad.

El workflow Demo conectada comprueba compilación, catálogo, configuradores Mercedes/Porsche, autenticación, permisos y actualización a través de la API. La publicación real requiere verificar el enlace y navegador después de activar el alojamiento. La documentación de Render está en https://render.com/docs/free.

Para ejecutar el mismo contenedor localmente, usá HTTPS mediante tu proxy de desarrollo y definí DEMO_PUBLIC_ORIGIN con el origen HTTPS completo, además de las dos contraseñas exclusivas de prueba. No reutilices una contraseña real. El contenedor no debe exponerse directamente por HTTP a internet.
