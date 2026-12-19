import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../utils/styles';
import { MotionTiles, type MotionTileEffect } from './motion-tiles';
import { SpectrumPlane } from './spectrum-plane';
import { SwatchStrip } from './swatch-strip';

const PHOTO = 'https://picsum.photos/seed/zdot-bread/400/500';
const BACK = 'https://picsum.photos/seed/zdot-latte/400/500';

const useStyles = makeStyles((t) => ({
  root: {
    width: 390,
    gap: t.space[4],
    paddingVertical: t.space[6],
    backgroundColor: t.colors.surface,
  },
  pad: { marginHorizontal: t.layout.screenX },
}));

function Demo() {
  const s = useStyles();
  const [bg, setBg] = useState('c2');
  const [effect, setEffect] = useState<MotionTileEffect>('push');
  const [tone, setTone] = useState({ h: 24, l: 25 });
  return (
    <View style={s.root}>
      <SwatchStrip
        selected={bg}
        onPress={setBg}
        items={[
          { key: 'wheel', kind: 'spectrum', label: '다른 색' },
          { key: 'c1', kind: 'color', color: '#1d120c', label: '짙은 밤색' },
          { key: 'c2', kind: 'color', color: '#3a2416', label: '코코아' },
          { key: 'c3', kind: 'color', color: '#d58a4a', label: '구운 주황' },
          {
            key: 'g1',
            kind: 'gradient',
            colors: ['#6a4630', '#1d120c'],
            label: '그라데이션 1',
          },
          { key: 'p1', kind: 'image', uri: PHOTO, label: '배경 사진' },
        ]}
      />
      <SpectrumPlane
        style={s.pad}
        hue={tone.h}
        lightness={tone.l}
        onChange={(h, l) => setTone({ h, l })}
        label="색 스펙트럼"
      />
      <MotionTiles
        selected={effect}
        onSelect={setEffect}
        front={PHOTO}
        back={BACK}
        items={[
          { key: 'none', label: '없음' },
          { key: 'fade', label: '페이드' },
          { key: 'push', label: '밀기' },
          { key: 'stack', label: '쌓기' },
          { key: 'zoom', label: '확대' },
          { key: 'coverflow', label: '커버플로' },
          { key: 'flip', label: '뒤집기' },
        ]}
      />
    </View>
  );
}

const meta = {
  title: 'Adjust/HeroStrips',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
