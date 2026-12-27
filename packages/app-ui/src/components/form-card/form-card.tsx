import {
  isValidElement,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  FlushRowContext,
  RowEdgeContext,
  type RowEdge,
} from '../../internal/flush-row';
import {
  BleedContext,
  SectionContext,
  StackGapContext,
  SurfaceContext,
  LeadContext,
  flatten,
  useLeadInset,
  useSectionLevel,
  useSurface,
} from '../../internal/surface';
import { VisibleStack } from '../../internal/edge';
import { apart } from '../../theme/rhythm';
import { SectionHead } from '../../internal/section-head';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { Text } from '../text/text';
import { TextActions } from '../text-actions/text-actions';

export type FormCardFooter = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

export type FormCardProps = {
  title?: string;
  count?: number | string;
  aside?: ReactNode;
  divided?: boolean;
  fill?: 'surface' | 'background';
  footer?: FormCardFooter;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export type FormRowProps = {
  label: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export type QuickChip = { label: string; onPress: () => void };

export type QuickChipsProps = {
  items: readonly QuickChip[];
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  card: {
    paddingHorizontal: t.layout.screenX,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  footed: { overflow: 'hidden' },
  spaced: { marginTop: t.layout.groupGap },
  sunken: { backgroundColor: t.colors.background },
  flat: { backgroundColor: t.colors.surface },
  inner: { paddingHorizontal: t.layout.screenX },
  group: { marginTop: t.layout.visible.group },
  titledGroup: { marginTop: apart(t, t.layout.visible.group, 'label') },
  flatHead: {
    zIndex: 1,
    paddingBottom: apart(t, t.layout.visible.part, 'label'),
  },
  head: { paddingBottom: t.space[1] },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1] / 2,
    height: t.controlSize.lg,
    marginTop: t.space[2],
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.muted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingVertical: t.space[2] + 1,
  },
  label: { flex: 1 },
  quick: {
    paddingTop: t.space[1],
    paddingBottom: t.space[3],
  },
}));

type Slot = { rows: number; skips: number; inset: number };

const NO_SLOT: Slot = { rows: 0, skips: 0, inset: 0 };

function useSlots() {
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const marks = useRef<Record<string, RowEdge>>({});
  const mark = useCallback((key: string) => {
    marks.current[key] ??= (inset) => {
      const change = (by: number) =>
        setSlots((all) => {
          const slot = all[key] ?? NO_SLOT;
          return {
            ...all,
            [key]:
              inset === null
                ? { ...slot, skips: slot.skips + by }
                : { ...slot, rows: slot.rows + by, inset },
          };
        });
      change(1);
      return () => change(-1);
    };
    return marks.current[key];
  }, []);
  return { slots, mark };
}

function CardFooter({
  footer,
  inset,
}: {
  footer: FormCardFooter;
  inset: number;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={footer.accessibilityLabel ?? footer.label}
      onPress={footer.onPress}
      feedback="row"
      style={[s.footer, { marginHorizontal: -inset }]}
    >
      <Text variant="label" tone="secondary">
        {footer.label}
      </Text>
      <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
    </PressableBase>
  );
}

export function FormCard({
  title,
  count,
  aside,
  fill = 'surface',
  footer,
  children,
  style,
}: FormCardProps) {
  const t = useTheme();
  const s = useStyles();
  const surface = useSurface();
  const bleed = useContext(BleedContext);
  const flat = fill === 'surface' && surface === 'plain';
  const level = useSectionLevel() !== null;
  useLeadInset(t.layout.visible.group, flat && level);
  const { slots, mark } = useSlots();
  const items = flatten(children);
  const shown = items.filter((item) => {
    const slot = slots[item.key];
    return !slot || slot.rows > 0 || slot.skips === 0;
  });
  const edgeOf = (key: string | undefined) => {
    const slot = key ? slots[key] : undefined;
    return slot?.rows === 1 ? slot.inset : null;
  };
  const hidden = (key: string) => {
    const slot = slots[key];
    return !!slot && slot.skips > 0 && slot.rows === 0;
  };
  const rowish = (item: { key: string; node: ReactNode }) =>
    (slots[item.key]?.rows ?? 0) > 0 ||
    (isValidElement(item.node) && item.node.type === FormRow);
  const spaced = new Set<number>();
  items.reduce<{ key: string; node: ReactNode } | null>((prev, item, index) => {
    if (hidden(item.key)) return prev;
    if (prev && (!rowish(prev) || !rowish(item))) spaced.add(index);
    return item;
  }, null);
  const top = edgeOf(shown[0]?.key);
  const bottom = edgeOf(shown[shown.length - 1]?.key);
  const head = !!(title || aside || count !== undefined);
  const pad = t.layout.screenX;
  const paddingTop = head ? t.space[3] : (top ?? pad);
  const paddingBottom = footer ? 0 : (bottom ?? pad);
  const body = (
    <>
      {head ? (
        <SectionHead title={title} count={count} aside={aside} style={s.head} />
      ) : null}
      <SurfaceContext.Provider value="card">
        <SectionContext.Provider value={null}>
          <BleedContext.Provider value={0}>
            <StackGapContext.Provider value={0}>
              <FlushRowContext.Provider value>
                {items.map((item, index) => (
                  <RowEdgeContext.Provider
                    key={item.key}
                    value={mark(item.key)}
                  >
                    {spaced.has(index) ? (
                      <View style={s.spaced}>{item.node}</View>
                    ) : (
                      item.node
                    )}
                  </RowEdgeContext.Provider>
                ))}
              </FlushRowContext.Provider>
            </StackGapContext.Provider>
          </BleedContext.Provider>
        </SectionContext.Provider>
      </SurfaceContext.Provider>
      {footer ? <CardFooter footer={footer} inset={pad} /> : null}
    </>
  );
  if (flat) {
    return (
      <View
        style={[
          s.flat,
          s.inner,
          { marginHorizontal: -bleed },
          level && (head ? s.titledGroup : s.group),
          style,
        ]}
      >
        {head ? (
          <SectionHead
            title={title}
            count={count}
            aside={aside}
            style={s.flatHead}
          />
        ) : null}
        <LeadContext.Provider value={null}>
          <SurfaceContext.Provider value="card">
            <SectionContext.Provider value={null}>
              <BleedContext.Provider value={0}>
                <StackGapContext.Provider value={0}>
                  <FlushRowContext.Provider value>
                    <VisibleStack>{children}</VisibleStack>
                  </FlushRowContext.Provider>
                </StackGapContext.Provider>
              </BleedContext.Provider>
            </SectionContext.Provider>
          </SurfaceContext.Provider>
        </LeadContext.Provider>
        {footer ? <CardFooter footer={footer} inset={pad} /> : null}
      </View>
    );
  }
  return (
    <View
      style={[
        s.card,
        fill === 'background' && s.sunken,
        footer && s.footed,
        { paddingTop, paddingBottom },
        style,
      ]}
    >
      {body}
    </View>
  );
}

export function FormRow({ label, children, style }: FormRowProps) {
  const s = useStyles();
  return (
    <View style={[s.row, style]}>
      <Text numberOfLines={2} style={s.label}>
        {label}
      </Text>
      {children}
    </View>
  );
}

export function QuickChips({ items, style }: QuickChipsProps) {
  const s = useStyles();
  return <TextActions align="end" items={items} style={[s.quick, style]} />;
}
