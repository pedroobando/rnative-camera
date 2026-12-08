# Idea del proyecto: cámara con galería privada

## Descripción

App móvil de cámara fotográfica con Expo / React Native. El usuario toma una foto, la revisa y decide si la guarda. Las fotos guardadas se consultan en una galería propia de la app, con visor a pantalla completa, compartir y borrado.

Las fotos viven en el almacenamiento privado de la app (`documentDirectory/photos/`), **no** en el carrete del teléfono. Solo la app las ve y se pierden al desinstalarla.

Prioridad: experiencia móvil (iOS y Android), con rendimiento y gestos fluidos.

## Flujo de uso

```
Cámara  ──(botón galería)──▶  Galería (cuadrícula)  ──(tocar foto)──▶  Visor (pantalla completa)
   ▲                                  │
   └──────────(botón volver)──────────┘

Cámara ──(disparo)──▶ Revisión ──(confirmar)──▶ Guardar ──▶ vuelta a la cámara
                         │
                         └──(descartar)──▶ vuelta al visor de la cámara
```

## Funcionalidades

### 1. Cámara (`(camera)/index.tsx`)

- Vista previa en vivo con `expo-camera`.
- **Proporción de la foto**: 1:1, 3:4 (por defecto), 9:16 o *Full* (pantalla completa). La vista previa y el archivo guardado usan la misma proporción; la foto se recorta centrada.
- **Cambio de cámara** trasera / frontal.
- **Linterna** (flash continuo), solo con la cámara trasera.
- **Obturador** con sonido propio (el de la cámara del sistema se desactiva). Se bloquea mientras se toma una foto para evitar capturas dobles.
- **Firma**: abajo a la derecha, en blanco y pequeña, `camera-app dd/mm/aaaa HH:mm` (fecha del disparo). Va grabada en el JPEG, así que aparece en la revisión, en la galería y al compartir.
- **Revisión** tras disparar: pellizco para ampliar, confirmar (guarda) o descartar (vuelve al visor).
- Acceso a la galería desde el botón inferior izquierdo.

### 2. Guardado

- Al confirmar, la foto (ya recortada) se copia a `documentDirectory/photos/photo-<timestamp>.jpg`.
- Si el guardado falla, se muestra un `Alert` y la revisión se mantiene para reintentar.
- No se escribe en la galería del sistema ni se piden permisos de lectura o escritura de fotos.

### 3. Galería (`gallery/index.tsx`)

- Cuadrícula de 3 columnas con `FlatList`, de la foto más reciente a la más antigua.
- La lista se recarga cada vez que la pantalla gana el foco, para mostrar las fotos recién tomadas.
- Si no hay fotos, mensaje "Todavía no hay fotos." y botón para volver.

### 4. Visor a pantalla completa

- Pulsar una miniatura abre el visor (modal).
- **Deslizamiento** horizontal para pasar a la foto anterior o siguiente, con contador "n / total".
- **Zoom** con pellizco hasta 4× y desplazamiento mientras la foto está ampliada. Con zoom activo se bloquea el swipe entre fotos. Al pasar de foto vuelve a 1×.
- **Compartir** con la hoja nativa (`expo-sharing`).
- **Borrar** con confirmación previa. Si se borra la última foto, el visor muestra la nueva última.
- Botón de volver para cerrar el visor.

### 5. Permisos

- Solo se pide permiso de **cámara** (y micrófono, configurado en `app.json` por el plugin de `expo-camera`).
- Si el permiso se denegó de forma permanente, el botón abre los ajustes de la app (`Linking.openSettings()`).

## Navegación

Expo Router con `Stack` sin cabecera:

- `src/app/(camera)/index.tsx`: cámara (pantalla inicial).
- `src/app/gallery/index.tsx`: galería. El visor es un `Modal` dentro de esta pantalla, no una ruta.

## Arquitectura

```
app  →  presentation  →  helper / utils
```

- `app/`: solo rutas y composición.
- `presentation/`: UI y hooks por feature (`camera`, `gallery`, `theme`), importados siempre desde su barril.
- `helper/`: adaptadores de infraestructura (`photo-storage.ts` con `expo-file-system`, `photo-crop.ts` con `expo-image-manipulator`, `photo-watermark.ts` con Skia, `photo-sharing.ts` con `expo-sharing`).
- `utils/`: funciones puras (`tryCatch` / `tryCatchSync`).

## Stack y paquetes

| Paquete | Uso |
| --- | --- |
| `expo-camera` | Vista previa y captura |
| `expo-file-system` | Guardar, listar y borrar fotos |
| `expo-image-manipulator` | Recorte a proporción |
| `expo-sharing` | Compartir fotos |
| `expo-audio` | Sonido del obturador |
| `expo-image` | Miniaturas (cuadrícula) y visor |
| `@shopify/react-native-skia` | Firma de texto sobre la foto |
| `react-native-gesture-handler` + `react-native-reanimated` | Pellizco, desplazamiento y swipe |
| `expo-symbols` | Iconos (`{ ios, android, web }`) |

Expo SDK 58, React Native 0.88, React 19 con React Compiler, TypeScript estricto. Gestor de paquetes: Bun.

## Configuración

- `app.json`: plugins de `expo-camera` (permisos y `barcodeScannerEnabled`), `expo-router`, `expo-splash-screen`, `expo-sharing` y `expo-audio`.
- Los módulos nativos requieren un **development build**; no funciona en Expo Go.

## Consideraciones

- **Privacidad**: al no usar el carrete, el usuario no puede ver sus fotos desde otras apps. Las fotos se pierden al desinstalar la app. Si esto cambia, hay que actualizar este documento y el README.
- **Rendimiento**: miniaturas con `FlatList` y visor con paginación horizontal.
- **Web**: la configuración existe (`react-native-web`, `output: "server"`), pero no está verificada ni es objetivo.

## Fuera de alcance (por ahora)

- Vídeo.
- Álbumes propios o acceso al carrete del sistema.
- Edición de fotos (filtros, recortes posteriores a la captura).
- Sincronización en la nube.
- Soporte de orientación horizontal (la app está bloqueada en vertical).

## Pendientes conocidos

- Verificar el flujo completo en un development build de iOS y Android.
- Confirmar en git los cambios de limpieza de la plantilla de Expo (según el README, aún sin commit).
