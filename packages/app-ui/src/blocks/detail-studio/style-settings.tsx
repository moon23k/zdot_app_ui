import { View } from 'react-native';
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
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[5], paddingTop: t.space[1] },
  group: { paddingHorizontal: t.space[4] },
  swatches: { paddingHorizontal: t.space[1] },
}));

export function StyleSettings({
  color,
  colors,
  onColorChange,
  font,
  onFontChange,
}: StyleSettingsProps) {
  const s = useStyles();
  return (
    <View style={s.root}>
      <View style={s.group}>
        <ColorSwatchPicker
          variant="row"
          style={s.swatches}
          colors={colors}
          value={color}
          onValueChange={onColorChange}
        />
      </View>
      <View style={s.group}>
        <FontPicker variant="tiles" value={font} onValueChange={onFontChange} />
      </View>
    </View>
  );
}
