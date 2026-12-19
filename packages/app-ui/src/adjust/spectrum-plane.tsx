import { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { clamp, hslToHex } from './hsl';

export type SpectrumPlaneProps = {
  hue: number;
  lightness: number;
  onChange: (hue: number, lightness: number, hex: string) => void;
  label: string;
  style?: StyleProp<ViewStyle>;
};

export const SPECTRUM_SATURATION = 70;
const LIGHT_TOP = 95;
const LIGHT_BOTTOM = 5;
const KNOB = 18;

const useStyles = makeStyles((t) => ({
  plane: {
    height: t.space[10],
    borderRadius: t.radius.sm,
    overflow: 'hidden',
  },
  knob: {
    position: 'absolute',
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    borderWidth: 2,
    borderColor: t.colors.background,
    boxShadow: t.shadow.md,
  },
}));

const HUES = Array.from({ length: 13 }, (_, i) => hslToHex(i * 30, 100, 50));

export function spectrumHex(hue: number, lightness: number): string {
  return hslToHex(hue, SPECTRUM_SATURATION, lightness);
}

export function SpectrumPlane({
  hue,
  lightness,
  onChange,
  label,
  style,
}: SpectrumPlaneProps) {
  const t = useTheme();
  const s = useStyles();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const latest = useRef({ size, onChange });
  latest.current = { size, onChange };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) =>
          pick(e.nativeEvent.locationX, e.nativeEvent.locationY),
        onPanResponderMove: (e) =>
          pick(e.nativeEvent.locationX, e.nativeEvent.locationY),
      }),
    []
  );
  function pick(x: number, y: number) {
    const { size: box, onChange: change } = latest.current;
    if (box.width <= 0 || box.height <= 0) return;
    const h = Math.round(clamp(x / box.width, 0, 1) * 360);
    const l = Math.round(
      LIGHT_TOP - clamp(y / box.height, 0, 1) * (LIGHT_TOP - LIGHT_BOTTOM)
    );
    change(h, l, spectrumHex(h, l));
  }
  const { width, height } = size;
  const left = clamp(
    (hue / 360) * width - KNOB / 2,
    0,
    Math.max(0, width - KNOB)
  );
  const top = clamp(
    ((LIGHT_TOP - lightness) / (LIGHT_TOP - LIGHT_BOTTOM)) * height - KNOB / 2,
    0,
    Math.max(0, height - KNOB)
  );
  return (
    <View
      {...pan.panHandlers}
      onLayout={(e: LayoutChangeEvent) =>
        setSize({
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        })
      }
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 360, now: hue }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const h = clamp(
          hue + (e.nativeEvent.actionName === 'increment' ? 10 : -10),
          0,
          360
        );
        onChange(h, lightness, spectrumHex(h, lightness));
      }}
      style={[s.plane, style]}
    >
      {width > 0 ? (
        <Svg width={width} height={height} pointerEvents="none">
          <Defs>
            <LinearGradient id="sp-hue" x1="0" y1="0" x2="1" y2="0">
              {HUES.map((c, i) => (
                <Stop key={i} offset={i / (HUES.length - 1)} stopColor={c} />
              ))}
            </LinearGradient>
            <LinearGradient id="sp-light" x1="0" y1="0" x2="0" y2="1">
              <Stop
                offset={0}
                stopColor={t.colors.background}
                stopOpacity={0.92}
              />
              <Stop
                offset={0.45}
                stopColor={t.colors.background}
                stopOpacity={0}
              />
              <Stop
                offset={0.55}
                stopColor={t.colors.foreground}
                stopOpacity={0}
              />
              <Stop
                offset={1}
                stopColor={t.colors.foreground}
                stopOpacity={1}
              />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={height} fill="url(#sp-hue)" />
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="url(#sp-light)"
          />
        </Svg>
      ) : null}
      <View
        pointerEvents="none"
        style={[
          s.knob,
          { left, top, backgroundColor: spectrumHex(hue, lightness) },
        ]}
      />
    </View>
  );
}
