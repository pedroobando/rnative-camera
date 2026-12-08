import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { cameraButtonStyles } from './camera-button-styles';

interface GalleryCamaraButtonProps {
  onPress: () => void;
}

export const GalleryCamaraButton = ({ onPress }: GalleryCamaraButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Abrir galería"
      style={({ pressed }) => [
        cameraButtonStyles.iconButton,
        cameraButtonStyles.buttonOverlay,
        pressed && cameraButtonStyles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <SymbolView
        name={{
          ios: 'photo.on.rectangle',
          android: 'photo_library',
          web: 'photo_library',
        }}
        size={26}
        tintColor="#FFFFFF"
      />
    </Pressable>
  );
};
