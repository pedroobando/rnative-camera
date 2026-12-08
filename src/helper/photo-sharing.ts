import * as Sharing from 'expo-sharing';

import type { StoredPhoto } from '@/helper/photo-storage';

/**
 * Abre la hoja nativa de compartir con la foto.
 * Lanza un error si el dispositivo no permite compartir archivos.
 */
export async function sharePhotoFile(photo: StoredPhoto): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) throw new Error('Compartir no está disponible en este dispositivo.');

  await Sharing.shareAsync(photo.uri, {
    mimeType: 'image/jpeg',
    UTI: 'public.jpeg',
    dialogTitle: 'Compartir foto',
  });
}
