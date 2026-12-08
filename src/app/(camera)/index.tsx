import { CameraView } from 'expo-camera';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ASPECT_RATIO_OPTIONS,
  AspectRatioSelectButton,
  ChangeCameraButton,
  ConfirmPhotoButton,
  FlashButton,
  GalleryCamaraButton,
  QualitySelectButton,
  ReturnCancelButton,
  TakePhotoCamButton,
  cameraButtonStyles,
  useCamera,
} from '@/presentation/camera';
import { Spacing, ThemedText, ThemedView, useTheme } from '@/presentation';

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  // La pantalla sigue montada debajo de la galería: se pausa la vista previa al perder el foco.
  const isFocused = useIsFocused();
  const {
    permission,
    isPermanentlyDenied,
    onPermissionButtonPress,
    cameraRef,
    facing,
    quality,
    setQuality,
    isTaking,
    takePhoto,
    flipFacing,
    torchOn,
    toggleTorch,
    aspectRatio,
    setAspectRatio,
    pictureSize,
    selectedImage,
    discardPhoto,
    confirmPhoto,
    isSaving,
  } = useCamera();

  // Proporción de la vista previa: igual a la de la foto; null = pantalla completa.
  const previewRatio = ASPECT_RATIO_OPTIONS.find((o) => o.key === aspectRatio)?.ratio ?? null;

  if (!permission) {
    // Cargando permisos de cámara.
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!permission.granted) {
    // Permiso de cámara no concedido todavía.
    return (
      <ThemedView style={[styles.container, styles.permissionContainer]}>
        <ThemedText type="subtitle">Permiso de cámara</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.message}>
          {isPermanentlyDenied
            ? 'El permiso de cámara fue denegado. Activalo desde los ajustes de la aplicación.'
            : 'La aplicación necesita acceso a la cámara.'}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={onPermissionButtonPress}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: theme.backgroundSelected },
            pressed && cameraButtonStyles.buttonPressed,
          ]}
        >
          <ThemedText type="linkPrimaryBold">
            {isPermanentlyDenied ? 'Abrir ajustes' : 'Conceder permiso'}
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  // ── Vista previa: foto tomada, confirmar o repetir ──
  if (selectedImage) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.previewArea}>
          <Image
            source={{ uri: selectedImage }}
            resizeMode="contain"
            style={previewRatio ? { width: '100%', aspectRatio: previewRatio } : styles.camera}
          />
        </View>

        <ReturnCancelButton onPress={discardPhoto} />

        <View style={[styles.controls, { bottom: insets.bottom + Spacing.four }]}>
          <ConfirmPhotoButton onPress={confirmPhoto} disabled={isSaving} />
        </View>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.previewArea}>
        <CameraView
          ref={cameraRef}
          style={previewRatio ? { width: '100%', aspectRatio: previewRatio } : styles.camera}
          facing={facing}
          active={isFocused}
          enableTorch={torchOn && facing === 'back'}
          pictureSize={pictureSize}
        />
      </View>
      <View style={[styles.qualityPosition, { top: insets.top + 12 }]}>
        <QualitySelectButton value={quality} onChange={setQuality} />
      </View>
      <View style={[styles.qualityPosition, { top: insets.top + 60 }]}>
        <AspectRatioSelectButton value={aspectRatio} onChange={setAspectRatio} />
      </View>
      <View style={[styles.flashPosition, { top: insets.top + 12 }]}>
        <FlashButton enabled={torchOn} onToggle={toggleTorch} disabled={facing === 'front'} />
      </View>
      <View style={[styles.controls, { bottom: insets.bottom + Spacing.four }]}>
        <GalleryCamaraButton onPress={() => router.push('/gallery')} />

        <TakePhotoCamButton onPress={takePhoto} disabled={isTaking} />

        <ChangeCameraButton onPress={flipFacing} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
  },
  message: {
    textAlign: 'center',
  },
  camera: {
    flex: 1,
  },
  previewArea: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000000',
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  button: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.five,
  },
  qualityPosition: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  flashPosition: {
    position: 'absolute',
    right: Spacing.four,
  },
});
