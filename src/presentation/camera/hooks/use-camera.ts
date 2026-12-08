import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useAudioPlayer } from 'expo-audio';
import { useRef, useState } from 'react';
import { Alert, Linking, useWindowDimensions } from 'react-native';

import { DEFAULT_QUALITY_VALUE, QUALITY_OPTIONS, type QualityLevel } from '@/presentation/theme';
import { cropPhotoToRatio } from '@/helper/photo-crop';
import { tryCatch } from '@/utils/try-catch';

import { ASPECT_RATIO_OPTIONS, DEFAULT_ASPECT_RATIO, type AspectRatioKey } from '../components/aspect-ratio-select-button';
import { useSavePhoto } from './use-save-photo';

/**
 * Agrupa la lógica de la pantalla de cámara: permisos, captura, vista previa,
 * cambio de cámara, calidad y guardado en galería.
 */
export function useCamera() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [quality, setQuality] = useState<QualityLevel>('normal');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isTaking, setIsTaking] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioKey>(DEFAULT_ASPECT_RATIO);
  const screen = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  // Ref síncrona: evita que dos pulsaciones seguidas lancen dos capturas antes de que el estado se actualice.
  const isTakingRef = useRef(false);
  const { savePhoto, isSaving } = useSavePhoto();
  // Sonido del obturador: el player se crea una vez y se reutiliza en cada captura.
  const shutterPlayer = useAudioPlayer(require('@/assets/sound/sound-camera-auto.wav'));

  // Permiso denegado de forma permanente (iOS): el diálogo no vuelve a salir, hay que abrir los ajustes.
  const isPermanentlyDenied = permission?.canAskAgain === false;

  const onPermissionButtonPress = () => {
    if (isPermanentlyDenied) {
      Linking.openSettings();
      return;
    }
    requestPermission();
  };

  const takePhoto = async () => {
    const camera = cameraRef.current;
    if (isTakingRef.current || !camera) return;

    isTakingRef.current = true;
    setIsTaking(true);

    // Suena al disparar (no se espera): si el audio falla, la foto se toma igualmente.
    shutterPlayer
      .seekTo(0)
      .then(() => shutterPlayer.play())
      .catch((error) => console.error('Error reproduciendo el obturador:', error));

    try {
      const selectedQuality = QUALITY_OPTIONS.find((q) => q.key === quality);

      const [picture, error] = await tryCatch(() =>
        camera.takePictureAsync({
          quality: selectedQuality?.value ?? DEFAULT_QUALITY_VALUE,
          shutterSound: false,
        }),
      );

      if (error !== null) {
        console.error('Error tomando la foto:', error);
        Alert.alert('Error', 'No se pudo tomar la foto. Inténtalo de nuevo.');
        return;
      }

      if (!picture) return;

      // Recorte a la proporción elegida: la misma foto se muestra en revisión y se guarda.
      // Full = proporción de la pantalla (igual que la vista previa).
      const ratio = ASPECT_RATIO_OPTIONS.find((o) => o.key === aspectRatio)?.ratio ?? null;
      const targetRatio = ratio ?? screen.width / screen.height;
      const [croppedUri, cropError] = await tryCatch(() =>
        cropPhotoToRatio(picture.uri, picture.width, picture.height, targetRatio),
      );

      if (cropError !== null) {
        console.error('Error recortando la foto:', cropError);
        setSelectedImage(picture.uri);
        return;
      }

      setSelectedImage(croppedUri);
    } finally {
      isTakingRef.current = false;
      setIsTaking(false);
    }
  };

  const flipFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const toggleTorch = () => {
    setTorchOn((current) => !current);
  };

  // Descarta la foto de la vista previa y vuelve al visor.
  const discardPhoto = () => {
    setSelectedImage(null);
  };

  const confirmPhoto = async () => {
    if (!selectedImage) return;

    // Si no se pudo guardar, la vista previa se mantiene para reintentar.
    const saved = await savePhoto(selectedImage);
    if (saved) setSelectedImage(null);
  };

  return {
    // Permisos
    permission,
    isPermanentlyDenied,
    onPermissionButtonPress,
    // Visor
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
    pictureSize: ASPECT_RATIO_OPTIONS.find((o) => o.key === aspectRatio)?.pictureSize,
    // Vista previa
    selectedImage,
    discardPhoto,
    confirmPhoto,
    isSaving,
  };
}
