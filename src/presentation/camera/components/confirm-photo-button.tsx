import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { cameraButtonStyles } from './camera-button-styles';

interface ConfirmPhotoButtonProps {
  onPress: () => void;
  disabled: boolean;
}

// Botón de confirmar foto: mismo estilo que el obturador pero con borde verde.
export const ConfirmPhotoButton = ({ onPress, disabled }: ConfirmPhotoButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Confirmar foto"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        cameraButtonStyles.confirmButton,
        (pressed || disabled) && cameraButtonStyles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <SymbolView
        name={{ ios: 'checkmark', android: 'check', web: 'check' }}
        size={34}
        tintColor="#FFFFFF"
      />
    </Pressable>
  );
};
