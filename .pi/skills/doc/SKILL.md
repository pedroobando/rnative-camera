---
name: doc
description: Lee la documentación del proyecto, que está en docs/ (idea del producto, especificaciones y notas). Úsala cuando el usuario pida contexto de producto, "la doc", "la idea", "spec", o antes de implementar features que dependan de decisiones ya documentadas.
---

# Documentación del proyecto

La documentación del proyecto vive en `docs/` en la raíz del repositorio (path absoluto: `/home/pedro/node/reactn/camera-app/docs/`).

## Cómo usarla

1. Lista el contenido de `docs/` con `ls docs/` para saber qué documentos existen ahora (la carpeta cambia con el tiempo).
2. Lee solo los documentos relevantes con la tool `read` antes de responder o implementar.
3. Cita siempre el archivo de origen (`docs/<archivo>.md`) cuando tomes una decisión de producto a partir de él.
4. Si un documento contradice `AGENTS.md` o el código actual, dilo explícitamente en lugar de elegir en silencio.

## Documento actual

- `docs/idea-camara-galeria.md` — idea del producto: app de cámara con captura, guardado en la galería general del teléfono, cuadrícula de assets y visor a pantalla completa con zoom y swipe.

## Reglas

- No inventes requisitos que no estén en `docs/`: si falta información, pregunta.
- El código y `AGENTS.md` mandan sobre la doc cuando hay discrepancia de estilo o de arquitectura; la doc manda sobre la intención de producto.
