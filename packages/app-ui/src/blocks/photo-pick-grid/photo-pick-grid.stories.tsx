import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { PhotoPickGrid } from './photo-pick-grid';

const useStyles = makeStyles((t) => ({
  root: { width: 390, backgroundColor: t.colors.surface },
}));

const IDS = [1060, 1080, 225, 30, 42, 63, 102, 292, 431, 365, 312, 326];

const items = IDS.map((id) => ({ key: String(id), image: sample(id).uri }));

function Demo() {
  const s = useStyles();
  const [value, setValue] = useState<string[]>(['1060', '1080']);
  return (
    <View style={s.root}>
      <PhotoPickGrid
        items={items}
        value={value}
        onValueChange={setValue}
        max={10}
        onDone={() => {}}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/PhotoPickGrid',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

function LoadingDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <PhotoPickGrid
        loading
        items={[]}
        value={[]}
        onValueChange={() => {}}
        onDone={() => {}}
      />
    </View>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};

function EmptyDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <PhotoPickGrid
        items={[]}
        value={[]}
        onValueChange={() => {}}
        onDone={() => {}}
        empty={{ title: '판매 중인 상품이 없어요' }}
      />
    </View>
  );
}

export const Empty: StoryObj<typeof meta> = {
  render: () => <EmptyDemo />,
};
