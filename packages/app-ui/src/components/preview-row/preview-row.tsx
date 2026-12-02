import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Face } from '../face/face';
import { Text } from '../text/text';

export type PreviewRowProps = {
  title: string;
  caption?: string;
  preview?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type SwatchStackProps = {
  colors: readonly string[];
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export type FaceStackItem = { key: string; name?: string; uri?: string | null };

export type FaceStackProps = {
  faces: readonly FaceStackItem[];
  max?: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export type MiniChipProps = {
  children: string;
  style?: StyleProp<ViewStyle>;
};

const ROW_Y = 13;
const ROW_X = 18;
const CHEVRON = 18;
const SWATCH = 18;
const SWATCH_OVERLAP = 5;
const FACE = 26;
const FACE_OVERLAP = 7;
const RING = 2;
const CHIP_HEIGHT = 26;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingVertical: ROW_Y,
    paddingHorizontal: ROW_X,
  },
  flush: { paddingHorizontal: 0 },
  text: { flex: 1, minWidth: 0 },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    flexShrink: 1,
  },
  stack: { flexDirection: 'row', alignItems: 'center' },
  swatch: {
    borderRadius: t.radius.full,
    borderWidth: RING,
    borderColor: t.colors.surface,
  },
  swatchOverlap: { marginLeft: -SWATCH_OVERLAP - RING },
  faceOverlap: { marginLeft: -FACE_OVERLAP - RING },
  chip: {
    height: CHIP_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.md,
    backgroundColor: t.colors.background,
  },
  chipLabel: { letterSpacing: 0 },
}));

export function PreviewRow({
  title,
  caption,
  preview,
  onPress,
  style,
}: PreviewRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={caption ? `${title}, ${caption}` : title}
      feedback="row"
      onPress={onPress}
      style={[s.row, flush && s.flush, style]}
    >
      <View style={s.text}>
        <Text numberOfLines={1} tone="title">
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            tone="muted"
            weight="regular"
          >
            {caption}
          </Text>
        ) : null}
      </View>
      {preview ? <View style={s.preview}>{preview}</View> : null}
      {onPress ? <ChevronGlyph size={CHEVRON} color={t.icon.muted} /> : null}
    </PressableBase>
  );
}

export function SwatchStack({
  colors,
  size = SWATCH,
  style,
}: SwatchStackProps) {
  const s = useStyles();
  return (
    <View style={[s.stack, style]}>
      {colors.map((color, i) => (
        <View
          key={`${color}-${i}`}
          style={[
            s.swatch,
            i > 0 && s.swatchOverlap,
            {
              width: size + RING * 2,
              height: size + RING * 2,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function FaceStack({
  faces,
  max = 3,
  size = FACE,
  style,
}: FaceStackProps) {
  const s = useStyles();
  return (
    <View style={[s.stack, style]}>
      {faces.slice(0, max).map((face, i) => (
        <Face
          key={face.key}
          name={face.name}
          uri={face.uri}
          size={size + RING * 2}
          ring
          style={i > 0 && s.faceOverlap}
        />
      ))}
    </View>
  );
}

export function MiniChip({ children, style }: MiniChipProps) {
  const s = useStyles();
  return (
    <View style={[s.chip, style]}>
      <Text
        numberOfLines={1}
        variant="caption"
        tone="muted"
        style={s.chipLabel}
      >
        {children}
      </Text>
    </View>
  );
}
