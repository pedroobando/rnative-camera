# Idea del proyecto: cámara fotográfica con galería

## Descripción

Aplicación de cámara fotográfica para Expo / React Native. Permite:

1. **Tomar fotos** con la cámara del dispositivo.
2. **Guardar las fotos en la galería** (carrete general del teléfono).
3. **Abrir la galería de la app** y ver todas las fotos del dispositivo en una cuadrícula.
4. **Ver una foto a pantalla completa** con zoom y deslizamiento entre fotos.

## Funcionalidades

### 1. Cámara

- Vista previa en vivo con `expo-camera` (ya instalado).
- Botón de disparo que captura una foto.
- Cambio entre cámara trasera y frontal (ya implementado).
- Tras capturar, la foto se guarda automáticamente en el carrete.
- Feedback visual al guardar (confirmación o error).

### 2. Guardado en la galería

- Se guarda en el **carrete general** del teléfono, no en un álbum propio.
- Usa `expo-media-library` (`saveToLibraryAsync` o `Asset.create`).
- Solicita permiso de escritura antes de guardar.

### 3. Galería

- Pantalla con cuadrícula (grid) de todas las fotos del dispositivo.
- Lectura de assets con `expo-media-library` (`Query` / `getAssets`), paginada para no cargar miles de imágenes de golpe.
- Mensaje claro si el usuario no concede permiso de lectura.
- Acceso desde la pantalla de cámara y botón para volver.

### 4. Visor a pantalla completa

- Al tocar una miniatura se abre la foto a pantalla completa.
- **Zoom** con pellizco (pinch) y doble toque, usando `react-native-gesture-handler` y `react-native-reanimated` (ya instalados).
- **Deslizamiento** horizontal para pasar a la foto anterior o siguiente.
- Botón o gesto para cerrar y volver a la cuadrícula.

## Navegación prevista

```
Cámara  ──(botón galería)──▶  Galería (cuadrícula)  ──(tocar foto)──▶  Visor (pantalla completa)
   ▲                                  │
   └──────────(botón volver)──────────┘
```

Rutas con Expo Router (`src/app/`):

- `(camera)/index.tsx` — cámara (ya existe).
- `gallery.tsx` — cuadrícula de la galería (por crear).
- Visor: pantalla o modal dentro de la galería (por decidir).

## Paquetes

| Paquete | Uso | Estado |
| --- | --- | --- |
| `expo-camera` | Vista previa y captura | Instalado |
| `expo-media-library` | Guardar en galería y leer fotos | Por instalar |
| `react-native-gesture-handler` | Gestos de zoom y deslizamiento | Instalado |
| `react-native-reanimated` | Animaciones del visor | Instalado |
| `expo-image` | Mostrar miniaturas y fotos | Instalado |

`expo-image-picker` y `expo-image-manipulator` no son necesarios para este flujo.

## Configuración necesaria

- **`app.json`**: añadir el plugin `expo-media-library` con los textos de permiso para iOS (`photosPermission` y `savePhotosPermission`) y Android.
- Los permisos de cámara ya están configurados.
- Como hay módulos nativos nuevos, la app necesita un **development build** (no funciona en Expo Go).

## Consideraciones

- **Android:** Google Play limita el acceso completo a fotos a apps que lo justifiquen. Una app de galería lo justifica, pero hay que documentarlo en la ficha de la tienda.
- **iOS:** si el usuario concede acceso parcial a sus fotos, la galería solo mostrará las fotos permitidas.
- **Rendimiento:** la cuadrícula debe usar `FlatList` con paginación y miniaturas ligeras.
- **Permisos:** siempre comprobar el estado antes de leer o guardar, y mostrar un mensaje si se deniega.

## Fuera de alcance (por ahora)

- Edición de fotos (recortes, filtros).
- Álbumes propios o creación de álbumes.
- Borrado o compartir fotos desde la app.
- Vídeo.

## Próximos pasos

1. Instalar `expo-media-library`.
2. Añadir el plugin en `app.json`.
3. Añadir el botón de disparo y guardar en el carrete.
4. Crear la pantalla de galería con cuadrícula.
5. Crear el visor con zoom y deslizamiento.
6. Enlazar cámara y galería.
7. Ejecutar lint y typecheck.
