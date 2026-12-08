import { FlatList, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';

import type { StoredPhoto } from '@/helper/photo-storage';

const NUM_COLUMNS = 3;

interface PhotoGridProps {
  photos: StoredPhoto[];
  onPressPhoto: (index: number) => void;
  contentPaddingTop?: number;
}

/** Cuadrícula de miniaturas. Pulsar una foto llama a `onPressPhoto` con su índice. */
export const PhotoGrid = ({ photos, onPressPhoto, contentPaddingTop = 0 }: PhotoGridProps) => {
  const { width } = useWindowDimensions();
  const itemSize = width / NUM_COLUMNS;

  return (
    <FlatList
      data={photos}
      keyExtractor={(item) => item.uri}
      numColumns={NUM_COLUMNS}
      contentContainerStyle={{ paddingTop: contentPaddingTop }}
      renderItem={({ item, index }) => (
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel={`Foto ${index + 1}`}
          onPress={() => onPressPhoto(index)}
          style={[styles.item, { width: itemSize, height: itemSize }]}
        >
          <Image
            source={{ uri: item.uri }}
            contentFit="cover"
            recyclingKey={item.uri}
            transition={150}
            style={styles.image}
          />
        </Pressable>
      )}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    padding: 1,
  },
  image: {
    flex: 1,
  },
});
