import type { ReactNode } from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text as RNText,
  View,
  type ImageSourcePropType,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { weight } from '../theme/base';

export type StoreSampleScene = 'space' | 'mood' | 'depth';

export type StoreSampleLook = {
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  radiusSm: number;
  radiusMd: number;
  radiusLg: number;
  button: 'square' | 'rounded' | 'pill';
  gutter: number;
  sectionGap: number;
  autoplay: boolean;
  photoRatio: number;
  tracking: number;
  scale: number;
  weight: 500 | 600 | 700;
  area: 0 | 1 | 2;
  serif: boolean;
  depth: number;
};

export type StoreSampleCopy = {
  store: string;
  headline: string;
  hero: string;
  section: string;
  more: string;
  notice: string;
  add: string;
};

export type StoreSampleProps = {
  scene: StoreSampleScene;
  look: StoreSampleLook;
  photos: readonly ImageSourcePropType[];
  hero: ImageSourcePropType;
  copy: StoreSampleCopy;
  width: number;
  height: number;
  fontFamily?: string;
  serifFamily?: string;
  cutout?: boolean;
};

const BASE = 390;
const PAD = 20;
const BAR = 56;
const LABEL = 8;
const EDGE = 0.14;
const EDGE_END = 0.7;
const BLUR = 26;
const DROP = 0.28;
const THUMB = 84;

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
  row: { flexDirection: 'row' },
  center: { alignItems: 'center', justifyContent: 'center' },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fill: { flex: 1 },
  strong: { fontWeight: weight.strong },
  bold: { fontWeight: weight.strong },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  clip: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  inset: { width: '76%', height: '76%' },
});

const serifDefault = Platform.select({
  ios: 'NanumMyeongjo',
  android: 'NanumMyeongjo',
  default: "'Nanum Myeongjo', 'Noto Serif KR', serif",
});

function Glyph({ d, size, color }: { d: string; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={d}
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const MENU = 'M4 8h16M4 16h16';
const BAG = 'M5 8h14l1 12H4zM9 8a3 3 0 016 0';
const HEART =
  'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.2a4.2 4.2 0 017.5 2.6C19.5 15.4 12 20 12 20z';

function Shot({
  source,
  box,
  tone,
  cutout,
}: {
  source: ImageSourcePropType | undefined;
  box: ViewStyle;
  tone: string;
  cutout: boolean;
}) {
  if (!source) return <View style={[box, { backgroundColor: tone }]} />;
  return cutout ? (
    <View style={[styles.clip, box, { backgroundColor: tone }]}>
      <Image source={source} resizeMode="contain" style={styles.inset} />
    </View>
  ) : (
    <Image
      source={source}
      resizeMode="cover"
      style={[box as never, { backgroundColor: tone }]}
    />
  );
}

function alpha(hex: string, a: number) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function StoreSample({
  scene,
  look,
  photos,
  hero,
  copy,
  width,
  height,
  fontFamily,
  serifFamily = serifDefault,
  cutout = false,
}: StoreSampleProps) {
  const k = width / BASE;
  const px = (n: number) => n * k;
  const tall = height / k;
  const inner = BASE - PAD * 2;
  const cell = (inner - look.gutter) / 2;
  const family = look.serif ? serifFamily : fontFamily;
  const hint = alpha(look.muted, 0.16);
  const round = (h: number) =>
    look.button === 'pill'
      ? h / 2
      : look.button === 'square'
        ? look.radiusSm
        : look.radiusMd;
  const title = (size: number): TextStyle => ({
    fontFamily: family,
    fontSize: px(size),
    lineHeight: px(size + 10),
    letterSpacing: px(size * look.tracking),
    fontWeight: String(look.weight) as TextStyle['fontWeight'],
    color: look.text,
  });
  const photo = (i: number, w: number, h: number, radius = look.radiusLg) => (
    <Shot
      key={i}
      source={photos[i % Math.max(1, photos.length)]}
      box={{ width: px(w), height: px(h), borderRadius: px(radius) }}
      tone={look.surfaceAlt}
      cutout={cutout}
    />
  );
  const line = (w: number, key?: number) => (
    <View
      key={key}
      style={{
        width: px(w),
        height: px(LABEL),
        borderRadius: px(LABEL / 2),
        backgroundColor: hint,
      }}
    />
  );
  const button = (label: string, h: number, size: number) => (
    <View
      style={[
        styles.center,
        {
          height: px(h),
          paddingHorizontal: px(22),
          borderRadius: px(round(h)),
          backgroundColor: look.accent,
        },
      ]}
    >
      <RNText
        allowFontScaling={false}
        style={[
          styles.strong,
          { fontFamily, fontSize: px(size), color: look.onAccent },
        ]}
      >
        {label}
      </RNText>
    </View>
  );
  const bar = (
    <View
      style={[styles.between, { height: px(BAR), paddingHorizontal: px(PAD) }]}
    >
      <Glyph d={MENU} size={px(22)} color={look.text} />
      <RNText allowFontScaling={false} style={[title(20), styles.bold]}>
        {copy.store}
      </RNText>
      <Glyph d={BAG} size={px(22)} color={look.text} />
    </View>
  );

  let body: ReactNode;
  if (scene === 'space') {
    const count = Math.max(2, Math.ceil((tall - BAR) / (cell + 30)) * 2);
    body = (
      <>
        {bar}
        <View
          style={[
            styles.wrap,
            {
              paddingHorizontal: px(PAD),
              columnGap: px(look.gutter),
              rowGap: px(look.gutter),
            },
          ]}
        >
          {Array.from({ length: count }, (_, i) => (
            <View key={i} style={{ width: px(cell), gap: px(6) }}>
              {photo(i, cell, cell)}
              {line(cell * 0.7)}
              {line(cell * 0.4)}
            </View>
          ))}
        </View>
      </>
    );
  } else if (scene === 'mood') {
    const h = Math.max(70, tall - PAD * 3 - 56);
    body = (
      <View style={{ padding: px(PAD), gap: px(PAD) }}>
        <Shot
          source={hero}
          box={{
            width: px(inner),
            height: px(h),
            borderRadius: px(look.radiusLg),
          }}
          tone={look.surfaceAlt}
          cutout={cutout}
        />
        <View style={[styles.row, { gap: px(10) }]}>
          <View
            style={[
              styles.center,
              {
                width: px(56),
                height: px(56),
                borderRadius: px(round(56)),
                backgroundColor: look.surfaceAlt,
              },
            ]}
          >
            <Glyph d={HEART} size={px(24)} color={look.text} />
          </View>
          <View style={styles.fill}>{button(copy.add, 56, 17)}</View>
        </View>
      </View>
    );
  } else {
    const d = Math.min(1, Math.max(0, look.depth));
    const edge = Math.max(0, EDGE * (1 - d / EDGE_END));
    const blur = px(d * BLUR);
    const rows = Math.max(1, Math.ceil((tall - BAR) / (THUMB + 38)));
    const card: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      gap: px(14),
      padding: px(12),
      borderRadius: px(look.radiusMd),
      backgroundColor: look.surface,
      boxShadow: [
        edge > 0 ? `0px 0px 0px ${px(1)}px ${alpha(look.text, edge)}` : '',
        `0px ${blur / 3}px ${blur}px ${alpha(look.text, d * DROP)}`,
      ]
        .filter(Boolean)
        .join(', '),
    };
    body = (
      <>
        {bar}
        <View style={{ paddingHorizontal: px(PAD), gap: px(14) }}>
          {Array.from({ length: rows }, (_, i) => (
            <View key={i} style={card}>
              {photo(i, THUMB, THUMB, look.radiusSm)}
              <View style={[styles.fill, { gap: px(8) }]}>
                {line(150)}
                {line(96)}
                {line(64)}
              </View>
            </View>
          ))}
        </View>
      </>
    );
  }
  return (
    <View
      pointerEvents="none"
      style={[
        styles.root,
        {
          width,
          height,
          backgroundColor: scene === 'depth' ? look.surfaceAlt : look.surface,
        },
      ]}
    >
      {body}
    </View>
  );
}
