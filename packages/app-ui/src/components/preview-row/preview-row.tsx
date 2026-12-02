import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type PreviewRowProps = {
  title: string;
  caption?: string;
  preview?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type PreviewRowLoadingProps = {
  loading: true;
  title: string;
  caption?: string | true;
  preview?: 'value' | 'badge' | 'swatches';
  onPress?: () => void;
  chevron?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type SwatchStackProps = {
  colors: readonly string[];
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const ROW_Y = 13;
const ROW_X = 18;
const CHEVRON = 18;
const SWATCH = 18;
const SWATCH_OVERLAP = 5;
const RING = 2;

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
  chevronSpace: { width: CHEVRON, height: CHEVRON },
}));

const STACK = 3;
const SWATCH_SIDE = SWATCH + RING * 2;

export function PreviewRow(props: PreviewRowProps | PreviewRowLoadingProps) {
  if ('loading' in props) return <PreviewRowLoading {...props} />;
  return <PreviewRowContent {...props} />;
}

function PreviewRowLoading({
  title,
  caption,
  preview,
  onPress,
  chevron,
  style,
}: PreviewRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={
        typeof caption === 'string' ? `${title}, ${caption}` : title
      }
      feedback="row"
      onPress={onPress}
      style={[s.row, flush && s.flush, style]}
    >
      <View style={s.text}>
        <Text numberOfLines={1} tone="title">
          {title}
        </Text>
        {caption === true ? (
          <SkeletonText variant="eyebrow" span="mid" />
        ) : caption ? (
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
      {preview ? (
        <View style={s.preview}>
          {preview === 'value' ? (
            <SkeletonText span="short" />
          ) : preview === 'badge' ? (
            <Skeleton shape="badge" />
          ) : (
            <Skeleton
              width={
                SWATCH_SIDE +
                (SWATCH_SIDE - SWATCH_OVERLAP - RING) * (STACK - 1)
              }
              height={SWATCH_SIDE}
              radius={t.radius.full}
            />
          )}
        </View>
      ) : null}
      {(chevron ?? !!onPress) ? <View style={s.chevronSpace} /> : null}
    </PressableBase>
  );
}

function PreviewRowContent({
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
