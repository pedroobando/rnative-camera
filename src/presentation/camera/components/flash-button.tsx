import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { cameraButtonStyles } from './camera-button-styles';

interface FlashButtonProps {
  /** Linterna (flash continuo) encendida. */
  enabled: boolean;
  onToggle: () => void;
  /** La linterna solo está disponible con la cámara trasera. */
  disabled?: boolean;
}

export const FlashButton = ({ enabled, onToggle, disabled = false }: FlashButtonProps) => {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Flash"
      accessibilityState={{ checked: enabled, disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        cameraButtonStyles.iconButton,
        cameraButtonStyles.buttonOverlay,
        enabled && cameraButtonStyles.buttonActive,
        disabled && cameraButtonStyles.buttonDisabled,
        pressed && cameraButtonStyles.buttonPressed,
      ]}
      onPress={onToggle}
    >
      <SymbolView
        name={{
          ios: enabled ? 'bolt.fill' : 'bolt.slash.fill',
          android: enabled ? 'flash_on' : 'flash_off',
          web: enabled ? 'flash_on' : 'flash_off',
        }}
        size={26}
        tintColor={enabled ? '#FFCC00' : '#FFFFFF'}
      />
    </Pressable>
  );
};
