import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { PaletteBands } from './palette-bands';

export type LogoShape = 'lockup' | 'emblem' | 'wordmark';
export type LogoStage = 'color' | 'outline' | 'done';

const OUTLINE_AFTER = 900;
const OUTLINE_STEP = 450;
const REVEAL_STEP = 220;
const BOX = 100;

const useStyles = makeStyles((t) => ({
  fill: { flex: 1, alignSelf: 'stretch' },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[3] },
  image: { width: '100%', height: '100%' },
}));

export function useLogoStage(pending: boolean, index: number): LogoStage {
  const [stage, setStage] = useState<LogoStage>(pending ? 'color' : 'done');
  useEffect(() => {
    if (pending) {
      setStage('color');
      const id = setTimeout(
        () => setStage('outline'),
        OUTLINE_AFTER + index * OUTLINE_STEP
      );
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setStage('done'), index * REVEAL_STEP);
    return () => clearTimeout(id);
  }, [pending, index]);
  return stage;
}

function Outline({ shape, color }: { shape: LogoShape; color: string }) {
  const t = useTheme();
  const stroke = t.lineWidth.selected;
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${BOX} ${BOX}`}>
      {shape === 'emblem' ? (
        <>
          <Path
            d="M50 12 L84 30 L84 62 Q84 80 50 90 Q16 80 16 62 L16 30 Z"
            stroke={color}
            strokeWidth={stroke}
            fill="none"
          />
          <Line
            x1={30}
            y1={52}
            x2={70}
            y2={52}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line
            x1={36}
            y1={62}
            x2={64}
            y2={62}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </>
      ) : shape === 'wordmark' ? (
        <>
          <Rect
            x={14}
            y={40}
            width={72}
            height={14}
            rx={7}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
          />
          <Line
            x1={30}
            y1={66}
            x2={70}
            y2={66}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Circle
            cx={50}
            cy={38}
            r={20}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
          />
          <Line
            x1={24}
            y1={72}
            x2={76}
            y2={72}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line
            x1={34}
            y1={82}
            x2={66}
            y2={82}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </>
      )}
    </Svg>
  );
}

export type LogoArtProps = {
  stage: LogoStage;
  uri?: string;
  palette: readonly string[];
  shape: LogoShape;
};

export function LogoArt({ stage, uri, palette, shape }: LogoArtProps) {
  const t = useTheme();
  const s = useStyles();
  if (stage === 'done' && uri) {
    return (
      <Animated.View
        key="done"
        entering={FadeIn.duration(t.motion.duration.xlong)}
        style={s.pad}
      >
        <Image source={{ uri }} resizeMode="contain" style={s.image} />
      </Animated.View>
    );
  }
  if (stage === 'outline') {
    return (
      <Animated.View
        key="outline"
        entering={FadeIn.duration(t.motion.duration.xlong)}
        style={s.pad}
      >
        <Outline shape={shape} color={palette[0] ?? t.colors.title} />
      </Animated.View>
    );
  }
  return (
    <View style={s.pad}>
      <PaletteBands colors={palette.length ? palette : [t.colors.muted]} />
    </View>
  );
}
