/**
 * Barril público de la capa de presentación.
 * Desde `app/` (y otras capas) se importa siempre desde aquí: `@/presentation`.
 */
export {
  ThemedText,
  ThemedView,
  Colors,
  Fonts,
  Spacing,
  useTheme,
  type ThemedTextProps,
  type ThemedViewProps,
  type ThemeColor,
  DEFAULT_QUALITY_VALUE,
  QUALITY_OPTIONS,
  type QualityLevel,
} from '@/presentation/theme';
