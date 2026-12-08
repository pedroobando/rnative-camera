import { useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReturnCancelButton, cameraButtonStyles } from '@/presentation/camera';
import type { StoredPhoto } from '@/helper/photo-storage';
import { sharePhotoFile } from '@/helper/photo-sharing';
import { tryCatch } from '@/utils/try-catch';

import { ZoomablePhoto } from './zoomable-photo';

interface PhotoViewerProps {
  photos: StoredPhoto[];
  initialIndex: number;
  onClose: () => void;
  /** Devuelve `true` si la foto se borró. */
  onDelete: (photo: StoredPhoto) => boolean;
}

/** Visor a pantalla completa. Se desliza horizontalmente entre las fotos. */
export const PhotoViewer = ({ photos, initialIndex, onClose, onDelete }: PhotoViewerProps) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<StoredPhoto>>(null);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  // Con la foto ampliada se bloquea el swipe entre fotos.
  const [zoomed, setZoomed] = useState(false);

  // Índice válido aunque la lista haya cambiado (p. ej. tras borrar la última foto).
  const index = Math.min(currentIndex, photos.length - 1);

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const onDeletePress = () => {
    const photo = photos[index];
    if (!photo) return;

    Alert.alert('Eliminar foto', '¿Seguro que quieres eliminar esta foto? No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          const isLastPhoto = index === photos.length - 1 && index > 0;
          if (!onDelete(photo) || !isLastPhoto) return;

          // Se borró la última: mostrar la nueva última foto.
          setCurrentIndex(index - 1);
          listRef.current?.scrollToIndex({ index: index - 1, animated: false });
        },
      },
    ]);
  };

  const onSharePress = async () => {
    const photo = photos[index];
    if (!photo) return;

    const [, error] = await tryCatch(() => sharePhotoFile(photo));

    if (error !== null) {
      console.error('Error compartiendo la foto:', error);
      Alert.alert('Error', 'No se pudo compartir la foto. Inténtalo de nuevo.');
    }
  };

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={styles.root}>
        <FlatList
          ref={listRef}
          data={photos}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          keyExtractor={(item) => item.uri}
          onMomentumScrollEnd={onMomentumScrollEnd}
          renderItem={({ item, index: itemIndex }) => (
            <View style={[styles.page, { width }]}>
              <ZoomablePhoto
                uri={item.uri}
                active={itemIndex === index}
                onZoomChange={setZoomed}
                style={styles.image}
              />
            </View>
          )}
        />

        <ReturnCancelButton onPress={onClose} />

        <Text style={[styles.counter, { top: insets.top + 24 }]}>
          {index + 1} / {photos.length}
        </Text>

        <View style={[styles.actions, { bottom: insets.bottom + 16 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Eliminar foto"
            onPress={onDeletePress}
            style={({ pressed }) => [
              cameraButtonStyles.iconButton,
              cameraButtonStyles.buttonOverlay,
              pressed && cameraButtonStyles.buttonPressed,
            ]}
          >
            <SymbolView
              name={{ ios: 'trash', android: 'delete', web: 'delete' }}
              size={24}
              tintColor="#FFFFFF"
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Compartir foto"
            onPress={onSharePress}
            style={({ pressed }) => [
              cameraButtonStyles.iconButton,
              cameraButtonStyles.buttonOverlay,
              pressed && cameraButtonStyles.buttonPressed,
            ]}
          >
            <SymbolView
              name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
              size={24}
              tintColor="#FFFFFF"
            />
          </Pressable>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  image: {
    flex: 1,
  },
  counter: {
    position: 'absolute',
    alignSelf: 'center',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
});
