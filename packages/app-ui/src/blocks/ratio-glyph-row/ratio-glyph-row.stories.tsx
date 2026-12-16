import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { RatioGlyphRow } from './ratio-glyph-row';

const useStyles = makeStyles((t) => ({
  root: {
    width: 390,
    gap: t.space[6],
    paddingVertical: t.space[6],
    backgroundColor: t.colors.surface,
  },
}));

const RATIOS = [
  { key: 'original', label: '원본', ratio: 'original' as const },
  { key: '1:1', label: '1:1', ratio: 1 },
  { key: '4:5', label: '4:5', ratio: 4 / 5 },
  { key: '4:3', label: '4:3', ratio: 4 / 3 },
  { key: '3:2', label: '3:2', ratio: 3 / 2 },
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
  { key: '9:16', label: '9:16', ratio: 9 / 16 },
];

const SHAPES = [
  { key: 'square', label: '네모', ratio: 1 },
  { key: 'round', label: '둥근 네모', shape: 'round' as const },
  { key: 'arch', label: '아치', shape: 'arch' as const },
  { key: 'circle', label: '원', shape: 'circle' as const },
];

function Demo() {
  const s = useStyles();
  const [ratio, setRatio] = useState('4:3');
  const [shape, setShape] = useState('round');
  return (
    <View style={s.root}>
      <RatioGlyphRow items={RATIOS} value={ratio} onValueChange={setRatio} />
      <RatioGlyphRow items={SHAPES} value={shape} onValueChange={setShape} />
      <RatioGlyphRow
        fit
        items={RATIOS.slice(0, 5)}
        value={ratio}
        onValueChange={setRatio}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/RatioGlyphRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
