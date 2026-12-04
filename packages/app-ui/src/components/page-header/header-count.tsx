import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CountBadge } from '../count-badge/count-badge';

const useStyles = makeStyles((t) => ({
  count: {
    position: 'absolute',
    left: '50%',
    marginLeft: -t.lineWidth.hairline,
  },
}));

export function headerBadgeLabel(
  label: string,
  badge: boolean | number | undefined
) {
  return typeof badge === 'number' && badge >= 1
    ? `${label}, 새 알림 ${Math.floor(badge)}건`
    : label;
}

export function HeaderCount({ count, box }: { count: number; box: number }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <CountBadge
      ring
      count={count}
      testID="header-count"
      style={[s.count, { top: (box - t.iconSize.lg) / 2 - t.space[2] }]}
    />
  );
}
