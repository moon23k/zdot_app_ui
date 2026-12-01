import { Children, Fragment, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { CreditBadge } from '../../components/credit/credit';
import { Text } from '../../components/text/text';
import { ImageGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import { SectionCover } from './section-cover';
import { LockGlyph } from './studio-glyphs';

export type PlanOutlineRow = { text: string; sub?: string };

export type PlanOutlineProps = {
  title: string;
  rows: readonly PlanOutlineRow[];
};

export type NumberTabsProps = {
  count: number;
  value: number;
  onValueChange: (index: number) => void;
  label?: (index: number) => string;
  aside?: ReactNode;
};

export type CostIconButtonProps = {
  icon: IconSlot;
  accessibilityLabel: string;
  onPress: () => void;
  cost?: number | null;
  loading?: boolean;
  disabled?: boolean;
};

export type OutlineCardProps = {
  icon: IconSlot;
  label: string;
  locked?: boolean;
  lockLabel?: string;
  active?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  children: ReactNode;
};

export type OutlineTextProps = {
  value: string;
  variant?: 'title' | 'heading' | 'body';
  editable?: boolean;
  onChangeText?: (text: string) => void;
  autoFocus?: boolean;
  maxLength?: number;
  accessibilityLabel?: string;
};

export type OutlineRowsProps = {
  rows: readonly { label: string; value: string }[];
};

export type OutlineStepProps = {
  index: number;
  children: ReactNode;
};

export type ChoiceSummaryItem = {
  key: string;
  icon: IconSlot;
  accessibilityLabel: string;
  image?: string | null;
  swatch?: { color: string; ground?: string | null };
  value?: string;
  onPress?: () => void;
};

export type ChoiceSummaryProps = {
  items: readonly ChoiceSummaryItem[];
  style?: StyleProp<ViewStyle>;
};

const NUMBER = 18;
const TAB = 40;
const ICON_BOX = 32;
const DOT = 24;
const MAX_TEXT = 2000;

const useStyles = makeStyles((t) => ({
  plan: { flex: 1, padding: t.space[4], gap: t.space[3] },
  planTitle: { ...t.typography.body, color: t.colors.title },
  list: { gap: t.space[2] },
  row: { flexDirection: 'row', gap: t.space[2] },
  num: {
    width: NUMBER,
    height: NUMBER,
    borderRadius: NUMBER / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  numText: { color: t.colors.mutedForeground },
  rowBody: { flex: 1 },
  rowText: { color: t.colors.title },
  rowSub: { color: t.colors.mutedForeground },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
  },
  tab: {
    width: TAB,
    height: TAB,
    borderRadius: TAB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  tabOn: { backgroundColor: t.colors.primary },
  tabText: { color: t.colors.title },
  tabTextOn: { color: t.colors.primaryForeground, fontWeight: '500' },
  aside: { marginLeft: 'auto' },
  cost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: TAB,
    paddingHorizontal: t.space[3],
    borderRadius: TAB / 2,
    backgroundColor: t.colors.muted,
  },
  bare: { borderWidth: 0, backgroundColor: t.colors.muted },
  card: {
    flexDirection: 'row',
    gap: t.space[3],
    padding: t.space[4],
    borderRadius: t.radius.lg,
    borderWidth: 2,
    borderColor: t.colors.surface,
    backgroundColor: t.colors.surface,
  },
  cardOn: { borderColor: t.colors.primary },
  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: t.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  cardBody: { flex: 1, gap: t.space[2] },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  headText: { color: t.colors.faint },
  title: { ...t.typography.bodyLg, color: t.colors.title },
  heading: { ...t.typography.body, color: t.colors.title },
  body: { ...t.typography.label, color: t.colors.mutedForeground },
  field: { padding: 0, margin: 0, textAlignVertical: 'top' },
  line: { height: 1, backgroundColor: t.colors.line },
  split: { gap: t.space[2] },
  pair: { flexDirection: 'row', gap: t.space[3] },
  pairLabel: {
    width: t.space[16] + t.space[4],
    color: t.colors.mutedForeground,
  },
  pairValue: { flex: 1, color: t.colors.title },
  chips: {
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    height: TAB,
    paddingLeft: t.space[3],
    paddingRight: t.space[2],
    borderRadius: TAB / 2,
    backgroundColor: t.colors.muted,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  swatch: { flex: 1, flexDirection: 'row' },
  half: { flex: 1 },
  value: {
    minWidth: DOT,
    textAlign: 'center',
    color: t.colors.title,
    fontWeight: '500',
  },
}));

export function PlanOutline({ title, rows }: PlanOutlineProps) {
  const s = useStyles();
  return (
    <View style={s.plan}>
      <Text numberOfLines={2} style={s.planTitle}>
        {title}
      </Text>
      <View style={s.list}>
        {rows.map((row, index) => (
          <OutlineStep key={index} index={index}>
            <Text variant="caption" numberOfLines={1} style={s.rowText}>
              {row.text}
            </Text>
            {row.sub ? (
              <Text variant="caption" numberOfLines={1} style={s.rowSub}>
                {row.sub}
              </Text>
            ) : null}
          </OutlineStep>
        ))}
      </View>
    </View>
  );
}

export function NumberTabs({
  count,
  value,
  onValueChange,
  label = (index) => String(index + 1),
  aside,
}: NumberTabsProps) {
  const s = useStyles();
  return (
    <View accessibilityRole="tablist" style={s.tabs}>
      {Array.from({ length: count }, (_, index) => {
        const on = index === value;
        return (
          <PressableBase
            key={index}
            onPress={() => onValueChange(index)}
            accessibilityRole="tab"
            accessibilityLabel={label(index)}
            accessibilityState={{ selected: on }}
            feedback="small"
            style={[s.tab, on && s.tabOn]}
          >
            <Text variant="body" style={[s.tabText, on && s.tabTextOn]}>
              {String(index + 1)}
            </Text>
          </PressableBase>
        );
      })}
      {aside ? <View style={s.aside}>{aside}</View> : null}
    </View>
  );
}

export function CostIconButton({
  icon,
  accessibilityLabel,
  onPress,
  cost,
  loading,
  disabled,
}: CostIconButtonProps) {
  const t = useTheme();
  const s = useStyles();
  const off = disabled || loading;
  return (
    <PressableBase
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      feedback="small"
      style={s.cost}
    >
      {loading ? (
        <ActivityIndicator size="small" color={t.colors.primary} />
      ) : (
        renderIcon(icon, {
          color: disabled ? t.colors.disabledForeground : t.colors.title,
          size: t.iconSize.md,
        })
      )}
      {cost != null ? (
        <CreditBadge value={cost} disabled={disabled} style={s.bare} />
      ) : null}
    </PressableBase>
  );
}

export function OutlineCard({
  icon,
  label,
  locked,
  lockLabel = '잠금',
  active,
  onPress,
  accessibilityLabel,
  children,
}: OutlineCardProps) {
  const t = useTheme();
  const s = useStyles();
  const inner = (
    <>
      <View style={s.iconBox}>
        {renderIcon(icon, {
          color: t.colors.mutedForeground,
          size: t.iconSize.sm,
        })}
      </View>
      <View style={s.cardBody}>
        <View style={s.head}>
          <Text variant="caption" style={s.headText}>
            {label}
          </Text>
          {locked ? (
            <View accessible accessibilityLabel={lockLabel}>
              <LockGlyph color={t.colors.faint} size={t.iconSize.sm} />
            </View>
          ) : null}
        </View>
        {children}
      </View>
    </>
  );
  if (onPress && !active) {
    return (
      <PressableBase
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={s.card}
      >
        {inner}
      </PressableBase>
    );
  }
  return <View style={[s.card, active && s.cardOn]}>{inner}</View>;
}

export function OutlineText({
  value,
  variant = 'body',
  editable,
  onChangeText,
  autoFocus,
  maxLength = MAX_TEXT,
  accessibilityLabel,
}: OutlineTextProps) {
  const t = useTheme();
  const s = useStyles();
  const look = s[variant];
  if (editable && onChangeText) {
    return (
      <TextInput
        multiline
        scrollEnabled={false}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
        maxLength={maxLength}
        underlineColorAndroid="transparent"
        selectionColor={
          Platform.OS === 'android'
            ? withAlpha(t.colors.primary, 0.3)
            : t.colors.primary
        }
        cursorColor={t.colors.primary}
        maxFontSizeMultiplier={t.maxFontScale}
        accessibilityLabel={accessibilityLabel}
        style={[look, { fontFamily: t.fontFamily }, s.field]}
      />
    );
  }
  return (
    <Text lineBreakStrategyIOS="hangul-word" style={look}>
      {value}
    </Text>
  );
}

export function OutlineList({ children }: { children: ReactNode }) {
  const s = useStyles();
  const rows = Children.toArray(children);
  return (
    <View style={s.split}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {index ? <View style={s.line} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

export function OutlineRows({ rows }: OutlineRowsProps) {
  const s = useStyles();
  return (
    <View style={s.split}>
      {rows.map((row, index) => (
        <View key={index} style={s.pair}>
          <Text variant="label" style={s.pairLabel}>
            {row.label}
          </Text>
          <Text variant="label" style={s.pairValue}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function OutlineStep({ index, children }: OutlineStepProps) {
  const s = useStyles();
  return (
    <View style={s.row}>
      <View style={s.num}>
        <Text variant="caption" style={s.numText}>
          {String(index + 1)}
        </Text>
      </View>
      <View style={s.rowBody}>{children}</View>
    </View>
  );
}

function Swatch({ color, ground }: { color: string; ground?: string | null }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.dot}>
      <View style={s.swatch}>
        <View style={[s.half, { backgroundColor: color }]} />
        <View
          style={[s.half, { backgroundColor: ground ?? t.colors.surface }]}
        />
      </View>
    </View>
  );
}

export function ChoiceSummary({ items, style }: ChoiceSummaryProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.chips}
      style={style}
    >
      {items.map((item) => (
        <PressableBase
          key={item.key}
          onPress={item.onPress}
          disabled={!item.onPress}
          disabledStyle={{}}
          accessibilityRole="button"
          accessibilityLabel={item.accessibilityLabel}
          feedback="small"
          style={s.chip}
        >
          {renderIcon(item.icon, {
            color: t.colors.title,
            size: t.iconSize.sm,
          })}
          {item.image !== undefined ? (
            <View style={s.dot}>
              <SectionCover uri={item.image} icon={ImageGlyph} />
            </View>
          ) : null}
          {item.swatch ? <Swatch {...item.swatch} /> : null}
          {item.value ? (
            <Text variant="label" style={s.value}>
              {item.value}
            </Text>
          ) : null}
        </PressableBase>
      ))}
    </ScrollView>
  );
}
