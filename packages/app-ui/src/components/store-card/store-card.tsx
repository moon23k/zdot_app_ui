import { View, type StyleProp, type ViewStyle } from 'react-native';
import { CheckGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { SiteThumb } from '../site-card/site-thumb';
import { Text } from '../text/text';

export type StoreCardProps = {
  image?: string | null;
  name: string;
  address?: string;
  summary?: string;
  count?: number;
  countLabel?: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const THUMB_WIDTH = 92;
const THUMB_HEIGHT = 62;
const THUMB_RADIUS = 10;
const EDGE = 1.5;
const CHECK = 24;
const CHECK_ICON = 14;
const SUMMARY_TOP = 6;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    padding: t.space[3] - EDGE,
    borderRadius: t.radius.xl,
    borderWidth: EDGE,
    borderColor: 'transparent',
    backgroundColor: t.colors.surface,
  },
  on: { borderColor: t.colors.primary },
  text: { flex: 1, minWidth: 0 },
  name: { ...t.typography.body, fontWeight: '500', color: t.colors.title },
  address: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  summary: {
    ...t.typography.eyebrow,
    marginTop: SUMMARY_TOP,
    fontWeight: '400',
    color: t.colors.mutedForeground,
  },
  count: { fontWeight: '600', color: t.colors.primary },
  zero: { fontWeight: '600', color: t.colors.faint },
  check: {
    width: CHECK,
    height: CHECK,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
}));

export function StoreCard({
  image,
  name,
  address,
  summary,
  count,
  countLabel = '할 일',
  selected = false,
  onPress,
  style,
}: StoreCardProps) {
  const t = useTheme();
  const s = useStyles();
  const hasCount = count !== undefined;
  const line = summary || hasCount;
  return (
    <PressableBase
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={[name, address, summary].filter(Boolean).join(', ')}
      feedback="surface"
      onPress={onPress}
      style={[s.root, selected && s.on, style]}
    >
      <SiteThumb
        uri={image}
        width={THUMB_WIDTH}
        height={THUMB_HEIGHT}
        radius={THUMB_RADIUS}
      />
      <View style={s.text}>
        <Text numberOfLines={1} style={s.name}>
          {name}
        </Text>
        {address ? (
          <Text numberOfLines={1} style={s.address}>
            {address}
          </Text>
        ) : null}
        {line ? (
          <Text numberOfLines={1} style={s.summary}>
            {summary ?? ''}
            {summary && hasCount ? ' · ' : ''}
            {hasCount ? `${countLabel} ` : ''}
            {hasCount ? (
              <Text style={count > 0 ? s.count : s.zero}>{String(count)}</Text>
            ) : null}
          </Text>
        ) : null}
      </View>
      {selected ? (
        <View style={s.check}>
          <CheckGlyph size={CHECK_ICON} color={t.colors.primaryForeground} />
        </View>
      ) : null}
    </PressableBase>
  );
}
