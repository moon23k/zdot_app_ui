import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { StoreAvatar } from '../../components/store-avatar/store-avatar';
import { Text } from '../../components/text/text';
import { PlusGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type LogoRowState = 'linked' | 'incoming' | 'outgoing' | 'none';

export type LogoRowItem = {
  key: string;
  name: string;
  logo?: string | null;
  cover?: string | null;
  state?: LogoRowState;
  badge?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export type LogoRowProps = {
  items: readonly LogoRowItem[];
  addLabel?: string;
  onAdd?: () => void;
  style?: StyleProp<ViewStyle>;
};

const ITEM = 64;
const LOGO = 56;
const DOT = 11;
const BADGE = 18;
const BADGE_MAX = 99;

const STATE_LABEL: Record<LogoRowState, string | null> = {
  linked: '링크된 가게',
  incoming: '받은 요청',
  outgoing: '보낸 요청',
  none: null,
};

const useStyles = makeStyles((t) => ({
  content: {
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[1],
    gap: t.space[3],
  },
  item: { width: ITEM, alignItems: 'center', gap: t.space[2] },
  frame: {
    width: ITEM,
    height: ITEM,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
  },
  linked: { borderColor: t.colors.primaryEdge },
  waiting: { borderColor: t.colors.line },
  add: { backgroundColor: t.colors.recess, borderWidth: 0 },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
    backgroundColor: t.colors.primaryEdge,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: BADGE,
    height: BADGE,
    paddingHorizontal: t.space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
    backgroundColor: t.colors.primaryEdge,
  },
}));

function badgeText(count: number) {
  return count > BADGE_MAX ? `${BADGE_MAX}+` : String(count);
}

function Logo({ item }: { item: LogoRowItem }) {
  const s = useStyles();
  const state = item.state ?? 'none';
  const badge = item.badge && item.badge > 0 ? item.badge : 0;
  const label =
    item.accessibilityLabel ??
    [item.name, STATE_LABEL[state], badge ? `새 알림 ${badge}` : null]
      .filter(Boolean)
      .join(', ');
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="small"
      onPress={item.onPress}
      style={s.item}
    >
      <View
        testID={`logo-row-frame-${item.key}`}
        style={[
          s.frame,
          state === 'linked' && s.linked,
          (state === 'incoming' || state === 'outgoing') && s.waiting,
        ]}
      >
        <StoreAvatar size={LOGO} logo={item.logo} cover={item.cover} />
      </View>
      {badge ? (
        <View testID={`logo-row-badge-${item.key}`} style={s.badge}>
          <Text variant="micro" tone="onPrimary" weight="strong">
            {badgeText(badge)}
          </Text>
        </View>
      ) : state === 'incoming' ? (
        <View testID={`logo-row-dot-${item.key}`} style={s.dot} />
      ) : null}
      <Text
        variant="caption"
        tone="secondary"
        numberOfLines={1}
        importantForAccessibility="no"
      >
        {item.name}
      </Text>
    </PressableBase>
  );
}

export function LogoRow({ items, addLabel, onAdd, style }: LogoRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.content}
      style={style}
    >
      {onAdd && addLabel ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          feedback="small"
          onPress={onAdd}
          style={s.item}
        >
          <View style={[s.frame, s.add]}>
            <PlusGlyph size={t.iconSize.lg} color={t.icon.default} />
          </View>
          <Text
            variant="caption"
            tone="secondary"
            numberOfLines={1}
            importantForAccessibility="no"
          >
            {addLabel}
          </Text>
        </PressableBase>
      ) : null}
      {items.map((item) => (
        <Logo key={item.key} item={item} />
      ))}
    </ScrollView>
  );
}
