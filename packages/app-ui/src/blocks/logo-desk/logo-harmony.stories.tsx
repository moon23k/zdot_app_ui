import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ColorShift } from './color-shift';
import { DeskButton } from './desk-screen';
import { DotSurface } from './dot-surface';
import {
  HarmonyBoard,
  type HarmonyColumn,
  type HarmonyGroup,
} from './harmony-board';
import { HarmonyWheel, RuleGlyph } from './harmony-wheel';
import { TintedLogo } from './tinted-logo';
import { TuneBoard, TuneSlider } from './tune-board';

const uri = 'https://picsum.photos/seed/logo1/300/300';
const frame = { height: 844, width: 390 };
const colorAt = (hue: number, blocked: boolean) =>
  `hsl(${hue}, ${blocked ? 10 : 70}%, ${blocked ? 90 : 50}%)`;
const base = { key: 'base', hue: 22, color: 'hsl(22, 60%, 20%)' };
const ink = (hue: number) => `hsl(${hue}, 60%, 28%)`;
const ground = (hue: number) => `hsl(${hue}, 40%, 94%)`;
const rules: [string, number[]][] = [
  ['보색', [180]],
  ['분할 보색', [150, 210]],
  ['삼각', [120, 240]],
  ['유사색', [30, 330]],
  ['사각', [90, 180, 270]],
  ['무채색+강조', [180]],
];
const group = ([label, angles]: [string, number[]], page: number) =>
  ({
    key: `${label}-${page}`,
    label,
    angles,
    items: [0, 1, 2].map((i) => {
      const hue = (base.hue + angles[i % angles.length]! + page * 12) % 360;
      return {
        key: `${label}-${page}-${i}`,
        label: `${label} ${hue}°`,
        ink: ink(hue),
        ground: ground(hue),
      };
    }),
  }) satisfies HarmonyGroup;
const columns = (pages: number): HarmonyColumn[] =>
  Array.from({ length: pages * 2 }, (_, c) => ({
    key: `c${c}`,
    groups: rules
      .slice((c % 2) * 3, (c % 2) * 3 + 3)
      .map((r) => group(r, Math.floor(c / 2))),
  }));
const wheel = {
  base,
  blocked: 30,
  colorAt,
  dots: [180, 150, 210, 120].map((a) => ({
    key: `d${a}`,
    hue: (base.hue + a) % 360,
    color: ink((base.hue + a) % 360),
  })),
};

function Spread() {
  const [pages, setPages] = useState(2);
  return (
    <View style={frame}>
      <DotSurface>
        <HarmonyBoard
          uri={uri}
          current={{ label: '지금 색' }}
          wheel={wheel}
          columns={columns(pages)}
          onPick={() => {}}
          onEndReached={() => setPages((p) => p + 1)}
        />
      </DotSurface>
    </View>
  );
}

function Tune() {
  const [hue, setHue] = useState(202);
  const [tone, setTone] = useState(28);
  const [toneKey, setToneKey] = useState<string | null>('t2');
  return (
    <View style={frame}>
      <DotSurface>
        <TuneBoard
          uri={uri}
          current={{ label: '지금 색', hue: base.hue, color: base.color }}
          chosen={{
            label: '고른 색',
            hue,
            color: ink(hue),
            ink: ink(hue),
            ground: ground(hue),
          }}
          wheel={{ ...wheel, chosen: { key: 'chosen', hue, color: ink(hue) } }}
          hue={{
            label: '색상',
            value: hue,
            colors: [0, 60, 120, 180, 240, 300, 360].map((h) =>
              colorAt(h, false)
            ),
            blocked: [
              [0, 52],
              [352, 360],
            ],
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
            ink: `hsl(${hue}, 60%, ${12 + i * 8}%)`,
            ground: ground(hue),
          }))}
          toneKey={toneKey}
          onTone={setToneKey}
          action={<DeskButton label="800원" kind="cost" onPress={() => {}} />}
        />
      </DotSurface>
    </View>
  );
}

function Parts() {
  return (
    <View style={[frame, styles.parts]}>
      <HarmonyWheel size={176} {...wheel} />
      <View style={styles.row}>
        {rules.map(([label, angles]) => (
          <RuleGlyph key={label} angles={angles} size={28} color="#888" />
        ))}
      </View>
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
  parts: { gap: 24, padding: 24 },
  row: { flexDirection: 'row', gap: 16 },
  tile: { width: 160, height: 110 },
});

const meta = {
  title: 'Blocks/Logo/LogoHarmony',
  component: Spread,
} satisfies Meta<typeof Spread>;
export default meta;

export const HarmonySpread: StoryObj<typeof meta> = {};
export const TuneColor: StoryObj<typeof meta> = { render: () => <Tune /> };
export const HarmonyParts: StoryObj<typeof meta> = { render: () => <Parts /> };
