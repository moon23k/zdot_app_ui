import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Phone } from '../../__stories__/phone';
import { ColorShift } from './color-shift';
import { DeskButton, DeskScreen } from './desk-screen';
import { TintedLogo } from './tinted-logo';
import { TuneBoard, TuneSlider } from './tune-board';

const uri = 'https://picsum.photos/seed/logo1/300/300';
const frame = { height: 844, width: 390 };
const hex = (h: number, s: number, l: number) =>
  `#${[0, 8, 4]
    .map((n) => {
      const k = (n + h / 30) % 12;
      const reach = (s / 100) * Math.min(l / 100, 1 - l / 100);
      const v = l / 100 - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(v * 255)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
const ink = (hue: number) => hex(hue, 60, 28);
const ground = (hue: number) => hex(hue, 40, 94);

function Tune() {
  const [hue, setHue] = useState(202);
  const [tone, setTone] = useState(28);
  const [toneKey, setToneKey] = useState<string | null>('t2');
  return (
    <View style={styles.phone}>
      <Phone>
        <DeskScreen left={{ icon: 'back', label: '뒤로', onPress: () => {} }}>
          <TuneBoard
            uri={uri}
            current={{ label: '지금 색', color: 'hsl(22, 60%, 20%)' }}
            chosen={{
              label: '고른 색',
              color: ink(hue),
              ink: ink(hue),
              ground: ground(hue),
            }}
            hue={{
              label: '색상',
              value: hue,
              colors: [0, 60, 120, 180, 240, 300, 360].map(
                (h) => `hsl(${h}, 70%, 50%)`
              ),
              knob: ink(hue),
              onChange: setHue,
            }}
            tone={{
              label: '톤',
              value: tone,
              colors: ['hsl(0, 0%, 0%)', ink(hue), ground(hue)],
              knob: ink(hue),
              onChange: setTone,
            }}
            tones={[0, 1, 2, 3, 4].map((i) => ({
              key: `t${i}`,
              label: `톤 ${i + 1}`,
              ink: hex(hue, 60, 12 + i * 8),
              ground: ground(hue),
            }))}
            toneKey={toneKey}
            onTone={setToneKey}
            action={<DeskButton label="800원" kind="cost" onPress={() => {}} />}
          />
        </DeskScreen>
      </Phone>
    </View>
  );
}

function Parts() {
  return (
    <View style={[frame, styles.parts]}>
      <View style={styles.tile}>
        <TintedLogo uri={uri} ink={ink(202)} ground={ground(202)} />
      </View>
      <ColorShift
        uri={uri}
        label="색 바뀜"
        to={{ ink: ink(202), ground: ground(202) }}
      />
      <TuneSlider
        label="톤"
        value={40}
        min={1}
        max={100}
        colors={['hsl(0, 0%, 0%)', ink(202), ground(202)]}
        knob={ink(202)}
        onChange={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { position: 'absolute', top: 0, left: 0 },
  parts: { gap: 24, padding: 24 },
  tile: { width: 160, height: 110 },
});

const meta = {
  title: 'Blocks/Logo/LogoTune',
  component: Tune,
} satisfies Meta<typeof Tune>;
export default meta;

export const TuneColor: StoryObj<typeof meta> = {};
export const TuneParts: StoryObj<typeof meta> = { render: () => <Parts /> };
