import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { ChevronGlyph, StarFillGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type DeskRowProps = {
  name: string;
  title: string;
  image?: string | null;
  time?: string;
  due?: string;
  preview?: string;
  draft?: boolean;
  draftLabel?: string;
  rating?: number;
  unread?: boolean;
  divider?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type BundleRowProps = {
  title: string;
  summary?: string;
  count?: number;
  lead?: ReactNode;
  divider?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type DeskRowLoadingProps = {
  loading: true;
  time?: boolean;
  preview?: boolean;
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type BundleRowLoadingProps = {
  loading: true;
  title?: string;
  summary?: boolean;
  count?: boolean;
  lead?: ReactNode;
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 52;
const DOT = 8;
const STAR = 14;
const MAX = 5;
const LINE_GAP = 1;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    gap: t.space[3],
    paddingLeft: t.space[3],
    paddingRight: t.space[4],
    paddingTop: t.space[3],
    backgroundColor: t.colors.surface,
  },
  dotCol: {
    width: DOT,
    alignItems: 'center',
    paddingTop: (THUMB - DOT) / 2,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: t.colors.primaryEdge,
  },
  thumb: { width: THUMB },
  body: {
    flex: 1,
    minWidth: 0,
    paddingBottom: t.space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.line,
  },
  bundleBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingTop: t.space[1],
  },
  plain: { borderBottomWidth: 0 },
  grow: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  name: { flex: 1 },
  bundleName: { flex: 0 },
  title: { marginTop: LINE_GAP },
  previewLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginTop: LINE_GAP,
  },
  stars: { flexDirection: 'row' },
  preview: { flex: 1 },
  chevronSpace: { width: t.iconSize.sm, height: t.iconSize.sm },
  fit: { maxWidth: '100%' },
}));

export function DeskRow(props: DeskRowProps | DeskRowLoadingProps) {
  if ('loading' in props) return <DeskRowLoading {...props} />;
  return <DeskRowContent {...props} />;
}

export function BundleRow(props: BundleRowProps | BundleRowLoadingProps) {
  if ('loading' in props) return <BundleRowLoading {...props} />;
  return <BundleRowContent {...props} />;
}

function DeskRowLoading({
  time = false,
  preview = false,
  divider = true,
  style,
}: DeskRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.dotCol} />
      <Skeleton
        shape="media"
        width={THUMB}
        radius={t.radius.lg + t.space[1] / 2}
      />
      <View style={[s.body, !divider && s.plain]}>
        <View style={s.head}>
          <View style={s.name}>
            <SkeletonText variant="bodyLg" span="mid" style={s.fit} />
          </View>
          {time ? <SkeletonText variant="eyebrow" span="short" /> : null}
        </View>
        <SkeletonText span="long" style={[s.fit, s.title]} />
        {preview ? (
          <View style={s.previewLine}>
            <SkeletonText variant="label" span="mid" style={s.fit} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function BundleRowLoading({
  title,
  summary = false,
  count = false,
  lead,
  divider = true,
  style,
}: BundleRowLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View style={s.dotCol} />
      {lead ?? <AiMark size={THUMB} />}
      <View style={[s.body, s.bundleBody, !divider && s.plain]}>
        <View style={s.grow}>
          {title ? (
            <Text
              numberOfLines={1}
              variant="bodyLg"
              tone="title"
              weight="regular"
              style={[s.name, s.bundleName]}
            >
              {title}
            </Text>
          ) : (
            <SkeletonText variant="bodyLg" span="long" style={s.fit} />
          )}
          {summary ? (
            <SkeletonText variant="label" span="mid" style={s.fit} />
          ) : null}
        </View>
        {count ? <SkeletonText variant="label" span="short" /> : null}
        <View style={s.chevronSpace} />
      </View>
    </View>
  );
}

function DeskRowContent({
  name,
  title,
  image,
  time,
  due,
  preview,
  draft = false,
  draftLabel = 'AI 초안',
  rating,
  unread = false,
  divider = true,
  onPress,
  style,
}: DeskRowProps) {
  const t = useTheme();
  const s = useStyles();
  const stars =
    rating === undefined ? 0 : Math.max(0, Math.min(MAX, Math.round(rating)));
  const label = [
    name,
    due ?? time,
    title,
    stars > 0 ? `별 ${stars}개` : null,
    preview ? (draft ? `${draftLabel} ${preview}` : preview) : null,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="row"
      onPress={onPress}
      style={[s.root, style]}
    >
      <View style={s.dotCol}>{unread ? <View style={s.dot} /> : null}</View>
      <Photo
        source={{ uri: image ?? '' }}
        seed={name}
        radius={t.radius.lg + t.space[1] / 2}
        style={s.thumb}
      />
      <View style={[s.body, !divider && s.plain]}>
        <View style={s.head}>
          <Text
            numberOfLines={1}
            variant="bodyLg"
            tone="title"
            weight="regular"
            style={s.name}
          >
            {name}
          </Text>
          {due || time ? (
            <Text
              variant="eyebrow"
              tone={due ? 'primary' : 'muted'}
              weight={due ? 'medium' : 'regular'}
            >
              {due ?? time}
            </Text>
          ) : null}
        </View>
        <Text numberOfLines={1} style={s.title}>
          {title}
        </Text>
        {preview || stars > 0 ? (
          <View style={s.previewLine}>
            {stars > 0 ? (
              <View style={s.stars}>
                {Array.from({ length: stars }).map((_, i) => (
                  <StarFillGlyph
                    key={i}
                    color={t.colors.mutedForeground}
                    size={STAR}
                  />
                ))}
              </View>
            ) : null}
            {preview ? (
              <Text
                numberOfLines={1}
                variant="label"
                tone="muted"
                style={s.preview}
              >
                {draft ? (
                  <Text variant="label" tone="primary" weight="medium">
                    {`${draftLabel} `}
                  </Text>
                ) : null}
                {preview}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </PressableBase>
  );
}

function BundleRowContent({
  title,
  summary,
  count,
  lead,
  divider = true,
  onPress,
  style,
}: BundleRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={[
        title,
        summary,
        count === undefined ? null : `${count}건`,
      ]
        .filter(Boolean)
        .join(', ')}
      feedback="row"
      onPress={onPress}
      style={[s.root, style]}
    >
      <View style={s.dotCol} />
      {lead ?? <AiMark size={THUMB} />}
      <View style={[s.body, s.bundleBody, !divider && s.plain]}>
        <View style={s.grow}>
          <Text
            numberOfLines={1}
            variant="bodyLg"
            tone="title"
            weight="regular"
            style={[s.name, s.bundleName]}
          >
            {title}
          </Text>
          {summary ? (
            <Text
              numberOfLines={1}
              variant="label"
              tone="muted"
              style={[s.preview, s.bundleName]}
            >
              {summary}
            </Text>
          ) : null}
        </View>
        {count === undefined ? null : (
          <Text variant="label" tone="muted">
            {String(count)}
          </Text>
        )}
        <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
      </View>
    </PressableBase>
  );
}
