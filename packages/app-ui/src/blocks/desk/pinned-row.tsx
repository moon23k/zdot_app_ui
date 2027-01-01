import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PinnedRowProps = {
  title: string;
  caption?: string;
  image?: string | null;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type PinnedRowLoadingProps = {
  loading: true;
  image?: boolean;
  caption?: boolean;
  chevron?: boolean;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 36;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[2] + t.space[1] / 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.line,
    backgroundColor: t.colors.background,
  },
  thumb: { width: THUMB },
  body: { flex: 1, minWidth: 0 },
  caption: { letterSpacing: 0 },
  chevronSpace: { width: t.iconFixed.rowEnd, height: t.iconFixed.rowEnd },
  fit: { maxWidth: '100%' },
}));

export function PinnedRow(props: PinnedRowProps | PinnedRowLoadingProps) {
  if ('loading' in props) return <PinnedRowLoading {...props} />;
  return <PinnedRowContent {...props} />;
}

function PinnedRowLoading({
  image = false,
  caption = false,
  chevron = false,
  style,
}: PinnedRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {image ? (
        <Skeleton shape="media" width={THUMB} radius={t.radius.md} />
      ) : null}
      <View style={s.body}>
        <SkeletonText variant="label" span="long" style={s.fit} />
        {caption ? (
          <SkeletonText variant="caption" span="short" style={s.fit} />
        ) : null}
      </View>
      {chevron ? <View style={s.chevronSpace} /> : null}
    </View>
  );
}

function PinnedRowContent({
  title,
  caption,
  image,
  onPress,
  style,
}: PinnedRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[title, caption].filter(Boolean).join(', ')}
      feedback="row"
      onPress={onPress}
      disabled={!onPress}
      disabledStyle={{}}
      style={[s.root, style]}
    >
      {image !== undefined ? (
        <Photo
          source={{ uri: image ?? '' }}
          seed={title}
          radius={t.radius.md}
          style={s.thumb}
        />
      ) : null}
      <View style={s.body}>
        <Text numberOfLines={1} variant="label" tone="title" weight="regular">
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="caption"
            tone="muted"
            style={s.caption}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      {onPress ? (
        <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
      ) : null}
    </PressableBase>
  );
}
