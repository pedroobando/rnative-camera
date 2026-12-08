export type QualityLevel = 'low' | 'normal' | 'hd';

// Calidad por defecto si la opción seleccionada no se encuentra (coincide con 'normal').
export const DEFAULT_QUALITY_VALUE = 0.7;

// Orden de visualización: de arriba a abajo (HD primero).
export const QUALITY_OPTIONS: { key: QualityLevel; label: string; value: number }[] = [
  { key: 'hd', label: 'Alta', value: 1 },
  { key: 'normal', label: 'Normal', value: DEFAULT_QUALITY_VALUE },
  { key: 'low', label: 'Baja', value: 0.3 },
];
