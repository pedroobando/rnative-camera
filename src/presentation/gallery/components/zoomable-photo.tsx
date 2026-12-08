import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const RESET_DURATION_MS = 200;

const clamp = (value: number, min: number, max: number) => {
  'worklet';
  return Math.min(Math.max(value, min), max);
};

/** Desplazamiento máximo permitido para que la imagen ampliada no deje bordes vacíos. */
const maxOffset = (size: number, scale: number) => {
  'worklet';
  return (size * (scale - MIN_ZOOM)) / 2;
};

interface ZoomValues {
  containerWidth: SharedValue<number>;
  containerHeight: SharedValue<number>;
  scale: SharedValue<number>;
  savedScale: SharedValue<number>;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  panStartX: SharedValue<number>;
  panStartY: SharedValue<number>;
}

/** Gestos de pellizco y desplazamiento. Vive fuera del componente para que el compilador no lo analice. */
const createZoomGesture = (
  v: ZoomValues,
  zoomed: boolean,
  updateZoomed: (value: boolean) => void,
) => {
  const pinch = Gesture.Pinch()
    .onStart(() => {
      v.savedScale.set(v.scale.value);
      runOnJS(updateZoomed)(true);
    })
    .onUpdate((event) => {
      v.scale.set(clamp(v.savedScale.value * event.scale, MIN_ZOOM, MAX_ZOOM));
      const maxX = maxOffset(v.containerWidth.value, v.scale.value);
      const maxY = maxOffset(v.containerHeight.value, v.scale.value);
      v.translateX.set(clamp(v.translateX.value, -maxX, maxX));
      v.translateY.set(clamp(v.translateY.value, -maxY, maxY));
    })
    .onEnd(() => {
      const returnsToOriginal = v.scale.value <= MIN_ZOOM;
      if (returnsToOriginal) {
        v.scale.set(withTiming(MIN_ZOOM, { duration: RESET_DURATION_MS }));
        v.translateX.set(withTiming(0, { duration: RESET_DURATION_MS }));
        v.translateY.set(withTiming(0, { duration: RESET_DURATION_MS }));
        v.savedScale.set(MIN_ZOOM);
      } else {
        v.savedScale.set(v.scale.value);
      }
      runOnJS(updateZoomed)(!returnsToOriginal);
    });

  // El desplazamiento solo está activo con la foto ampliada; a 1× el swipe pasa al padre.
  const pan = Gesture.Pan()
    .enabled(zoomed)
    .averageTouches(true)
    .onStart(() => {
      v.panStartX.set(v.translateX.value);
      v.panStartY.set(v.translateY.value);
    })
    .onUpdate((event) => {
      const maxX = maxOffset(v.containerWidth.value, v.scale.value);
      const maxY = maxOffset(v.containerHeight.value, v.scale.value);
      v.translateX.set(clamp(v.panStartX.value + event.translationX, -maxX, maxX));
      v.translateY.set(clamp(v.panStartY.value + event.translationY, -maxY, maxY));
    });

  return Gesture.Simultaneous(pinch, pan);
};

interface ZoomablePhotoProps {
  uri: string;
  /** Si la foto es la visible. Al dejar de serlo, vuelve a 1× sin animación. */
  active?: boolean;
  /** Avisa cuando la foto está ampliada o se está pellizcando (para bloquear el swipe). */
  onZoomChange?: (zoomed: boolean) => void;
  style?: StyleProp<ViewStyle>;
}

/** Foto con pellizco para ampliar (hasta 4×) y desplazamiento mientras está ampliada. */
export const ZoomablePhoto = ({ uri, active = true, onZoomChange, style }: ZoomablePhotoProps) => {
  const containerWidth = useSharedValue(0);
  const containerHeight = useSharedValue(0);
  const scale = useSharedValue(MIN_ZOOM);
  const savedScale = useSharedValue(MIN_ZOOM);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);

  const [zoomed, setZoomed] = useState(false);

  const updateZoomed = useCallback(
    (value: boolean) => {
      setZoomed(value);
      onZoomChange?.(value);
    },
    [onZoomChange],
  );

  // Al salir de la página, restablecer el zoom. No hace falta tocar `zoomed`: el swipe
  // está bloqueado mientras hay zoom, así que la página sale siempre a 1×.
  useEffect(() => {
    if (active) return;
    cancelAnimation(scale);
    cancelAnimation(translateX);
    cancelAnimation(translateY);
    scale.set(MIN_ZOOM);
    savedScale.set(MIN_ZOOM);
    translateX.set(0);
    translateY.set(0);
  }, [active, scale, savedScale, translateX, translateY]);

  // Se construye fuera del componente: el React Compiler no debe ver `.value` en el render.
  const gesture = useMemo(
    () =>
      createZoomGesture(
        {
          containerWidth,
          containerHeight,
          scale,
          savedScale,
          translateX,
          translateY,
          panStartX,
          panStartY,
        },
        zoomed,
        updateZoomed,
      ),
    [
      zoomed,
      updateZoomed,
      containerWidth,
      containerHeight,
      scale,
      savedScale,
      translateX,
      translateY,
      panStartX,
      panStartY,
    ],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    containerWidth.set(event.nativeEvent.layout.width);
    containerHeight.set(event.nativeEvent.layout.height);
  };

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.fill, animatedStyle]}>
          <Image source={{ uri }} contentFit="contain" style={styles.fill} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
});
