import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { ChevronGlyph, CloseGlyph, MoreGlyph } from '../../internal/glyphs';
import { type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useBackdrop } from '../../internal/backdrop';
import { useSwitch } from '../../internal/motion';
import {
  ScrolledFill,
  useScrollKey,
  useScrollState,
} from '../../internal/scroll-signal';
import { useScreenSurface, type Surface } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import {
  DropdownMenu,
  type DropdownMenuItem,
  type SectionAnchor,
} from '../dropdown-menu/dropdown-menu';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { HeaderGlyph, foldedBadge, headerBadgeLabel } from './header-count';

export type NavHeaderLeading = 'back' | 'close' | 'none';

export type NavHeaderSurface = Surface;

export type NavHeaderOptions = {
  title?: string;
  headerTitle?: unknown;
  headerBackVisible?: boolean;
  presentation?: string;
  headerRight?: (props: {
    tintColor?: string;
    canGoBack?: boolean;
  }) => ReactNode;
};

export type NavHeaderProps = {
  title?: string;
  titleLoading?: boolean;
  titleTag?: ReactNode;
  leadingLabel?: string;
  leading?: NavHeaderLeading;
  onLeadingPress?: () => void;
  right?: ReactNode;
  topInset?: number;
  overlay?: boolean;
  surface?: NavHeaderSurface;
  scrollKey?: string;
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
  badge?: boolean | number;
};

const RIGHT_MAX = 2;

const OverlayContext = createContext(false);

function useHeaderTint() {
  const t = useTheme();
  return useContext(OverlayContext) ? t.colors.surface : t.icon.strong;
}

const useStyles = makeStyles((t) => ({
  plain: { backgroundColor: t.colors.background },
  card: { backgroundColor: t.colors.background },
  overlay: { backgroundColor: 'transparent' },
  bar: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: t.space[1],
    paddingRight: t.space[1],
  },
  side: {
    flexGrow: 1,
    flexBasis: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  end: { justifyContent: 'flex-end' },
  right: { flexDirection: 'row', alignItems: 'center' },
  center: {
    maxWidth: '64%',
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  title: { flexShrink: 1, textAlign: 'center' },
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

export function HeaderIcon({ icon, label, onPress, badge }: HeaderIconProps) {
  const s = useStyles();
  const tint = useHeaderTint();
  return (
    <PressableBase
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={headerBadgeLabel(label, badge)}
      feedback="small"
      style={s.icon}
    >
      <HeaderGlyph icon={icon} color={tint} badge={badge} />
    </PressableBase>
  );
}

export function HeaderMenu({
  items,
  label = '더보기',
  badge,
}: HeaderMenuProps) {
  const s = useStyles();
  const tint = useHeaderTint();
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
          accessibilityLabel={headerBadgeLabel(label, badge)}
          feedback="small"
          style={s.icon}
        >
          <HeaderGlyph icon={MoreGlyph} color={tint} badge={badge} />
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

function flat(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((child) =>
    isValidElement(child) && child.type === Fragment
      ? flat((child as ReactElement<{ children?: ReactNode }>).props.children)
      : [child]
  );
}

function isIcon(node: ReactNode): node is ReactElement<HeaderIconProps> {
  return isValidElement(node) && node.type === HeaderIcon;
}

export function headerRight(right: ReactNode): ReactNode {
  const items = flat(right);
  if (items.length <= RIGHT_MAX) return right;
  const keep = items.slice(0, RIGHT_MAX - 1);
  const rest = items.slice(RIGHT_MAX - 1);
  if (!rest.every(isIcon)) return right;
  return (
    <>
      {keep}
      <HeaderMenu
        items={rest.map((node, i) => ({
          key: `${node.props.label}-${i}`,
          icon: node.props.icon,
          label: node.props.label,
          onPress: node.props.onPress,
        }))}
        badge={foldedBadge(rest.map((node) => node.props.badge))}
      />
    </>
  );
}

const MODAL = new Set([
  'modal',
  'transparentModal',
  'containedModal',
  'containedTransparentModal',
  'fullScreenModal',
  'formSheet',
  'pageSheet',
]);

export function navLeading(
  presentation: string | undefined,
  canGoBack: boolean
): NavHeaderLeading {
  if (!canGoBack) return 'none';
  return presentation && MODAL.has(presentation) ? 'close' : 'back';
}

function titleOf(props: NavHeaderProps): string {
  if (props.title !== undefined) return props.title;
  const { options, route } = props;
  if (typeof options?.headerTitle === 'string') return options.headerTitle;
  return options?.title ?? route?.name ?? '';
}

function ScrolledTitle({ title, shown }: { title: string; shown: boolean }) {
  const s = useStyles();
  const on = useSwitch(shown);
  const fade = useAnimatedStyle(() => ({ opacity: on.value }));
  return (
    <Animated.View
      testID="scrolled-title"
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}
      style={[s.center, fade]}
    >
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        variant="bodyLg"
        tone="title"
        weight="regular"
        style={s.title}
      >
        {title}
      </Text>
    </Animated.View>
  );
}

export function NavHeader(props: NavHeaderProps) {
  const t = useTheme();
  const s = useStyles();
  const screen = useScreenSurface();
  const desk = useBackdrop() === 'desk';
  const {
    options,
    navigation,
    back,
    topInset = 0,
    overlay = false,
    style,
  } = props;
  const scroll = useScrollState(props.scrollKey);
  const scope = useScrollKey();
  const tracked = !!(props.scrollKey ?? scope);
  const surface = props.surface ?? screen ?? scroll.surface ?? 'plain';
  const strong = overlay ? t.colors.surface : t.icon.strong;
  const leading: NavHeaderLeading =
    props.leading ??
    navLeading(
      options?.presentation,
      !!back && options?.headerBackVisible !== false
    );
  const goBack = props.onLeadingPress ?? navigation?.goBack;
  const right = headerRight(
    props.right ??
      options?.headerRight?.({ tintColor: t.colors.title, canGoBack: !!back })
  );
  const [rightWidth, setRightWidth] = useState<number | null>(null);
  const rightCount = flat(right).length;
  const rightMin = rightCount ? (rightWidth ?? rightCount * t.minTouchSize) : 0;
  const leads = leading !== 'none' && !!goBack;
  const sideMin = Math.max(leads ? t.minTouchSize : 0, rightMin);
  const title = titleOf(props);
  const titleLoading = props.titleLoading === true;
  const heading = titleLoading ? (
    <SkeletonText variant="bodyLg" span="mid" />
  ) : (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      variant="bodyLg"
      tone="title"
      weight="regular"
      style={s.title}
    >
      {title}
    </Text>
  );
  return (
    <OverlayContext.Provider value={overlay}>
      <View
        testID="nav-header"
        style={[
          overlay || desk ? s.overlay : surface === 'card' ? s.card : s.plain,
          { paddingTop: topInset },
          style,
        ]}
      >
        {tracked && !overlay && !desk && !props.surface ? (
          <ScrolledFill scrollKey={props.scrollKey} />
        ) : null}
        <View style={s.bar}>
          <View style={[s.side, { minWidth: sideMin }]}>
            {leads ? (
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
                  <CloseGlyph color={strong} size={t.iconSize.lg} />
                ) : (
                  <View style={s.mirror}>
                    <ChevronGlyph color={strong} size={t.iconSize.lg} />
                  </View>
                )}
              </PressableBase>
            ) : null}
          </View>
          {title || titleLoading || props.titleTag ? (
            <View style={s.center}>
              {title || titleLoading ? heading : null}
              {props.titleTag}
            </View>
          ) : scroll.heading ? (
            <ScrolledTitle title={scroll.heading} shown={scroll.headingGone} />
          ) : null}
          <View style={[s.side, s.end, { minWidth: sideMin }]}>
            {rightCount ? (
              <View
                onLayout={(event) =>
                  setRightWidth(event.nativeEvent.layout.width)
                }
                style={s.right}
              >
                {right}
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </OverlayContext.Provider>
  );
}
