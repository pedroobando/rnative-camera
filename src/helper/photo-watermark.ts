import { ImageFormat, Skia, matchFont } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

// Tamaño de la firma relativo al ancho de la foto: así se ve igual en cualquier resolución.
const FONT_SIZE_RATIO = 0.02;
// Margen a la derecha y abajo, también relativo al ancho.
const MARGIN_RATIO = 0.03;
// Calidad del JPEG con la firma (la foto ya viene comprimida de la cámara).
const OUTPUT_QUALITY = 92;

/**
 * Dibuja `text` abajo a la derecha de la foto (blanco, con sombra suave) y guarda
 * el resultado como nuevo JPEG en la caché. Devuelve la URI del archivo nuevo.
 * Lanza si la imagen no se puede decodificar o dibujar.
 */
export async function addWatermark(uri: string, text: string): Promise<string> {
  const bytes = await new File(uri).bytes();

  const image = Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(bytes));
  if (!image) throw new Error('No se pudo decodificar la foto para añadir la firma.');

  const width = image.width();
  const height = image.height();
  const surface = Skia.Surface.Make(width, height);
  if (!surface) throw new Error('No se pudo crear la superficie para añadir la firma.');

  const canvas = surface.getCanvas();
  canvas.drawImage(image, 0, 0);

  const fontSize = Math.round(width * FONT_SIZE_RATIO);
  const font = matchFont({
    fontFamily: Platform.select({ ios: 'Helvetica Neue', default: 'sans-serif' }),
    fontSize,
  });

  const textWidth = font.measureText(text).width;
  const margin = width * MARGIN_RATIO;
  const x = width - margin - textWidth;
  const y = height - margin;

  // Sombra: el mismo texto en negro semitransparente, desplazado 1 px.
  const shadow = Skia.Paint();
  shadow.setColor(Skia.Color('rgba(0, 0, 0, 0.6)'));
  canvas.drawText(text, x + 1, y + 1, shadow, font);

  const paint = Skia.Paint();
  paint.setColor(Skia.Color('#FFFFFF'));
  canvas.drawText(text, x, y, paint, font);

  const output = surface.makeImageSnapshot().encodeToBytes(ImageFormat.JPEG, OUTPUT_QUALITY);

  const destination = new File(Paths.cache, `watermarked-${Date.now()}.jpg`);
  destination.create({ overwrite: true });
  destination.write(output);

  return destination.uri;
}
