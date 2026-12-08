import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export interface CropRect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

/**
 * Ajusta la proporción pedida a la orientación de la foto: si la foto es horizontal,
 * se usa la versión horizontal de la proporción (y al revés). Ej.: 3:4 en foto vertical → 0.75.
 */
export const orientRatio = (ratio: number, width: number, height: number): number => {
  const isLandscape = width >= height;
  return isLandscape ? Math.max(ratio, 1 / ratio) : Math.min(ratio, 1 / ratio);
};

/**
 * Rectángulo centrado con la proporción `targetRatio` (ancho / alto) dentro de una imagen
 * de `width` x `height`. Devuelve `null` si la imagen ya tiene esa proporción.
 */
export const getCenteredCropRect = (
  width: number,
  height: number,
  targetRatio: number,
): CropRect | null => {
  const currentRatio = width / height;
  if (Math.abs(currentRatio - targetRatio) < 0.01) return null;

  if (currentRatio > targetRatio) {
    // Demasiado ancha: se recorta a los lados.
    const cropWidth = Math.round(height * targetRatio);
    return {
      originX: Math.round((width - cropWidth) / 2),
      originY: 0,
      width: cropWidth,
      height,
    };
  }

  // Demasiado alta: se recorta arriba y abajo.
  const cropHeight = Math.round(width / targetRatio);
  return {
    originX: 0,
    originY: Math.round((height - cropHeight) / 2),
    width,
    height: cropHeight,
  };
};

/**
 * Recorta la foto a la proporción indicada y devuelve la URI del archivo resultante (JPEG).
 * Si la foto ya tiene esa proporción, devuelve la misma URI sin procesar.
 */
export async function cropPhotoToRatio(
  uri: string,
  width: number,
  height: number,
  targetRatio: number,
): Promise<string> {
  const rect = getCenteredCropRect(width, height, orientRatio(targetRatio, width, height));
  if (!rect) return uri;

  const context = ImageManipulator.manipulate(uri).crop(rect);
  const image = await context.renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 1 });

  return result.uri;
}
