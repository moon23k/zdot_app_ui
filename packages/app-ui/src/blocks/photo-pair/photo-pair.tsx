import { useId, useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Defs,
  FeGaussianBlur,
  Filter,
  G,
  Image as SvgImage,
  LinearGradient,
  Mask,
  Rect,
  Stop,
} from 'react-native-svg';
import { LogoTile } from '../../components/logo-tile/logo-tile';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoPairSide = {
  name: string;
  photo?: string | null;
  logo?: string | null;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export type PhotoPairLine = {
  label: string;
  dot?: 'primary' | 'muted';
};

export type PhotoPairProps = {
  left: PhotoPairSide;
  right: PhotoPairSide;
  title: string;
  overline?: PhotoPairLine;
  caption?: PhotoPairLine;
  joined?: boolean;
  backdrop?: boolean;
  headerInset?: number;
  style?: StyleProp<ViewStyle>;
};

const CARD_W = 132;
const CARD_H = 170;
const STAGE = 196;
const TILE = 40;
const DUO = 46;
const DUO_OVERLAP = 8;
const DUO_TOP = 128;
const BLUR = 40;
const BLEED = 0.1;
const BLEND_FROM = 0.35;
const BLEND_TO = 0.65;
const FADE_FROM = 0.55;
const SHADE = 0.16;
const SHADE_TO = 0.4;
const DOT = 6;

type Place = { x: number; y: number; turn: number };

const SPREAD: Record<'apart' | 'joined', [Place, Place]> = {
  apart: [
    { x: -127, y: 0, turn: -7 },
    { x: -5, y: 6, turn: 6 },
  ],
  joined: [
    { x: -111, y: 0, turn: -4 },
    { x: -21, y: 6, turn: 4 },
  ],
};

const useStyles = makeStyles((t) => ({
  root: { paddingBottom: t.space[5] },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: t.colors.background,
  },
  stage: { height: STAGE },
  card: {
    position: 'absolute',
    left: '50%',
    width: CARD_W,
    height: CARD_H,
    padding: t.lineWidth.selected + t.lineWidth.hairline,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  photo: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: t.radius.xl - t.lineWidth.selected - t.lineWidth.hairline,
    backgroundColor: t.colors.tile,
  },
  image: { width: '100%', height: '100%' },
  tile: {
    position: 'absolute',
    left: t.space[2] + t.space[1] / 2,
    bottom: t.space[2] + t.space[1] / 2,
  },
  duo: {
    position: 'absolute',
    top: DUO_TOP,
    left: '50%',
    marginLeft:
      -(DUO * 2 - DUO_OVERLAP) / 2 -
      t.space[1] -
      t.space[1] / 2 -
      t.lineWidth.selected,
    flexDirection: 'row',
    padding: t.space[1] + t.space[1] / 2,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primaryEdge,
  },
  duoNext: { marginLeft: -DUO_OVERLAP },
  text: {
    alignItems: 'center',
    gap: t.space[1] / 2,
    paddingHorizontal: t.layout.screenX,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  dot: { width: DOT, height: DOT, borderRadius: t.radius.full },
  primary: { backgroundColor: t.colors.primaryEdge },
  muted: { backgroundColor: t.colors.faint },
}));

function Backdrop({
  left,
  right,
}: {
  left: string | null;
  right: string | null;
}) {
  const t = useTheme();
  const s = useStyles();
  const id = useId().replace(/:/g, '');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const first = left ?? right;
  const second = right ?? left;
  const bleed = size.width * BLEED;
  const layer = {
    x: -bleed,
    y: -bleed,
    width: size.width + bleed * 2,
    height: size.height + bleed * 2,
    preserveAspectRatio: 'xMidYMid slice',
    filter: `url(#${id}b)`,
  } as const;
  return (
    <View
      testID="photo-pair-backdrop"
      pointerEvents="none"
      style={s.backdrop}
      onLayout={(e) =>
        setSize({
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        })
      }
    >
      {size.height > 0 && first && second ? (
        <Svg width={size.width} height={size.height}>
          <Defs>
            <Filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%">
              <FeGaussianBlur stdDeviation={BLUR} />
            </Filter>
            <LinearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
              <Stop
                offset={BLEND_FROM}
                stopColor={t.colors.surface}
                stopOpacity={0}
              />
              <Stop
                offset={BLEND_TO}
                stopColor={t.colors.surface}
                stopOpacity={1}
              />
            </LinearGradient>
            <Mask id={`${id}m`}>
              <Rect
                width={size.width}
                height={size.height}
                fill={`url(#${id}h)`}
              />
            </Mask>
            <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset={0} stopColor={t.colors.point} stopOpacity={SHADE} />
              <Stop
                offset={SHADE_TO}
                stopColor={t.colors.point}
                stopOpacity={0}
              />
            </LinearGradient>
            <LinearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
              <Stop
                offset={FADE_FROM}
                stopColor={t.colors.background}
                stopOpacity={0}
              />
              <Stop
                offset={1}
                stopColor={t.colors.background}
                stopOpacity={1}
              />
            </LinearGradient>
          </Defs>
          <SvgImage href={{ uri: first }} {...layer} />
          <G mask={`url(#${id}m)`}>
            <SvgImage href={{ uri: second }} {...layer} />
          </G>
          <Rect width={size.width} height={size.height} fill={`url(#${id}s)`} />
          <Rect width={size.width} height={size.height} fill={`url(#${id}f)`} />
        </Svg>
      ) : null}
    </View>
  );
}

function Card({
  side,
  place,
  tile,
  testID,
}: {
  side: PhotoPairSide;
  place: Place;
  tile: boolean;
  testID: string;
}) {
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = side.photo && failed !== side.photo ? side.photo : null;
  const frame = [
    s.card,
    {
      top: place.y,
      marginLeft: place.x,
      transform: [{ rotate: `${place.turn}deg` }],
    },
  ];
  const body = (
    <>
      <View style={s.photo}>
        {shown ? (
          <Image
            source={{ uri: shown }}
            resizeMode="cover"
            style={s.image}
            onError={() => setFailed(shown)}
          />
        ) : null}
      </View>
      {tile ? <LogoTile uri={side.logo} size={TILE} style={s.tile} /> : null}
    </>
  );
  if (side.onPress) {
    return (
      <PressableBase
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={side.accessibilityLabel ?? side.name}
        feedback="small"
        onPress={side.onPress}
        style={frame}
      >
        {body}
      </PressableBase>
    );
  }
  return (
    <View testID={testID} accessible={false} style={frame}>
      {body}
    </View>
  );
}

function Line({ line, testID }: { line: PhotoPairLine; testID: string }) {
  const s = useStyles();
  return (
    <View testID={testID} style={s.line}>
      {line.dot ? <View style={[s.dot, s[line.dot]]} /> : null}
      <Text variant="label" tone="muted" numberOfLines={1}>
        {line.label}
      </Text>
    </View>
  );
}

export function PhotoPair({
  left,
  right,
  title,
  overline,
  caption,
  joined = false,
  backdrop = false,
  headerInset,
  style,
}: PhotoPairProps) {
  const t = useTheme();
  const s = useStyles();
  const [from, to] = SPREAD[joined ? 'joined' : 'apart'];
  const photos = backdrop && !!(left.photo || right.photo);
  const top = headerInset === undefined ? 0 : headerInset + t.headerHeight;
  return (
    <View style={[s.root, { paddingTop: top }, style]}>
      {photos ? (
        <Backdrop left={left.photo ?? null} right={right.photo ?? null} />
      ) : null}
      <View style={s.stage}>
        <Card
          side={left}
          place={from}
          tile={!joined}
          testID="photo-pair-left"
        />
        <Card
          side={right}
          place={to}
          tile={!joined}
          testID="photo-pair-right"
        />
        {joined ? (
          <View testID="photo-pair-ring" style={s.duo}>
            <LogoTile uri={left.logo} size={DUO} />
            <LogoTile uri={right.logo} size={DUO} style={s.duoNext} />
          </View>
        ) : null}
      </View>
      <View style={s.text}>
        {overline ? (
          <Line line={overline} testID="photo-pair-overline" />
        ) : null}
        <Text
          variant="title"
          weight="strong"
          tone="title"
          numberOfLines={1}
          accessibilityRole="header"
        >
          {title}
        </Text>
        {caption ? <Line line={caption} testID="photo-pair-caption" /> : null}
      </View>
    </View>
  );
}
