import { SymbolView } from 'expo-symbols';
import { TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cameraButtonStyles } from './camera-button-styles';

interface ReturnCancelButtonProps {
  onPress: () => void;
}

export const ReturnCancelButton = ({ onPress }: ReturnCancelButtonProps) => {
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      style={[cameraButtonStyles.returnButton, { top: insets.top + 12, left: insets.left + 16 }]}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Volver"
    >
      <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back' }} size={26} tintColor="white" />
    </TouchableOpacity>
  );
};
