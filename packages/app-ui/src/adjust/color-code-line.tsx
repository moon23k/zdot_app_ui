import { useEffect, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Field } from '../components/field/field';
import { Text } from '../components/text/text';
import { makeStyles } from '../utils/styles';
import { hexToHsl } from './hsl';
import { SpectrumPlane } from './spectrum-plane';

export type ColorCodeLineProps = {
  color: string;
  onChange: (hex: string) => void;
  label: string;
  codeLabel: string;
  style?: StyleProp<ViewStyle>;
};

const HEX = /^[0-9A-Fa-f]{6}$/;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  plane: { flex: 1 },
  code: { width: t.space[16] + t.space[12] },
}));

export function ColorCodeLine({
  color,
  onChange,
  label,
  codeLabel,
  style,
}: ColorCodeLineProps) {
  const s = useStyles();
  const [h, , l] = hexToHsl(color);
  const [code, setCode] = useState(color.replace('#', '').toUpperCase());
  useEffect(() => {
    setCode(color.replace('#', '').toUpperCase());
  }, [color]);
  return (
    <View style={[s.row, style]}>
      <SpectrumPlane
        hue={h}
        lightness={l}
        onChange={(_, __, hex) => onChange(hex)}
        label={label}
        style={s.plane}
      />
      <View style={s.code}>
        <Field
          accessibilityLabel={codeLabel}
          value={code}
          maxLength={6}
          autoCapitalize="characters"
          autoCorrect={false}
          leading={
            <Text variant="body" tone="muted">
              #
            </Text>
          }
          onChangeText={(text) => {
            setCode(text);
            if (HEX.test(text)) onChange(`#${text.toLowerCase()}`);
          }}
        />
      </View>
    </View>
  );
}
