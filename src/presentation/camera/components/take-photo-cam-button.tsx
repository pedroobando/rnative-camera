import { Pressable, View } from 'react-native';

import { cameraButtonStyles } from './camera-button-styles';

interface TakePhotoCamButtonProps {
  onPress: () => void;
  disabled: boolean;
}

export const TakePhotoCamButton = ({ onPress, disabled }: TakePhotoCamButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Tomar foto"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        cameraButtonStyles.shutterOuter,
        (pressed || disabled) && cameraButtonStyles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <View style={cameraButtonStyles.shutterInner} />
    </Pressable>
  );
};
