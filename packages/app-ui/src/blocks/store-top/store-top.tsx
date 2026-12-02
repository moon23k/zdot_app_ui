import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { IconButton } from '../../components/icon-button/icon-button';
import { Photo } from '../../components/photo/photo';
import { ChevronGlyph, ClockGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StoreTopAction = {
  icon: IconSlot;
  label: string;
  dot?: boolean;
  onPress: () => void;
};

export type StoreTopCell = {
  key: string;
  icon: IconSlot;
  label: string;
  count: number;
  urgent?: number;
  onPress?: () => void;
};

export type StoreTopProps = {
  name: string;
  logo?: string | null;
  status?: { label: string; live: boolean };
  onSwitch?: () => void;
  actions?: readonly StoreTopAction[];
  cells: readonly StoreTopCell[];
  topInset?: number;
  style?: StyleProp<ViewStyle>;
};

const LOGO = 40;
const LIVE = 6;
const CELL_ICON = 14;
const URGENT_ICON = 12;

const useStyles = makeStyles((t) => ({
  root: {
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[4],
    gap: t.space[4],
    backgroundColor: t.colors.surface,
    borderBottomLeftRadius: t.radius.xl,
    borderBottomRightRadius: t.radius.xl,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  logo: {
    width: LOGO,
    height: LOGO,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
    overflow: 'hidden',
  },
  photo: { width: LOGO, height: LOGO },
  body: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] / 2 },
  name: { flexShrink: 1 },
  chevron: { transform: [{ rotate: '90deg' }] },
  status: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  dot: { width: LIVE, height: LIVE, borderRadius: t.radius.full },
  actions: { flexDirection: 'row', gap: t.space[2] },
  cells: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: t.space[1] / 2 },
  divider: { borderLeftWidth: 1, borderLeftColor: t.colors.muted },
  key: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  urgent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] / 2,
    minHeight: t.typography.caption.lineHeight,
  },
}));

export function StoreTop({
  name,
  logo,
  status,
  onSwitch,
  actions = [],
  cells,
  topInset = 0,
  style,
}: StoreTopProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, { paddingTop: topInset + t.space[3] }, style]}>
      <View style={s.head}>
        <View style={s.logo}>
          {logo ? (
            <Photo source={{ uri: logo }} style={s.photo} />
          ) : (
            <Text variant="bodyLg" tone="title" weight="medium">
              {name.slice(0, 1)}
            </Text>
          )}
        </View>
        <View style={s.body}>
          <PressableBase
            onPress={onSwitch}
            accessibilityLabel={name}
            feedback="row"
            style={s.nameRow}
          >
            <Text
              variant="bodyLg"
              tone="title"
              weight="medium"
              numberOfLines={1}
              style={s.name}
            >
              {name}
            </Text>
            {onSwitch ? (
              <View style={s.chevron}>
                <ChevronGlyph color={t.icon.default} size={t.iconSize.sm} />
              </View>
            ) : null}
          </PressableBase>
          {status ? (
            <View style={s.status}>
              <View
                style={[
                  s.dot,
                  {
                    backgroundColor: status.live
                      ? t.colors.success
                      : t.colors.input,
                  },
                ]}
              />
              <Text variant="caption" tone="muted">
                {status.label}
              </Text>
            </View>
          ) : null}
        </View>
        {actions.length ? (
          <View style={s.actions}>
            {actions.map((action) => (
              <IconButton
                key={action.label}
                icon={action.icon}
                accessibilityLabel={action.label}
                dot={action.dot}
                onPress={action.onPress}
              />
            ))}
          </View>
        ) : null}
      </View>
      <View style={s.cells}>
        {cells.map((cell, i) => (
          <PressableBase
            key={cell.key}
            onPress={cell.onPress}
            accessibilityLabel={`${cell.label} ${cell.count}`}
            feedback="row"
            style={[s.cell, i > 0 && s.divider]}
          >
            <View style={s.key}>
              {renderIcon(cell.icon, {
                color: t.icon.default,
                size: CELL_ICON,
              })}
              <Text variant="eyebrow" tone="muted" weight="regular">
                {cell.label}
              </Text>
            </View>
            <Text
              variant="display"
              tone={cell.count === 0 ? 'disabled' : 'primary'}
            >
              {cell.count}
            </Text>
            <View style={s.urgent}>
              {cell.urgent ? (
                <>
                  <ClockGlyph color={t.colors.warningText} size={URGENT_ICON} />
                  <Text variant="caption" tone="warning" weight="medium">
                    {cell.urgent}
                  </Text>
                </>
              ) : null}
            </View>
          </PressableBase>
        ))}
      </View>
    </View>
  );
}
