import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph, CloseGlyph, MoreGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import {
  DropdownMenu,
  type DropdownMenuItem,
  type SectionAnchor,
} from '../dropdown-menu/dropdown-menu';
import { Text } from '../text/text';
import { HEADER_ICON } from './page-header';

export type NavHeaderLeading = 'back' | 'close' | 'none';

export type NavHeaderOptions = {
  title?: string;
  headerTitle?: unknown;
  headerBackVisible?: boolean;
  headerRight?: (props: {
    tintColor?: string;
    canGoBack?: boolean;
  }) => ReactNode;
};

export type NavHeaderProps = {
  title?: string;
  subtitle?: string;
  titleTag?: ReactNode;
  leadingLabel?: string;
  leading?: NavHeaderLeading;
  onLeadingPress?: () => void;
  right?: ReactNode;
  topInset?: number;
  style?: StyleProp<ViewStyle>;
  navigation?: { goBack: () => void };
  options?: NavHeaderOptions;
  back?: { title?: string | undefined } | undefined;
  route?: { name: string };
};

export type HeaderActionProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  quiet?: boolean;
};

export type HeaderIconProps = {
  icon: IconSlot;
  label: string;
  onPress: () => void;
  badge?: boolean;
};

export type HeaderMenuProps = {
  items: readonly DropdownMenuItem[];
  label?: string;
};

const DOT = 7;
const CLOSE = 20;

const useStyles = makeStyles((t) => ({
  root: { backgroundColor: t.colors.background },
  bar: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: t.space[1],
    paddingRight: t.space[2],
  },
  side: {
    flexGrow: 1,
    flexBasis: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  end: { justifyContent: 'flex-end' },
  center: {
    maxWidth: '64%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  title: {
    flexShrink: 1,
    textAlign: 'center',
    fontFamily: t.fontFamily,
    fontSize: t.typography.bodyLg.fontSize,
    lineHeight: t.typography.bodyLg.lineHeight,
    letterSpacing: t.typography.bodyLg.letterSpacing,
    fontWeight: '500',
    color: t.colors.title,
  },
  stack: { flexShrink: 1, alignItems: 'center' },
  subtitle: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.mutedForeground,
  },
  icon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirror: { transform: [{ scaleX: -1 }] },
  action: {
    height: t.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
  },
  actionLabel: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    lineHeight: t.typography.body.lineHeight,
    letterSpacing: t.typography.body.letterSpacing,
    fontWeight: '500',
    color: t.colors.primary,
  },
  quiet: { color: t.colors.mutedForeground },
  off: { color: t.colors.faint },
  dot: {
    position: 'absolute',
    top: t.space[2] + t.space[1] / 2,
    right: t.space[2] + t.space[1] / 2,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: 1.5,
    borderColor: t.colors.background,
    backgroundColor: t.colors.primaryEdge,
  },
}));

export function HeaderAction({
  label,
  onPress,
  disabled = false,
  quiet = false,
}: HeaderActionProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      onPress={onPress}
      disabled={disabled}
      disabledStyle={{}}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      feedback="small"
      style={s.action}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={t.maxFontScale}
        style={[s.actionLabel, quiet && s.quiet, disabled && s.off]}
      >
        {label}
      </Text>
    </PressableBase>
  );
}

export function headerAction(props: HeaderActionProps) {
  return function HeaderActionSlot() {
    return <HeaderAction {...props} />;
  };
}

export function HeaderIcon({ icon, label, onPress, badge }: HeaderIconProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="small"
      style={s.icon}
    >
      {renderIcon(icon, { color: t.colors.title, size: HEADER_ICON })}
      {badge ? <View style={s.dot} /> : null}
    </PressableBase>
  );
}

export function HeaderMenu({ items, label = '더보기' }: HeaderMenuProps) {
  const t = useTheme();
  const s = useStyles();
  const cell = useRef<ComponentRef<typeof View> | null>(null);
  const [anchor, setAnchor] = useState<SectionAnchor | null>(null);
  const press = () => {
    const node = cell.current;
    if (!node) return;
    node.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y, width, height })
    );
  };
  return (
    <>
      <View ref={cell} collapsable={false}>
        <PressableBase
          onPress={press}
          accessibilityRole="button"
          accessibilityLabel={label}
          feedback="small"
          style={s.icon}
        >
          <MoreGlyph color={t.colors.title} size={HEADER_ICON} />
        </PressableBase>
      </View>
      <DropdownMenu
        open={!!anchor}
        anchor={anchor}
        items={items}
        onOpenChange={(open) => {
          if (!open) setAnchor(null);
        }}
      />
    </>
  );
}

function titleOf(props: NavHeaderProps): string {
  if (props.title !== undefined) return props.title;
  const { options, route } = props;
  if (typeof options?.headerTitle === 'string') return options.headerTitle;
  return options?.title ?? route?.name ?? '';
}

export function NavHeader(props: NavHeaderProps) {
  const t = useTheme();
  const s = useStyles();
  const { options, navigation, back, topInset = 0, style } = props;
  const leading: NavHeaderLeading =
    props.leading ??
    (options?.headerBackVisible === false ? 'none' : back ? 'back' : 'none');
  const goBack = props.onLeadingPress ?? navigation?.goBack;
  const right =
    props.right ??
    options?.headerRight?.({ tintColor: t.colors.title, canGoBack: !!back });
  const title = titleOf(props);
  return (
    <View style={[s.root, { paddingTop: topInset }, style]}>
      <View style={s.bar}>
        <View style={s.side}>
          {leading !== 'none' && goBack ? (
            <PressableBase
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel={
                props.leadingLabel ?? (leading === 'close' ? '닫기' : '뒤로')
              }
              feedback="small"
              style={s.icon}
            >
              {leading === 'close' ? (
                <CloseGlyph color={t.colors.title} size={CLOSE} />
              ) : (
                <View style={s.mirror}>
                  <ChevronGlyph color={t.colors.title} size={HEADER_ICON} />
                </View>
              )}
            </PressableBase>
          ) : null}
        </View>
        {title || props.titleTag ? (
          <View style={s.center}>
            {title && props.subtitle ? (
              <View style={s.stack}>
                <Text
                  accessibilityRole="header"
                  numberOfLines={1}
                  maxFontSizeMultiplier={t.maxFontScale}
                  style={s.title}
                >
                  {title}
                </Text>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={t.maxFontScale}
                  style={s.subtitle}
                >
                  {props.subtitle}
                </Text>
              </View>
            ) : title ? (
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                maxFontSizeMultiplier={t.maxFontScale}
                style={s.title}
              >
                {title}
              </Text>
            ) : null}
            {props.titleTag}
          </View>
        ) : null}
        <View style={[s.side, s.end]}>{right}</View>
      </View>
    </View>
  );
}
