import { View } from 'react-native';
import { CutBadge, useBadgeCut } from '../../internal/cut-badge';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

const useStyles = makeStyles((t) => ({
  glyph: { width: t.iconSize.lg, height: t.iconSize.lg },
}));

export function headerBadgeLabel(
  label: string,
  badge: boolean | number | undefined
) {
  return typeof badge === 'number' && badge >= 1
    ? `${label}, 새 알림 ${Math.floor(badge)}건`
    : label;
}

export function foldedBadge(
  badges: readonly (boolean | number | undefined)[]
): boolean | number {
  const total = badges.reduce<number>(
    (sum, badge) => (typeof badge === 'number' ? sum + badge : sum),
    0
  );
  return total > 0 ? total : badges.includes(true);
}

export function HeaderGlyph({
  icon,
  color,
  badge,
}: {
  icon: IconSlot;
  color: string;
  badge?: boolean | number;
}) {
  const t = useTheme();
  const s = useStyles();
  const size = t.iconSize.lg;
  const { shape, cut } = useBadgeCut(badge, size);
  return (
    <View style={s.glyph}>
      {renderIcon(icon, { color, size, cut })}
      <CutBadge shape={shape} testID="header-count" dotTestID="header-dot" />
    </View>
  );
}
