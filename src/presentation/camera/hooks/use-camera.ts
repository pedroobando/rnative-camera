import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useAudioPlayer } from 'expo-audio';
import { useRef, useState } from 'react';
import { Alert, Linking, useWindowDimensions } from 'react-native';

import { cropPhotoToRatio } from '@/helper/photo-crop';
import { addWatermark } from '@/helper/photo-watermark';
import { formatPhotoDate } from '@/utils/format-photo-date';
import { tryCatch } from '@/utils/try-catch';

import { ASPECT_RATIO_OPTIONS, DEFAULT_ASPECT_RATIO, type AspectRatioKey } from '../components/aspect-ratio-select-button';
import { useSavePhoto } from './use-save-photo';

// Calidad de compresión de la foto capturada (0 a 1).
const PHOTO_QUALITY = 0.7;
// Texto fijo de la firma; la fecha se añade al disparar.
const WATERMARK_PREFIX = 'camera-app';

/**
 * Agrupa la lógica de la pantalla de cámara: permisos, captura, vista previa,
 * cambio de cámara y guardado en galería.
 */
export function useCamera() {
  const [facing, setFacing] = useState<CameraType>('back');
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
      const [picture, error] = await tryCatch(() =>
        camera.takePictureAsync({
          quality: PHOTO_QUALITY,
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

      if (cropError !== null) console.error('Error recortando la foto:', cropError);
      const photoUri = croppedUri ?? picture.uri;

      // Firma abajo a la derecha, grabada en el JPEG. Si falla, se usa la foto sin firma.
      const [markedUri, markError] = await tryCatch(() =>
        addWatermark(photoUri, `${WATERMARK_PREFIX} ${formatPhotoDate(new Date())}`),
      );

      if (markError !== null) console.error('Error añadiendo la firma:', markError);
      setSelectedImage(markError === null ? markedUri : photoUri);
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
