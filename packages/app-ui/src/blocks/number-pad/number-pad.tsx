import { useRef } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { DeleteGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type NumberPadProps = {
  value: string;
  onChange: (next: string) => void;
  maxLength?: number;
  format?: (digits: string) => string;
  placeholder?: string;
  disabled?: boolean;
  deleteLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

export function formatPhoneNumber(digits: string): string {
  const d = digits.replace(/\D/g, '');
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
  if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.layout.sectionGap },
  display: {
    minHeight: t.typography.hero.lineHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  figure: { fontVariant: ['tabular-nums'] },
  pad: { gap: t.space[2] },
  row: { flexDirection: 'row', gap: t.space[2] },
  key: {
    flex: 1,
    height: t.listRow.twoLine,
    borderRadius: t.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { backgroundColor: t.colors.tile },
  spacer: { flex: 1 },
}));

export function NumberPad({
  value,
  onChange,
  maxLength = 11,
  format = formatPhoneNumber,
  placeholder,
  disabled,
  deleteLabel = '지우기',
  testID,
  style,
}: NumberPadProps) {
  const t = useTheme();
  const s = useStyles();
  const digits = value.replace(/\D/g, '').slice(0, maxLength);
  const latest = useRef(digits);
  latest.current = digits;
  const empty = digits.length === 0;

  const send = (next: string) => {
    if (next === latest.current) return;
    haptic('select');
    latest.current = next;
    onChange(next);
  };
  const type = (digit: string) =>
    send((latest.current + digit).slice(0, maxLength));
  const erase = () => send(latest.current.slice(0, -1));
  const clear = () => send('');

  const key = (digit: string) => (
    <PressableBase
      key={digit}
      accessibilityRole="button"
      accessibilityLabel={digit}
      disabled={disabled}
      feedback="surface"
      onPress={() => type(digit)}
      testID={testID ? `${testID}-key-${digit}` : undefined}
      style={[s.key, s.digit]}
    >
      <Text variant="screenTitle" tone="title" style={s.figure}>
        {digit}
      </Text>
    </PressableBase>
  );

  return (
    <View testID={testID} style={[s.root, style]}>
      <View style={s.display}>
        {empty ? (
          <Text variant="hero" tone="muted" weight="regular" numberOfLines={1}>
            {placeholder ?? ''}
          </Text>
        ) : (
          <Text
            variant="hero"
            weight="regular"
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLiveRegion="polite"
            testID={testID ? `${testID}-value` : undefined}
            style={s.figure}
          >
            {format(digits)}
          </Text>
        )}
      </View>
      <View style={s.pad}>
        {ROWS.map((row) => (
          <View key={row[0]} style={s.row}>
            {row.map(key)}
          </View>
        ))}
        <View style={s.row}>
          <View style={s.spacer} />
          {key('0')}
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={deleteLabel}
            disabled={disabled || empty}
            feedback="surface"
            onPress={erase}
            onLongPress={clear}
            testID={testID ? `${testID}-delete` : undefined}
            style={s.key}
          >
            <DeleteGlyph color={t.icon.default} size={t.iconSize.lg} />
          </PressableBase>
        </View>
      </View>
    </View>
  );
}
