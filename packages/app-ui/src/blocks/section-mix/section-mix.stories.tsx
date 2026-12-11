import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { SectionMix, type MixRow } from './section-mix';

const TALL: Record<string, number> = { a: 1.4, b: 1.1, c: 1.25, d: 0.9 };
const seeds = (row: string, n: number) =>
  ['a', 'b', 'c', 'd'].slice(0, n).map((k) => `${row}-${k}`);
const start: MixRow[] = [
  { key: 'intro', title: '첫 화면', candidates: seeds('intro', 4), picked: 0 },
  { key: 'points', title: '특징', candidates: seeds('points', 3), picked: 1 },
  { key: 'scene', title: '장면', candidates: seeds('scene', 3), picked: 0 },
  {
    key: 'spec',
    title: '상품 정보',
    candidates: ['spec-a'],
    picked: 0,
    locked: true,
  },
];

function Card({ id, width }: { id: string; width: number }) {
  const tall = TALL[id.slice(-1)] ?? 1;
  return (
    <View style={{ width, height: width * tall }}>
      <Image
        source={{ uri: `https://picsum.photos/seed/${id}/400/500` }}
        style={{ width, height: width * tall }}
      />
    </View>
  );
}

function Mix() {
  const [rows, setRows] = useState(
    start.map((row) =>
      row.locked
        ? row
        : {
            ...row,
            more: {
              cost: 200,
              label: `${row.title} 더 만들기`,
              onPress: () => {},
            },
          }
    )
  );
  const [overview, setOverview] = useState(false);
  const edit = (key: string, change: (row: MixRow) => MixRow) =>
    setRows((now) => now.map((row) => (row.key === key ? change(row) : row)));
  return (
    <View style={{ width: 390, height: 844 }}>
      <SectionMix
        rows={rows}
        renderCard={(_, id, width) => <Card id={id} width={width} />}
        onPick={(key, index) => edit(key, (row) => ({ ...row, picked: index }))}
        onPin={(key) => edit(key, (row) => ({ ...row, pinned: !row.pinned }))}
        overview={overview}
        onOverview={setOverview}
        onClose={() => {}}
        settings={{ label: '스타일', onPress: () => {} }}
        shuffle={{ label: '섞기', onPress: () => {} }}
        again={{ label: '모두 다시 만들기', cost: 1000, onPress: () => {} }}
        primary={{ label: '이 조합으로', onPress: () => {} }}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/Detail/SectionMix',
  component: Mix,
} satisfies Meta<typeof Mix>;
export default meta;

export const Rows: StoryObj<typeof meta> = {};
