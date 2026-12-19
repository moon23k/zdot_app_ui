import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../utils/styles';
import { ColorCodeLine } from './color-code-line';
import { MotionTiles, type MotionTileEffect } from './motion-tiles';
import { PhotoReel, type PhotoReelItem } from './photo-reel';
import { RingRuler } from './ring-ruler';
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
  const [hex, setHex] = useState('#4e3222');
  const [reel, setReel] = useState<PhotoReelItem[]>([
    { key: 'a', uri: PHOTO, label: '1번 사진' },
    { key: 'b', uri: BACK, label: '2번 사진' },
  ]);
  const [axis, setAxis] = useState('blur');
  const [level, setLevel] = useState({ blur: 46, light: 50 });
  return (
    <View style={s.root}>
      <PhotoReel
        items={reel}
        selected="a"
        onSelect={() => undefined}
        onMove={setReel}
        onRemove={(key) => setReel(reel.filter((item) => item.key !== key))}
        onAdd={() => undefined}
        addLabel="사진 추가"
      />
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
      <ColorCodeLine
        color={hex}
        onChange={setHex}
        label="색 스펙트럼"
        codeLabel="색 코드"
      />
      <RingRuler
        items={[
          { key: 'blur', label: '흐림 효과', shown: String(level.blur) },
          { key: 'light', label: '밝기', shown: String(level.light - 50) },
        ]}
        selected={axis}
        onSelect={setAxis}
        value={axis === 'blur' ? level.blur : level.light}
        onChange={(v) => setLevel({ ...level, [axis]: v })}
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
