# AGENTS.md

Guía para agentes de código que trabajan en este repositorio. Describe el estado real del proyecto: si algo de aquí no coincide con el código, el código manda y conviene corregir este archivo.

## Proyecto

App móvil de cámara en Expo/React Native: captura con recorte a proporción, revisión, guardado en el almacenamiento privado de la app, galería y visor con swipe, compartir y borrado. Prioriza patrones mobile-first, rendimiento y compatibilidad iOS/Android.

Stack (según `package.json`):

- Expo `~58.1.1`, Expo Router `~58.0.34` con `typedRoutes`
- React Native `0.88.1`, React `19.3.0`, React Compiler activado (`app.json → experiments.reactCompiler`)
- TypeScript `~6.0.3` en modo `strict`, alias `@/*` → `src/*` y `@/assets/*` → `assets/*`
- ESLint 9 con `eslint-config-expo`

## Gestor de paquetes: Bun

- Usa **bun** y **bunx**. `bun.lock` es el único lockfile: no crees ni modifiques `package-lock.json` ni `yarn.lock`.
- Instalar dependencias: `bun install`. Ejecutar scripts: `bun run <script>`.
- Añadir paquetes: **`bunx expo install <paquete>`**, nunca `bun add`, para obtener versiones compatibles con el SDK.
- Si `bun` no está en el PATH, carga el entorno: `export BUN_INSTALL="$HOME/.bun"; export PATH="$BUN_INSTALL/bin:$PATH"`.

## Comandos

```bash
bun run start            # expo start
bun run android | ios | web
bun run lint             # expo lint (ESLint)
bunx tsc --noEmit        # typecheck
bunx expo-doctor         # diagnóstico de dependencias y configuración
bunx expo install --fix  # corrige versiones incompatibles
bunx eas-cli <comando>   # EAS
```

Antes de dar una tarea por terminada: `bun run lint` y `bunx tsc --noEmit` deben pasar.

## Expo ha cambiado: no confíes en la memoria

Expo cambia APIs en cada SDK. Antes de escribir código que toque Expo, EAS o React Native:

1. Lee la versión de `expo` en `package.json` (hoy 58).
2. Consulta la documentación de esa versión: `https://docs.expo.dev/versions/v58.0.0/`.
3. Para el resto, usa `https://docs.expo.dev/llms.txt` y sigue el enlace concreto.
4. Si tienes Context7 disponible, úsalo también (ver siguiente sección).

## Context7

Para cualquier librería, SDK, API o CLI (Expo, React Native, expo-camera, EAS…) consulta Context7 en vez de responder de memoria.

- Herramientas: `context7_resolve-library-id(libraryName, query)` y `context7_query-docs(libraryId, query, language?, version?)`.
- Flujo: resuelve primero el id, elige el paquete oficial y la versión de `package.json`, y haz una consulta por concepto.
- Ids conocidos: `/expo/expo`, `/websites/expo_dev`, `/expo/skills`, `/expo/examples`.
- Si el servidor MCP no está conectado, usa la skill `context7-mcp` (`~/.agents/skills/context7-mcp/SKILL.md`).

## Arquitectura

Dependencias en una sola dirección:

```
app  →  presentation  →  helper / utils
```

- **`src/app/`**: solo rutas de Expo Router. `_layout.tsx` define el Stack, `ThemeProvider` y `GestureHandlerRootView`. Aquí va composición y navegación; no lógica de negocio ni llamadas a APIs nativas.
  - `(camera)/index.tsx`: pantalla principal de la cámara.
  - `gallery/index.tsx`: galería.
- **`src/presentation/`**: UI, hooks y estado de React. Cada feature (`camera`, `gallery`) y el `theme` tiene:
  - `index.ts` (o `index.tsx`): barril público. Desde `app/` y otras capas se importa **siempre del barril** (`@/presentation/camera`), nunca de rutas internas.
  - `components/`, `hooks/`, y `constants/` cuando haga falta.
  - `presentation/index.ts` reexporta el theme (`@/presentation`).
- **`src/helper/`**: adaptadores de infraestructura con dependencias nativas o efectos externos (`photo-storage.ts` → `expo-file-system`, `photo-crop.ts` → `expo-image-manipulator`, `photo-sharing.ts` → `expo-sharing`). Son los únicos sitios que deben importar esos módulos nativos.
- **`src/utils/`**: funciones puras sin estado ni efectos (`tryCatch`, `tryCatchSync`).
- **`src/global.css`**: variables de fuentes para web; se importa desde `presentation/theme/constants/theme.ts`.

Reglas de dependencias:

- `presentation` puede importar de `helper` y `utils`; `helper` no importa de `presentation`.
- Un archivo dentro de la misma feature puede importar un hermano por ruta relativa si el barril crearía un ciclo (p. ej. `photo-viewer.tsx` → `ReturnCancelButton` puede ir por `@/presentation/camera` mientras no haya ciclo).
- Nombres de feature en **singular**: `camera`, `gallery`, `theme`.
- No crees capas nuevas (`core/`, `domain/`, `data/`…) sin acordarlo antes: hoy no existen.

## Convenciones de código

- Formato según `.prettierrc`: comillas simples, `trailingComma: "all"`, indentación de 2, `printWidth: 100`.
- Imports ordenados por grupos (React/RN → Expo → terceros → `@/…` → relativos). El editor aplica `organizeImports` al guardar (`.vscode/settings.json`).
- Componentes y hooks en `kebab-case` de archivo; exports en `PascalCase` (componentes) y `camelCase` (hooks, helpers).
- Hooks de estado asíncrono: usa una `ref` síncrona además del estado para evitar dobles pulsaciones (patrón de `useCamera` y `useSavePhoto`).
- Errores: usa `tryCatch` / `tryCatchSync` de `@/utils/try-catch` y comprueba siempre con `error !== null` (nunca `if (error)`). Muestra errores al usuario con `Alert` y registra con `console.error`.
- Estilos: `StyleSheet.create` y tokens de `Spacing`, `Colors` y `useTheme()`. Usa `ThemedText` / `ThemedView` en lugar de `Text` / `View` cuando el color deba seguir el tema.
- Iconos: `SymbolView` de `expo-symbols` con `{ ios, android, web }`.
- Textos de la UI en español.
- Usa `useSafeAreaInsets()` para colocar controles sobre el notch o la barra de gestos.

## Cámara y permisos

- `expo-camera` está configurado como plugin en `app.json` (permisos de cámara y micrófono, `recordAudioAndroid`, `barcodeScannerEnabled`).
- Permisos: `useCameraPermissions()` distingue `null` (cargando), `!granted` (pedir permiso) y `granted` (visor). Si `canAskAgain === false`, abre ajustes con `Linking.openSettings()`.
- `expo-media-library` está en dependencias y plugin pero **no se usa**. No asumas que las fotos llegan a la galería del sistema: se guardan en `documentDirectory/photos/` (`helper/photo-storage.ts`). Si cambia ese comportamiento, actualiza README y este archivo.
- Los cambios de permisos o flags nativos van en `app.json` (y en plugins), nunca en código nativo.

## Documentación de producto

- La documentación de producto va en `docs/`. Antes de implementar una feature que dependa de decisiones ya documentadas, usa la skill `doc`.
- `docs/` está vacío ahora mismo, pero la skill `doc` menciona `docs/idea-camara-galeria.md`. Si ese archivo no existe, dilo al usuario en lugar de inventar requisitos.
- Si `docs/` contradice este archivo o el código, dilo explícitamente. Este archivo y el código mandan en arquitectura y estilo; `docs/` manda en intención de producto.

## Plataformas

- El objetivo principal es iOS y Android. La configuración web existe (`react-native-web`, `web.output: "server"`) pero no está verificada; no optimices para web sin pedirlo.
- Usa `Platform.select` o archivos `.web.ts(x)` solo cuando una diferencia lo exija (p. ej. `use-color-scheme.web.ts`).

## Build y EAS

- Compila y distribuye con EAS (`bunx eas-cli build`, `submit`, `update`). No hace falta Xcode ni Android Studio en local para generar builds.
- Docs: https://docs.expo.dev/eas/index.md

## Reglas

- No crees ni edites `ios/` ni `android/` a mano: son generados (Continuous Native Generation) y están en `.gitignore`. La configuración nativa va en `app.json` y plugins.
- Expo Go solo incluye módulos nativos empaquetados. Tras añadir una librería nativa, prueba con un development build.
- Antes de añadir una dependencia, comprueba si Expo ya la ofrece (`bunx expo install`) y prefiere los módulos oficiales de Expo a librerías de terceros.
- `expo-env.d.ts`, `.expo/` y `node_modules/` son generados: no los edites ni los versiones.
- Respuestas y documentación del proyecto en español.
