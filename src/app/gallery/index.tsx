import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReturnCancelButton } from '@/presentation/camera';
import { PhotoGrid, PhotoViewer, useGallery } from '@/presentation/gallery';
import { Spacing, ThemedText, ThemedView } from '@/presentation';
import type { StoredPhoto } from '@/helper/photo-storage';

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { photos, deletePhoto } = useGallery();
  // Índice de la foto abierta en el visor; `null` = visor cerrado.
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Al borrar la última foto se cierra el visor (evita reabrirlo con un índice antiguo).
  const handleDelete = (photo: StoredPhoto) => {
    const deleted = deletePhoto(photo);
    if (deleted && photos.length === 1) setViewerIndex(null);
    return deleted;
  };

  if (photos.length === 0) {
    return (
      <ThemedView style={styles.empty}>
        <ThemedText themeColor="textSecondary">Todavía no hay fotos.</ThemedText>
        <ReturnCancelButton onPress={() => router.back()} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <PhotoGrid
        photos={photos}
        onPressPhoto={setViewerIndex}
        contentPaddingTop={insets.top + Spacing.four + 44}
      />

      <ReturnCancelButton onPress={() => router.back()} />

      {viewerIndex !== null && (
        <PhotoViewer
          photos={photos}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onDelete={handleDelete}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
