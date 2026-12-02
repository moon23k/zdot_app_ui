import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type StepRingProps = {
  done: number;
  total: number;
  size?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export type StepRingLoadingProps = {
  loading: true;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 40;
const STROKE = 5;

const useStyles = makeStyles((t) => ({
  root: { alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', top: 0, left: 0 },
  track: { borderWidth: STROKE, borderColor: t.colors.recess },
  clip: { position: 'absolute', top: 0, overflow: 'hidden' },
  arc: {
    position: 'absolute',
    top: 0,
    borderWidth: STROKE,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
}));

function Arc({
  side,
  degrees,
  size,
  color,
}: {
  side: 'left' | 'right';
  degrees: number;
  size: number;
  color: string;
}) {
  const s = useStyles();
  const half = size / 2;
  const right = side === 'right';
  const rotate = right ? degrees - 135 : degrees + 45;
  const shift = right ? half : 0;
  return (
    <View style={[s.clip, { width: half, height: size, left: shift }]}>
      <View
        style={[
          s.arc,
          {
            left: -shift,
            width: size,
            height: size,
            borderRadius: half,
            borderTopColor: color,
            borderRightColor: color,
            transform: [{ rotate: `${rotate}deg` }],
          },
        ]}
      />
    </View>
  );
}

export function StepRingTrack({
  size = SIZE,
  style,
}: {
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  return (
    <View style={[s.root, { width: size, height: size }, style]}>
      <View
        style={[
          s.layer,
          s.track,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      />
    </View>
  );
}

export function StepRing(props: StepRingProps | StepRingLoadingProps) {
  if ('loading' in props) {
    return <StepRingTrack size={props.size} style={props.style} />;
  }
  return <StepRingContent {...props} />;
}

function StepRingContent({
  done,
  total,
  size = SIZE,
  accessibilityLabel,
  style,
}: StepRingProps) {
  const t = useTheme();
  const s = useStyles();
  const max = Math.max(0, total);
  const now = Math.min(Math.max(0, done), max);
  const sweep = max > 0 ? (now / max) * 360 : 0;
  const right = Math.min(sweep, 180);
  const left = Math.max(0, sweep - 180);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? `${max}개 중 ${now}개`}
      accessibilityValue={{ min: 0, max, now }}
      style={[s.root, { width: size, height: size }, style]}
    >
      <View
        style={[
          s.layer,
          s.track,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      />
      {right > 0 ? (
        <Arc
          side="right"
          degrees={right}
          size={size}
          color={t.colors.primaryEdge}
        />
      ) : null}
      {left > 0 ? (
        <Arc
          side="left"
          degrees={left}
          size={size}
          color={t.colors.primaryEdge}
        />
      ) : null}
      <Text
        allowFontScaling={false}
        variant="micro"
        tone="title"
        weight="medium"
      >
        {`${now}/${max}`}
      </Text>
    </View>
  );
}
