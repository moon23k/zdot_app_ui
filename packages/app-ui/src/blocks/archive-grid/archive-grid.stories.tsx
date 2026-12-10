import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { ArchiveGrid, type ArchiveGridItem } from './archive-grid';

const useStyles = makeStyles((t) => ({
  root: { width: 390, backgroundColor: t.colors.surface },
}));

const today: ArchiveGridItem[] = [
  { key: 'g1', uri: sample(1060).uri, mark: 'generate' },
  { key: 'g2', uri: sample(1080).uri, mark: 'generate' },
  { key: 'g3', uri: sample(225).uri, mark: 'generate' },
  { key: 'e1', uri: sample(30).uri, mark: 'edit' },
  { key: 'l1', uri: sample(42).uri, logo: true, locked: true },
];

const before: ArchiveGridItem[] = [63, 102, 292, 431, 365, 312].map((id) => ({
  key: String(id),
  uri: sample(id).uri,
}));

function Demo({ selecting }: { selecting?: boolean }) {
  const s = useStyles();
  const [selected, setSelected] = useState<string[]>(['g2']);
  const toggle = (key: string) =>
    setSelected((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
    );
  return (
    <View style={s.root}>
      <ArchiveGrid
        title="12월 10일"
        count="5장"
        items={today}
        onPress={selecting ? toggle : () => {}}
        selecting={selecting}
        selected={selected}
      />
      <ArchiveGrid
        title="12월 9일"
        count="6장"
        items={before}
        onPress={selecting ? toggle : () => {}}
        selecting={selecting}
        selected={selected}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/ArchiveGrid',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Selecting: StoryObj<typeof meta> = { args: { selecting: true } };

function LoadingDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <ArchiveGrid loading />
    </View>
  );
}

export const Loading: StoryObj<typeof meta> = { render: () => <LoadingDemo /> };
