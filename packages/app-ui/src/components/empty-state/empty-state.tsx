import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { AlertGlyph, SearchGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { TextActionButton } from '../../internal/text-action';
import { Button } from '../button/button';

export type EmptyStateVariant =
  'default' | 'search' | 'error' | 'section' | 'inline';

export type EmptyStateProps = {
  title: string;
  variant?: EmptyStateVariant;
  icon?: IconSlot;
  action?: { label: string; onPress: () => void; icon?: IconSlot };
  actions?: readonly {
    label: string;
    onPress: () => void;
    loading?: boolean;
  }[];
  style?: StyleProp<ViewStyle>;
};

const ICON = { screen: 40, section: 20, inline: 24 };
const CIRCLE = 56;
const INLINE_GAP = 10;

const useStyles = makeStyles((t) => ({
  screen: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[8],
    paddingTop: t.space[8],
    paddingBottom: t.space[8] + t.space[12] * 2,
  },
  title: {
    ...t.typography.bodyLg,
    marginTop: t.space[4],
    fontFamily: t.fontFamily,
    fontWeight: '600',
    color: t.colors.title,
    textAlign: 'center',
  },
  button: {
    marginTop: t.space[5],
  },
  actions: {
    flexDirection: 'row',
    gap: t.space[2],
    marginTop: t.space[5],
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg,
    paddingLeft: t.space[4],
    paddingRight: t.space[1],
  },
  sectionTitle: {
    ...t.typography.body,
    flex: 1,
    fontSize: t.typography.label.fontSize,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  inline: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: INLINE_GAP,
    padding: t.space[6],
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  inlineTitle: {
    ...t.typography.bodyLg,
    fontFamily: t.fontFamily,
    fontWeight: '600',
    color: t.colors.title,
    textAlign: 'center',
  },
  inlineAction: { marginTop: t.space[1] },
  link: {
    minHeight: t.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
  },
  linkLabel: {
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    fontWeight: '600',
    fontFamily: t.fontFamily,
    color: t.colors.title,
  },
}));

export function EmptyState({
  title,
  variant = 'default',
  icon,
  action,
  actions,
  style,
}: EmptyStateProps) {
  const t = useTheme();
  const s = useStyles();
  const slot =
    icon ??
    (variant === 'search'
      ? SearchGlyph
      : variant === 'error'
        ? AlertGlyph
        : undefined);

  if (variant === 'section') {
    return (
      <View style={[s.section, style]}>
        {slot
          ? renderIcon(slot, {
              color: t.colors.mutedForeground,
              size: ICON.section,
            })
          : null}
        <Text maxFontSizeMultiplier={t.maxFontScale} style={s.sectionTitle}>
          {title}
        </Text>
        {action ? (
          <PressableBase
            accessibilityRole="link"
            onPress={action.onPress}
            style={s.link}
          >
            <Text maxFontSizeMultiplier={t.maxFontScale} style={s.linkLabel}>
              {action.label}
            </Text>
          </PressableBase>
        ) : null}
      </View>
    );
  }

  if (variant === 'inline') {
    return (
      <View accessibilityLiveRegion="polite" style={[s.inline, style]}>
        {slot ? (
          <View style={s.circle}>
            {renderIcon(slot, {
              color: t.colors.mutedForeground,
              size: ICON.inline,
            })}
          </View>
        ) : null}
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.inlineTitle}
        >
          {title}
        </Text>
        {action ? (
          <TextActionButton action={action} style={s.inlineAction} />
        ) : null}
      </View>
    );
  }

  return (
    <View
      accessibilityRole={variant === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={variant === 'default' ? 'none' : 'polite'}
      style={[s.screen, style]}
    >
      {slot
        ? renderIcon(slot, {
            color: t.colors.mutedForeground,
            size: ICON.screen,
          })
        : null}
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={t.maxFontScale}
        style={s.title}
      >
        {title}
      </Text>
      {action ? (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={action.icon}
          style={s.button}
          onPress={action.onPress}
        >
          {action.label}
        </Button>
      ) : null}
      {actions?.length ? (
        <View style={s.actions}>
          {actions.map((item) => (
            <Button
              key={item.label}
              variant="secondary"
              size="sm"
              loading={item.loading}
              onPress={item.onPress}
            >
              {item.label}
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}
