import { Image, View } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { CheckGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { FloatingCard } from './floating-card';
import { scaled, useUnit } from './stage';

export type DeskChoice = {
  key: string;
  label: string;
  uris: readonly string[];
};

export type StyleFanProps = {
  forms: readonly DeskChoice[];
  form: string;
  onForm: (key: string) => void;
  styles: readonly DeskChoice[];
  picked: readonly string[];
  onToggle: (key: string) => void;
  focus?: string | null;
};

const STAGE = { width: 390, height: 600 };
const FORM = 44;
const FORM_GAP = 16;
const PREVIEW = [
  { x: 52, y: 111, width: 124, rotate: -5, z: 0 },
  { x: 125, y: 139, width: 140, rotate: 0, z: 2 },
  { x: 212, y: 106, width: 124, rotate: 5, z: 1 },
];
const FAN = {
  y: 420,
  width: 100,
  height: 146,
  side: 12,
  lift: 40,
  tilt: 10,
  arc: 14,
};
const SHOW_PICKED = 0.62;
const SHOW_REST = 0.38;

const useStyles = makeStyles((t) => ({
  stage: { alignSelf: 'center' },
  forms: {
    position: 'absolute',
    top: t.space[2],
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: FORM_GAP,
  },
  form: {
    width: FORM,
    height: FORM,
    borderRadius: t.radius.full,
    padding: t.space[1] / 2,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.float,
  },
  formOn: {
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  formInner: {
    flex: 1,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: t.radius.full,
  },
  half: { flex: 1, height: '100%' },
  formCheck: {
    position: 'absolute',
    top: -t.space[1],
    right: -t.space[1],
    width: t.iconSize.md,
    height: t.iconSize.md,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  fill: { width: '100%', height: '100%' },
  fanBody: {
    flex: 1,
    alignSelf: 'stretch',
    padding: t.space[1],
    gap: t.space[1],
  },
  fanTop: { flex: 62, borderRadius: t.radius.lg, overflow: 'hidden' },
  fanRow: { flex: 38, flexDirection: 'row', gap: t.space[1] },
  fanSmall: { flex: 1, borderRadius: t.radius.md, overflow: 'hidden' },
}));

export function fanFrames(
  count: number,
  picked: readonly boolean[],
  width: number,
  u: number
) {
  const avail = width - FAN.side * 2 * u;
  const steps = picked.slice(0, -1).map((on) => (on ? SHOW_PICKED : SHOW_REST));
  const share = 1 + steps.reduce((a, b) => a + b, 0);
  const cardW = Math.min(FAN.width * u, avail / share);
  const cardH = (cardW * FAN.height) / FAN.width;
  const used = cardW * share;
  let x = (width - used) / 2;
  return Array.from({ length: count }, (_, i) => {
    const mid = (count - 1) / 2 || 1;
    const k = (i - mid) / mid;
    const on = picked[i] ?? false;
    const frame = {
      x,
      y: FAN.y * u + FAN.arc * u * k * k - (on ? FAN.lift * u : 0),
      width: cardW,
      height: cardH,
      rotate: FAN.tilt * k * (on ? 0.5 : 1),
      z: i + 1,
    };
    x += cardW * (steps[i] ?? 0);
    return frame;
  });
}

function Half({ uri }: { uri?: string }) {
  const s = useStyles();
  return uri ? (
    <Image source={{ uri }} resizeMode="cover" style={s.half} />
  ) : null;
}

export function StyleFan({
  forms,
  form,
  onForm,
  styles,
  picked,
  onToggle,
  focus,
}: StyleFanProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const width = STAGE.width * u;
  const shown =
    styles.find((x) => x.key === focus) ??
    styles.find((x) => picked.includes(x.key)) ??
    styles[0];
  const frames = fanFrames(
    styles.length,
    styles.map((x) => picked.includes(x.key)),
    width,
    u
  );
  return (
    <View style={[s.stage, { width, height: STAGE.height * u }]}>
      <View accessibilityRole="radiogroup" style={s.forms}>
        {forms.map((item) => {
          const on = item.key === form;
          return (
            <PressableBase
              key={item.key}
              accessibilityRole="radio"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: on }}
              feedback="small"
              onPress={() => onForm(item.key)}
              style={[s.form, on && s.formOn]}
            >
              <View style={s.formInner}>
                {item.uris.slice(0, 2).map((uri) => (
                  <Half key={uri} uri={uri} />
                ))}
              </View>
              {on ? (
                <View style={s.formCheck}>
                  <CheckGlyph color={t.icon.onAccent} size={t.iconSize.sm} />
                </View>
              ) : null}
            </PressableBase>
          );
        })}
      </View>
      {shown
        ? shown.uris.slice(0, PREVIEW.length).map((uri, i) => (
            <FloatingCard
              key={`${shown.key}-${uri}`}
              frame={scaled(u, PREVIEW[i]!)}
              accessibilityLabel={shown.label}
            >
              <Image source={{ uri }} resizeMode="cover" style={s.fill} />
            </FloatingCard>
          ))
        : null}
      {styles.map((item, i) => {
        const on = picked.includes(item.key);
        const [top, ...rest] = item.uris;
        return (
          <FloatingCard
            key={item.key}
            frame={frames[i]}
            radius="xl"
            selected={on}
            onPress={() => onToggle(item.key)}
            accessibilityLabel={item.label}
          >
            <View style={s.fanBody}>
              <View style={s.fanTop}>
                {top ? (
                  <Image
                    source={{ uri: top }}
                    resizeMode="cover"
                    style={s.fill}
                  />
                ) : null}
              </View>
              <View style={s.fanRow}>
                {rest.slice(0, 2).map((uri) => (
                  <View key={uri} style={s.fanSmall}>
                    <Image source={{ uri }} resizeMode="cover" style={s.fill} />
                  </View>
                ))}
              </View>
            </View>
          </FloatingCard>
        );
      })}
    </View>
  );
}
