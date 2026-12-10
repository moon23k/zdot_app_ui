import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/theme-provider';

export type DeskTone = 'desk' | 'sheet';

const DOT_STEP = 16;
const DOT_R = 1.5;

export function DotPattern({
  tone = 'desk',
  style,
}: {
  tone?: DeskTone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const id = `dots${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          overflow: 'hidden',
          backgroundColor:
            tone === 'sheet' ? t.colors.deskSheet : t.colors.desk,
        },
        style,
      ]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id={id}
            width={DOT_STEP}
            height={DOT_STEP}
            patternUnits="userSpaceOnUse"
          >
            <Circle
              cx={DOT_STEP / 2}
              cy={DOT_STEP / 2}
              r={DOT_R}
              fill={t.colors.deskDot}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export type DotSurfaceProps = {
  tone?: DeskTone;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function DotSurface({
  tone = 'desk',
  children,
  style,
}: DotSurfaceProps) {
  return (
    <View style={[styles.fill, style]}>
      <DotPattern tone={tone} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
