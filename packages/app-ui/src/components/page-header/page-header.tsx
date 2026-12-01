import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type PageHeaderAction = {
  icon?: IconSlot;
  label: string;
  badge?: boolean;
  framed?: boolean;
  round?: boolean;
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

export const HEADER_ICON = 22;
const DOT = 7;
const BOX = 40;
const ROUND = 36;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: t.space[2],
    paddingBottom: t.space[3],
    paddingHorizontal: t.layout.screenX,
  },
  title: {
    flexShrink: 1,
    fontSize: t.typography.screenTitle.fontSize + t.space[1] / 2,
    fontFamily: t.fontFamily,
    lineHeight: t.typography.screenTitle.lineHeight + t.space[1] / 2,
    fontWeight: '500',
    letterSpacing: t.typography.screenTitle.letterSpacing,
    color: t.colors.title,
  },
  captioned: { paddingBottom: t.space[1] },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[3],
  },
  captionText: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginRight: -(t.space[2] + t.space[1] / 2),
  },
  action: {
    width: BOX,
    height: BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { paddingHorizontal: t.space[2], width: 'auto' },
  framed: {
    height: t.space[8] + t.space[1],
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
  round: {
    width: ROUND,
    height: ROUND,
    marginHorizontal: t.space[1] / 2,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.disabledSurface,
  },
  roundEnd: { marginRight: t.space[2] + t.space[1] / 2 },
  dot: {
    position: 'absolute',
    top: t.space[2],
    right: t.space[2],
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: 1.5,
    borderColor: t.colors.background,
    backgroundColor: t.colors.primaryEdge,
  },
  button: {
    minWidth: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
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
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[s.button, s.text]}
    >
      <Text
        variant="bodyLg"
        weight="medium"
        tone={disabled ? 'muted' : primary ? 'primary' : undefined}
      >
        {label}
      </Text>
    </PressableBase>
  );
}

export function headerButton(props: HeaderButtonProps) {
  return function HeaderSlot() {
    return <HeaderButton {...props} />;
  };
}

export function PageHeaderButton({
  action,
  last = false,
}: {
  action: PageHeaderAction;
  last?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  if (action.icon && action.framed) {
    return (
      <PressableBase
        onPress={action.onPress}
        accessibilityRole="button"
        accessibilityLabel={action.label}
        feedback="small"
        style={s.framed}
      >
        {renderIcon(action.icon, {
          color: t.colors.title,
          size: t.iconSize.md,
        })}
        <Text variant="body" weight="medium">
          {action.label}
        </Text>
      </PressableBase>
    );
  }
  if (!action.icon) {
    return <HeaderButton label={action.label} onPress={action.onPress} />;
  }
  return (
    <PressableBase
      onPress={action.onPress}
      accessibilityRole="button"
      accessibilityLabel={action.label}
      feedback="small"
      touchHeight={t.minTouchSize}
      style={action.round ? [s.round, last && s.roundEnd] : s.action}
    >
      {renderIcon(action.icon, {
        color: action.round ? t.colors.mutedForeground : t.colors.title,
        size: action.round ? t.iconSize.md : HEADER_ICON,
      })}
      {action.badge ? <View style={s.dot} /> : null}
    </PressableBase>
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
  const list = (actions ?? (action ? [action] : [])).slice(0, 2);
  const row = (
    <View
      style={[
        s.root,
        { paddingTop: t.space[1] + t.space[1] / 2 + topInset },
        caption ? s.captioned : style,
      ]}
    >
      <Text accessibilityRole="header" numberOfLines={1} style={s.title}>
        {title}
      </Text>
      {list.length ? (
        <View style={s.actions}>
          {list.map((item, i) => (
            <PageHeaderButton
              key={item.label}
              action={item}
              last={i === list.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
  if (!caption) return row;
  return (
    <View style={style}>
      {row}
      <View style={s.caption}>
        {captionIcon
          ? renderIcon(captionIcon, {
              color: t.colors.mutedForeground,
              size: t.iconSize.sm,
            })
          : null}
        <Text maxFontSizeMultiplier={t.maxFontScale} style={s.captionText}>
          {caption}
        </Text>
      </View>
    </View>
  );
}
