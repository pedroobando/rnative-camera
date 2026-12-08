import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { useFocusEffect } from 'expo-router';

import { deleteStoredPhoto, listStoredPhotos, type StoredPhoto } from '@/helper/photo-storage';
import { tryCatchSync } from '@/utils/try-catch';

/**
 * Carga las fotos de la app. Se recargan cada vez que la pantalla gana el foco,
 * para mostrar las fotos recién tomadas.
 */
export function useGallery() {
  const [photos, setPhotos] = useState<StoredPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(() => {
    const [result, error] = tryCatchSync(listStoredPhotos);

    if (error !== null) console.error('Error listando las fotos:', error);

    setPhotos(result ?? []);
    setIsLoading(false);
  }, []);

  /** Borra una foto y refresca la lista. Devuelve `true` si se borró. */
  const deletePhoto = useCallback(
    (photo: StoredPhoto): boolean => {
      const [, error] = tryCatchSync(() => deleteStoredPhoto(photo));

      if (error !== null) {
        console.error('Error borrando la foto:', error);
        Alert.alert('Error', 'No se pudo eliminar la foto. Inténtalo de nuevo.');
        return false;
      }

      reload();
      return true;
    },
    [reload],
  );

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { photos, isLoading, reload, deletePhoto };
}
