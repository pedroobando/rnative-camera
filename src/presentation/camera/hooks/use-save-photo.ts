import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import { savePhotoFile } from '@/helper/photo-storage';
import { tryCatch } from '@/utils/try-catch';

/**
 * Guarda una foto en el directorio privado de la app (no en la galería del sistema).
 * Devuelve `true` si se guardó correctamente, `false` en caso contrario.
 */
export function useSavePhoto() {
  const [isSaving, setIsSaving] = useState(false);
  // Ref síncrona: evita guardar dos veces si se pulsa dos veces seguidas.
  const isSavingRef = useRef(false);

  const savePhoto = async (uri: string): Promise<boolean> => {
    if (isSavingRef.current) return false;

    isSavingRef.current = true;
    setIsSaving(true);

    try {
      const [, error] = await tryCatch(() => savePhotoFile(uri));

      if (error !== null) {
        console.error('Error guardando la foto:', error);
        Alert.alert('Error', 'No se pudo guardar la foto. Inténtalo de nuevo.');
        return false;
      }

      return true;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  return { savePhoto, isSaving };
}
