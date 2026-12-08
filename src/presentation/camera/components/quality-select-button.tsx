import { Pressable, Text, View } from 'react-native';

import { QUALITY_OPTIONS, type QualityLevel } from '@/presentation/theme';

import { cameraButtonStyles } from './camera-button-styles';

interface QualitySelectButtonProps {
  value: QualityLevel;
  onChange: (quality: QualityLevel) => void;
}

export const QualitySelectButton = ({ value, onChange }: QualitySelectButtonProps) => {
  return (
    <View style={cameraButtonStyles.qualityBar} accessibilityRole="radiogroup">
      {QUALITY_OPTIONS.map((option) => {
        const selected = option.key === value;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`Calidad ${option.label}`}
            onPress={() => onChange(option.key)}
            style={[
              cameraButtonStyles.qualityOption,
              selected && cameraButtonStyles.qualityOptionSelected,
            ]}
          >
            <Text
              style={[
                cameraButtonStyles.qualityText,
                selected && cameraButtonStyles.qualityTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
