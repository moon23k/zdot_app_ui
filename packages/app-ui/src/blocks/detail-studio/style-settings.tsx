import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';
import {
  ColorSwatchPicker,
  type ColorSwatch,
} from '../color-swatch-picker/color-swatch-picker';
import { FontPicker } from '../detail-editor/font-picker';
import type { DetailFont } from '../detail-editor/detail-types';

export type StyleSettingsProps = {
  color: string;
  colors: readonly ColorSwatch[];
  onColorChange: (color: string) => void;
  font: DetailFont;
  onFontChange: (font: DetailFont) => void;
  sample: string;
  colorLabel?: string;
  fontLabel?: string;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[5], paddingTop: t.space[1] },
  group: { gap: t.space[2], paddingHorizontal: t.space[4] },
  label: { paddingHorizontal: t.space[1] },
  swatches: { paddingHorizontal: t.space[1] },
}));

export function StyleSettings({
  color,
  colors,
  onColorChange,
  font,
  onFontChange,
  sample,
  colorLabel = '색',
  fontLabel = '글꼴',
}: StyleSettingsProps) {
  const s = useStyles();
  return (
    <View style={s.root}>
      <View style={s.group}>
        <Text
          variant="caption"
          tone="muted"
          accessibilityRole="header"
          style={s.label}
        >
          {colorLabel}
        </Text>
        <ColorSwatchPicker
          variant="row"
          style={s.swatches}
          colors={colors}
          value={color}
          onValueChange={onColorChange}
        />
      </View>
      <View style={s.group}>
        <Text
          variant="caption"
          tone="muted"
          accessibilityRole="header"
          style={s.label}
        >
          {fontLabel}
        </Text>
        <FontPicker
          variant="tiles"
          value={font}
          onValueChange={onFontChange}
          sample={sample}
        />
      </View>
    </View>
  );
}
