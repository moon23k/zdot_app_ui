import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph, CloseGlyph } from '../../internal/glyphs';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Face } from '../face/face';
import { Text } from '../text/text';

export type MemberRowProps = {
  name: string;
  caption?: string;
  face?: { name?: string; uri?: string | null } | null;
  me?: string;
  role?: string;
  onRolePress?: () => void;
  action?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const ROW_Y = 11;
const ROW_X = 18;
const CHIP_HEIGHT = 30;
const CHIP_X = 10;
const CHEVRON = 14;
const CLOSE = 18;
const CLOSE_BOX = 32;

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
  name: { ...t.typography.body, fontWeight: '600', color: t.colors.title },
  me: { fontWeight: '400', color: t.colors.faint },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  role: {
    ...t.typography.label,
    paddingRight: CHIP_X,
    color: t.colors.mutedForeground,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] / 2,
    height: CHIP_HEIGHT,
    paddingHorizontal: CHIP_X,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  chipLabel: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.mutedForeground,
  },
  down: { transform: [{ rotate: '90deg' }] },
  close: {
    width: CLOSE_BOX,
    height: CLOSE_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function MemberRow({
  name,
  caption,
  face,
  me,
  role,
  onRolePress,
  action,
  onDismiss,
  dismissLabel = '취소',
  style,
}: MemberRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1] + t.space[1] / 2);
  return (
    <View style={[s.row, flush && s.flush, style]}>
      <Face name={face?.name ?? null} uri={face?.uri} seed={face?.name} />
      <View style={s.text}>
        <Text numberOfLines={1} style={s.name}>
          {name}
          {me ? <Text style={s.me}>{` ${me}`}</Text> : null}
        </Text>
        {caption ? (
          <Text numberOfLines={1} style={s.caption}>
            {caption}
          </Text>
        ) : null}
      </View>
      {role && onRolePress ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${name} 역할, ${role}`}
          touchHeight={CHIP_HEIGHT}
          feedback="small"
          onPress={onRolePress}
          style={s.chip}
        >
          <Text style={s.chipLabel}>{role}</Text>
          <View style={s.down}>
            <ChevronGlyph size={CHEVRON} color={t.colors.mutedForeground} />
          </View>
        </PressableBase>
      ) : null}
      {role && !onRolePress ? <Text style={s.role}>{role}</Text> : null}
      {action}
      {onDismiss ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${name} ${dismissLabel}`}
          touchHeight={CLOSE_BOX}
          feedback="small"
          onPress={onDismiss}
          style={s.close}
        >
          <CloseGlyph size={CLOSE} color={t.colors.faint} />
        </PressableBase>
      ) : null}
    </View>
  );
}
