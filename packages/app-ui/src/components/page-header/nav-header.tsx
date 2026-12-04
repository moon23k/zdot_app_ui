import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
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
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { HEADER_ICON, HeaderCount, headerBadgeLabel } from './page-header';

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
  titleLoading?: boolean;
  subtitleLoading?: boolean;
  titleTag?: ReactNode;
  leadingLabel?: string;
  leading?: NavHeaderLeading;
  onLeadingPress?: () => void;
  right?: ReactNode;
  topInset?: number;
  overlay?: boolean;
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
  badge?: boolean | number;
};

export type HeaderMenuProps = {
  items: readonly DropdownMenuItem[];
  label?: string;
};

const DOT = 7;
const CLOSE = 20;

const OverlayContext = createContext(false);

function useHeaderTint(base: string) {
  const t = useTheme();
  return useContext(OverlayContext) ? t.colors.surface : base;
}

const useStyles = makeStyles((t) => ({
  root: { backgroundColor: t.colors.background },
  overlay: { backgroundColor: 'transparent' },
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
  title: { flexShrink: 1, textAlign: 'center' },
  stack: { flexShrink: 1, alignItems: 'center' },
  subtitle: { letterSpacing: 0 },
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
  dot: {
    position: 'absolute',
    top: t.space[2] + t.space[1] / 2,
    right: t.space[2] + t.space[1] / 2,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.focus,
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
        tone={disabled ? 'disabled' : quiet ? 'muted' : 'primary'}
        weight="medium"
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
  const tint = useHeaderTint(t.icon.default);
  return (
    <PressableBase
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={headerBadgeLabel(label, badge)}
      feedback="small"
      style={s.icon}
    >
      {renderIcon(icon, { color: tint, size: HEADER_ICON })}
      {typeof badge === 'number' ? (
        <HeaderCount count={badge} box={t.minTouchSize} />
      ) : badge ? (
        <View style={s.dot} />
      ) : null}
    </PressableBase>
  );
}

export function HeaderMenu({ items, label = '더보기' }: HeaderMenuProps) {
  const t = useTheme();
  const s = useStyles();
  const tint = useHeaderTint(t.icon.default);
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
          <MoreGlyph color={tint} size={HEADER_ICON} />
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
  const {
    options,
    navigation,
    back,
    topInset = 0,
    overlay = false,
    style,
  } = props;
  const strong = overlay ? t.colors.surface : t.icon.strong;
  const leading: NavHeaderLeading =
    props.leading ??
    (options?.headerBackVisible === false ? 'none' : back ? 'back' : 'none');
  const goBack = props.onLeadingPress ?? navigation?.goBack;
  const right =
    props.right ??
    options?.headerRight?.({ tintColor: t.colors.title, canGoBack: !!back });
  const title = titleOf(props);
  const titleLoading = props.titleLoading === true;
  const subtitleLoading = props.subtitleLoading === true;
  const heading = titleLoading ? (
    <SkeletonText variant="bodyLg" span="mid" />
  ) : (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      variant="bodyLg"
      tone="title"
      weight="medium"
      style={s.title}
    >
      {title}
    </Text>
  );
  return (
    <OverlayContext.Provider value={overlay}>
      <View
        style={[s.root, overlay && s.overlay, { paddingTop: topInset }, style]}
      >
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
                  <CloseGlyph color={strong} size={CLOSE} />
                ) : (
                  <View style={s.mirror}>
                    <ChevronGlyph color={strong} size={HEADER_ICON} />
                  </View>
                )}
              </PressableBase>
            ) : null}
          </View>
          {title || titleLoading || props.titleTag ? (
            <View style={s.center}>
              {(title || titleLoading) &&
              (props.subtitle || subtitleLoading) ? (
                <View style={s.stack}>
                  {heading}
                  {subtitleLoading ? (
                    <SkeletonText variant="caption" span="mid" />
                  ) : (
                    <Text
                      numberOfLines={1}
                      variant="caption"
                      tone="muted"
                      style={s.subtitle}
                    >
                      {props.subtitle}
                    </Text>
                  )}
                </View>
              ) : title || titleLoading ? (
                heading
              ) : null}
              {props.titleTag}
            </View>
          ) : null}
          <View style={[s.side, s.end]}>{right}</View>
        </View>
      </View>
    </OverlayContext.Provider>
  );
}
