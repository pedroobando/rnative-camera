# camera-app

App móvil de cámara con Expo: capturar fotos, revisarlas, guardarlas en el almacenamiento privado de la app y consultarlas en una galería con visor a pantalla completa.

## Funcionalidades

- **Cámara**: vista previa con cambio de cámara (trasera/frontal) y linterna (solo trasera).
- **Calidad** de la foto: Alta, Normal o Baja.
- **Proporción** de la foto: recorte centrado a la proporción elegida (pantalla completa por defecto). La vista previa y el archivo guardado usan la misma proporción.
- **Revisión**: tras tomar la foto se puede confirmar (se guarda) o descartar (vuelve al visor).
- **Galería**: cuadrícula de las fotos guardadas, ordenadas de la más reciente a la más antigua.
- **Visor**: navegación entre fotos con swipe, compartir con la hoja nativa y borrado con confirmación.
- **Permisos**: solicitud de permiso de cámara y acceso a ajustes si fue denegado de forma permanente.

### Dónde se guardan las fotos

Las fotos se copian a `documentDirectory/photos/` (almacenamiento privado de la app), **no** a la galería del sistema. Solo la app puede verlas; se pierden al desinstalar la app.

## Stack

- Expo SDK 58 (`expo ~58.1.1`) con Expo Router 58 y `typedRoutes`
- React Native 0.88.1, React 19.3, React Compiler activado
- TypeScript 6 en modo `strict`
- Módulos de Expo: `expo-camera`, `expo-file-system`, `expo-image-manipulator`, `expo-sharing`, `expo-symbols`, `expo-splash-screen`
- Gestor de paquetes: **Bun** (lockfile `bun.lock`)

## Requisitos

- [Bun](https://bun.sh) (probado con 1.3.x)
- Un dispositivo o emulador Android/iOS. Expo Go no basta para cambios con módulos nativos: hace falta un *development build* (`bunx expo run:android` / `bunx expo run:ios` o `bunx eas-cli build --profile development`).

## Puesta en marcha

```bash
bun install
bun run start        # servidor de desarrollo de Expo
bun run android      # o: bun run ios / bun run web
```

## Scripts

| Comando           | Descripción                          |
| ----------------- | ------------------------------------ |
| `bun run start`   | Inicia el servidor de Expo           |
| `bun run android` | Inicia y abre en Android             |
| `bun run ios`     | Inicia y abre en iOS                 |
| `bun run web`     | Inicia la versión web                |
| `bun run lint`    | Ejecuta ESLint (`expo lint`)         |

Comprobación de tipos: `bunx tsc --noEmit`.
Diagnóstico de dependencias y configuración: `bunx expo-doctor`.

Antes de dar un cambio por terminado, deben pasar `bun run lint` y `bunx tsc --noEmit`.

## Estructura

```
src/
├── app/            Rutas de Expo Router (solo navegación y composición)
│   ├── _layout.tsx         Stack, ThemeProvider y GestureHandlerRootView
│   ├── (camera)/index.tsx  Pantalla principal de la cámara
│   └── gallery/index.tsx   Galería de fotos
├── presentation/   UI, hooks y estado de React
│   ├── camera/     Botones de la cámara, useCamera, useSavePhoto
│   ├── gallery/    PhotoGrid, PhotoViewer, useGallery
│   └── theme/      ThemedText, ThemedView, colores, espaciados, calidades
├── helper/         Adaptadores de infraestructura
│   ├── photo-crop.ts     Recorte a proporción (expo-image-manipulator)
│   ├── photo-storage.ts  Guardar, listar y borrar fotos (expo-file-system)
│   └── photo-sharing.ts  Compartir fotos (expo-sharing)
├── utils/          Funciones puras (tryCatch / tryCatchSync)
└── global.css      Variables de fuentes para web
```

`docs/` está pensado para la documentación de producto (ver [`AGENTS.md`](./AGENTS.md)). Actualmente está vacío.

## Estado actual y pendientes

- El sonido del obturador está desactivado; queda pendiente reimplementarlo (hay un `TODO` en `use-camera.ts`).
- El visor permite swipe, pero **no tiene zoom** (pellizco). Está en la idea de producto, no implementado.
- `expo-media-library` está instalado y configurado como plugin, pero **no se usa**: no hay guardado en la galería del sistema.
- La configuración web existe (`react-native-web`, `output: "server"`), pero el flujo principal está pensado para móvil y no está verificado en web.
- Los cambios de la plantilla original de Expo (componentes de ejemplo, `reset-project`) están eliminados en el árbol de trabajo pero aún sin confirmar en git.

## Licencia

Consulta el archivo [`LICENSE`](./LICENSE).
