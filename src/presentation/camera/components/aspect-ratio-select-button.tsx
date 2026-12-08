import { Text, View, Pressable } from 'react-native';

import { cameraButtonStyles } from './camera-button-styles';

export type AspectRatioKey = '1:1' | '3:4' | '9:16' | 'full';

// Tamaños de captura (`pictureSize` de CameraView) disponibles en el dispositivo.
// `ratio` = ancho / alto en vertical (la app se usa en portrait); `null` = pantalla completa.
export const ASPECT_RATIO_OPTIONS: {
  key: AspectRatioKey;
  label: string;
  pictureSize: string;
  ratio: number | null;
}[] = [
  { key: '1:1', label: '1:1', pictureSize: '3060x3060', ratio: 1 },
  { key: '3:4', label: '3:4', pictureSize: '4080x3060', ratio: 3 / 4 },
  { key: '9:16', label: '9:16', pictureSize: '1080x1920', ratio: 9 / 16 },
  { key: 'full', label: 'Full', pictureSize: '4080x1888', ratio: null },
];

export const DEFAULT_ASPECT_RATIO: AspectRatioKey = '3:4';

interface AspectRatioSelectButtonProps {
  value: AspectRatioKey;
  onChange: (ratio: AspectRatioKey) => void;
}

export const AspectRatioSelectButton = ({ value, onChange }: AspectRatioSelectButtonProps) => {
  return (
    <View style={cameraButtonStyles.qualityBar} accessibilityRole="radiogroup">
      {ASPECT_RATIO_OPTIONS.map((option) => {
        const selected = option.key === value;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`Proporción ${option.label}`}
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
