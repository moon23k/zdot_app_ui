import { Image, View, type ImageSourcePropType } from 'react-native';
import { Text } from '../../components/text/text';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type PickFlowOption = {
  value: string;
  label: string;
  source?: ImageSourcePropType;
};

export type PickFlowQuestion<K extends string = string> = {
  key: K;
  label: string;
  pick: number;
  options: readonly PickFlowOption[];
};

export type PickFlowProps<K extends string = string> = {
  questions: readonly PickFlowQuestion<K>[];
  value: Partial<Record<K, readonly string[]>>;
  onValueChange: (key: K, picks: string[]) => void;
  open: K | null;
  onOpenChange: (key: K) => void;
};

const ART = 112;
const AVATAR = 32;
const BADGE = 24;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[3] },
  head: { marginTop: t.space[2] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
  tile: {
    width: '48.5%',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.liftSm,
    overflow: 'hidden',
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
  },
  tileOn: { borderColor: t.colors.primary },
  art: {
    height: ART,
    backgroundColor: t.colors.recess,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '80%', height: '86%' },
  label: { paddingHorizontal: t.space[3], paddingVertical: t.space[2] },
  badge: {
    position: 'absolute',
    top: t.space[2],
    right: t.space[2],
    width: BADGE,
    height: BADGE,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg,
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[2],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.raised,
    boxShadow: t.shadow.liftSm,
  },
  rowLabel: { flex: 1 },
  stack: { flexDirection: 'row' },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.raised,
  },
  overlap: { marginLeft: -t.space[2] },
  face: { width: '90%', height: '90%' },
}));

function toggle(
  picks: readonly string[],
  value: string,
  max: number
): string[] {
  if (picks.includes(value)) return picks.filter((p) => p !== value);
  if (max === 1) return [value];
  return picks.length >= max ? [...picks.slice(1), value] : [...picks, value];
}

export function PickFlow<K extends string = string>({
  questions,
  value,
  onValueChange,
  open,
  onOpenChange,
}: PickFlowProps<K>) {
  const s = useStyles();
  const firstOpen = questions.find((q) => !value[q.key]?.length)?.key ?? null;
  const shownUntil = firstOpen
    ? questions.findIndex((q) => q.key === firstOpen)
    : questions.length - 1;
  return (
    <View style={s.root}>
      {questions.slice(0, shownUntil + 1).map((q) => {
        const picks = value[q.key] ?? [];
        const expanded = q.key === open || q.key === firstOpen;
        if (!expanded) {
          const chosen = picks
            .map((p) => q.options.find((o) => o.value === p))
            .filter((o): o is PickFlowOption => !!o);
          return (
            <PressableBase
              key={q.key}
              accessibilityRole="button"
              accessibilityLabel={q.label}
              feedback="small"
              onPress={() => onOpenChange(q.key)}
              style={s.row}
            >
              <Text variant="label" tone="muted">
                {q.label}
              </Text>
              <Text numberOfLines={1} style={s.rowLabel}>
                {chosen.map((o) => o.label).join(' · ')}
              </Text>
              <View style={s.stack}>
                {chosen.map((o, i) => (
                  <View key={o.value} style={[s.avatar, i > 0 && s.overlap]}>
                    {o.source ? (
                      <Image
                        source={o.source}
                        resizeMode="contain"
                        style={s.face}
                      />
                    ) : null}
                  </View>
                ))}
              </View>
            </PressableBase>
          );
        }
        return (
          <View key={q.key} style={s.root}>
            <Text variant="question" style={s.head}>
              {q.label}
            </Text>
            <View accessibilityRole="list" style={s.grid}>
              {q.options.map((o) => {
                const at = picks.indexOf(o.value);
                const on = at >= 0;
                return (
                  <PressableBase
                    key={o.value}
                    accessibilityRole={q.pick === 1 ? 'radio' : 'checkbox'}
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={o.label}
                    feedback="small"
                    onPress={() => {
                      haptic('select');
                      if (q.key !== open) onOpenChange(q.key);
                      onValueChange(q.key, toggle(picks, o.value, q.pick));
                    }}
                    style={[s.tile, on && s.tileOn]}
                  >
                    <View style={s.art}>
                      {o.source ? (
                        <Image
                          source={o.source}
                          resizeMode="contain"
                          style={s.image}
                        />
                      ) : null}
                    </View>
                    <Text style={s.label} tone={on ? 'default' : 'muted'}>
                      {o.label}
                    </Text>
                    {on && q.pick > 1 ? (
                      <View style={s.badge}>
                        <Text variant="caption" tone="onPrimary">
                          {at + 1}
                        </Text>
                      </View>
                    ) : null}
                  </PressableBase>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}
