# Memoria compartida de Cars Motion

Leé este índice al empezar. La documentación recoge decisiones recuperables de la colaboración y del historial del repositorio. La referencia inicial es [main en `d6146c9`](https://github.com/A1rton/Cars-Motion/commit/d6146c9). Para el estado de producción o de una copia local, verificá el código, la rama y el sitio que realmente está corriendo.

| Documento | Consultalo para |
| --- | --- |
| [Producto y diseño](producto-y-diseno.md) | Alcance, identidad visual, catálogo, administración y criterios editoriales |
| [Auditoría de experiencia](auditoria-ux.md) | Recorridos de catálogo, configuración, accesibilidad y comparativas en revisión |
| [Referencia del A 200](a200-referencia.md) | Animaciones, capturas comparables, diferencias por dispositivo y pruebas |
| [Arquitectura y operación](arquitectura-y-operacion.md) | Rutas, datos, distribución de Windows, diagnóstico y verificación |
| [Editor del configurador](../GUIA-CONFIGURADOR.md) | Portada, colores, recorte de llantas, opciones, borradores y publicación desde el panel |
| [Experiencia y borradores](experiencia-y-borradores.md) | Autoguardado privado, revisión de conflictos, rendimiento y pruebas responsive |
| [Registro de decisiones](decisiones.md) | Cambios aprobados, resultados rechazados y pendientes |
| [Auditoría del panel](auditoria-panel.md) | Correcciones en revisión, pruebas por hallazgo y capturas |
| [AGENTS.md](../../AGENTS.md) | Flujo de trabajo, colaboración y mantenimiento de esta memoria |

## Cómo leer las decisiones

- **Obligatorio** identifica un requisito explícito o un comportamiento comprobado que se debe preservar hasta que el equipo apruebe un cambio.
- **Recomendado** identifica una técnica o criterio útil que admite alternativas justificadas.
- **Pendiente** identifica un faltante, una duda o una tarea aún sin validar. La existencia de una propuesta, un archivo o un PR por sí sola no acredita una aprobación.

Cuando aparezca una diferencia entre la documentación histórica y el producto, verificá los archivos de la rama y el caso de uso antes de cambiar nada. Actualizá la descripción obsoleta o señalá la diferencia. Los enlaces al historial sirven para entender por qué se tomó cada decisión.

## Cómo registrar un cambio

En el PR de la tarea, añadí una entrada concisa en [Decisiones](decisiones.md) si cambió un criterio duradero o se verificó una corrección que conviene conservar. Incluí fecha, estado, decisión, motivo, alcance, evidencia pública del repositorio y límites relevantes. Los cambios propuestos conservan el estado pendiente hasta que exista aprobación explícita o revisión que los confirme. Si se reemplaza un criterio, enlazá la nueva decisión desde la anterior. Actualizá el documento temático en el mismo PR si cambia el comportamiento descrito.

Usá únicamente información necesaria para reproducir el trabajo. Dejá fuera conversaciones privadas, nombres de usuario del equipo, directorios personales, datos de clientes, tokens, contraseñas, configuración local y capturas con información sensible.
