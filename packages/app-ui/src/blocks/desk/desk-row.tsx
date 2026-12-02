import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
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
  name: {
    ...t.typography.bodyLg,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.title,
    flex: 1,
  },
  bundleName: { flex: 0 },
  time: {
    ...t.typography.eyebrow,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.mutedForeground,
  },
  due: { fontWeight: t.weight.medium, color: t.colors.primary },
  title: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
    marginTop: LINE_GAP,
  },
  previewLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginTop: LINE_GAP,
  },
  stars: { flexDirection: 'row' },
  preview: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
    flex: 1,
  },
  draft: { fontWeight: t.weight.medium, color: t.colors.primary },
  count: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
}));

export function DeskRow({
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
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.name}
          >
            {name}
          </Text>
          {due || time ? (
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              style={[s.time, !!due && s.due]}
            >
              {due ?? time}
            </Text>
          ) : null}
        </View>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.title}
        >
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
                maxFontSizeMultiplier={t.maxFontScale}
                style={s.preview}
              >
                {draft ? <Text style={s.draft}>{`${draftLabel} `}</Text> : null}
                {preview}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </PressableBase>
  );
}

export function BundleRow({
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
            maxFontSizeMultiplier={t.maxFontScale}
            style={[s.name, s.bundleName]}
          >
            {title}
          </Text>
          {summary ? (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={t.maxFontScale}
              style={[s.preview, s.bundleName]}
            >
              {summary}
            </Text>
          ) : null}
        </View>
        {count === undefined ? null : (
          <Text maxFontSizeMultiplier={t.maxFontScale} style={s.count}>
            {String(count)}
          </Text>
        )}
        <ChevronGlyph color={t.colors.arcMuted} size={t.iconSize.sm} />
      </View>
    </PressableBase>
  );
}
