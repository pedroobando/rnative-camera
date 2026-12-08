import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { cameraButtonStyles } from './camera-button-styles';

interface ChangeCameraButtonProps {
  onPress: () => void;
}

export const ChangeCameraButton = ({ onPress }: ChangeCameraButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Cambiar cámara"
      style={({ pressed }) => [
        cameraButtonStyles.iconButton,
        cameraButtonStyles.buttonOverlay,
        pressed && cameraButtonStyles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <SymbolView
        name={{
          ios: 'arrow.triangle.2.circlepath.camera',
          android: 'cameraswitch',
          web: 'cameraswitch',
        }}
        size={26}
        tintColor="#FFFFFF"
      />
    </Pressable>
  );
};
