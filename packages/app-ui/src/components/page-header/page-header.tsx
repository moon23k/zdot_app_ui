import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';
import { HeaderGlyph, headerBadgeLabel } from './header-count';
import { HeaderMenu } from './nav-header';

export type PageHeaderAction = {
  icon?: IconSlot;
  label: string;
  badge?: boolean | number;
  onPress: () => void;
};

export type PageHeaderProps = {
  title: string;
  action?: PageHeaderAction;
  actions?: readonly PageHeaderAction[];
  topInset?: number;
  caption?: string;
  captionIcon?: IconSlot;
  style?: StyleProp<ViewStyle>;
};

const RIGHT_MAX = 2;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
    minHeight: t.headerHeight,
    paddingHorizontal: t.layout.screenX,
  },
  title: { flexShrink: 1 },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[3],
  },
  captionText: { flexShrink: 1 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -(t.space[2] + t.space[1] / 2),
  },
  icon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    minWidth: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
  },
}));

export type HeaderButtonProps = {
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function HeaderButton({
  label,
  primary,
  disabled,
  onPress,
}: HeaderButtonProps) {
  const s = useStyles();
  return (
    <PressableBase
      onPress={onPress}
      disabled={disabled}
      disabledStyle={{}}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      feedback="small"
      style={s.button}
    >
      <Text
        numberOfLines={1}
        weight="medium"
        tone={disabled ? 'disabled' : primary ? 'primary' : 'muted'}
      >
        {label}
      </Text>
    </PressableBase>
  );
}

export function PageHeaderButton({ action }: { action: PageHeaderAction }) {
  const t = useTheme();
  const s = useStyles();
  if (!action.icon) {
    return <HeaderButton label={action.label} onPress={action.onPress} />;
  }
  return (
    <PressableBase
      onPress={action.onPress}
      accessibilityRole="button"
      accessibilityLabel={headerBadgeLabel(action.label, action.badge)}
      feedback="small"
      touchHeight={t.minTouchSize}
      style={s.icon}
    >
      <HeaderGlyph
        icon={action.icon}
        color={t.icon.strong}
        badge={action.badge}
      />
    </PressableBase>
  );
}

export function PageHeaderActions({
  actions,
}: {
  actions: readonly PageHeaderAction[];
}) {
  const s = useStyles();
  if (!actions.length) return null;
  const crowded = actions.length > RIGHT_MAX;
  const shown = crowded ? actions.slice(0, RIGHT_MAX - 1) : actions;
  const rest = crowded ? actions.slice(RIGHT_MAX - 1) : [];
  return (
    <View style={s.actions}>
      {shown.map((item) => (
        <PageHeaderButton key={item.label} action={item} />
      ))}
      {rest.length ? (
        <HeaderMenu
          items={rest
            .filter((item) => !!item.icon)
            .map((item) => ({
              key: item.label,
              icon: item.icon!,
              label: item.label,
              onPress: item.onPress,
            }))}
        />
      ) : null}
    </View>
  );
}

export function PageHeader({
  title,
  action,
  actions,
  topInset = 0,
  caption,
  captionIcon,
  style,
}: PageHeaderProps) {
  const t = useTheme();
  const s = useStyles();
  const list = actions ?? (action ? [action] : []);
  const row = (
    <View style={[s.root, { paddingTop: topInset }, caption ? null : style]}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        variant="title"
        weight="regular"
        style={s.title}
      >
        {title}
      </Text>
      <PageHeaderActions actions={list} />
    </View>
  );
  if (!caption) return row;
  return (
    <View style={style}>
      {row}
      <View style={s.caption}>
        {captionIcon
          ? renderIcon(captionIcon, {
              color: t.icon.default,
              size: t.iconSize.sm,
            })
          : null}
        <Text variant="label" tone="muted" style={s.captionText}>
          {caption}
        </Text>
      </View>
    </View>
  );
}
