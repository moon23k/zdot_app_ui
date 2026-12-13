import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { ColorDeck } from './color-deck';

const items = [
  {
    key: 'a',
    color: '#B5473A',
    name: '로 시더',
    caption: 'RAW CEDAR',
    code: 'RR 57',
  },
  {
    key: 'b',
    color: '#9C4A4F',
    name: '로스트 라즈베리',
    caption: 'LOST RASPBERRY',
    code: 'RR 58',
  },
  {
    key: 'c',
    color: '#A8564A',
    name: '로스트 코랄',
    caption: 'LOST CORAL',
    code: 'RR 59',
  },
  {
    key: 'd',
    color: '#6B3A3A',
    name: '앤티크 코도반',
    caption: 'ANTIQUE CORDOVAN',
    code: 'RR 60',
  },
  {
    key: 'e',
    color: '#4E2A2A',
    name: '다크 코도반',
    caption: 'DARK CORDOVAN',
    code: 'RR 61',
  },
  {
    key: 'f',
    color: '#8E2F2B',
    name: '레드 시더',
    caption: 'RED CEDAR',
    code: 'RR 62',
  },
];

const useStyles = makeStyles((t) => ({
  root: { height: 640, padding: t.space[4] },
}));

function Demo() {
  const s = useStyles();
  const [value, setValue] = useState<string | null>('a');
  return (
    <View style={s.root}>
      <ColorDeck items={items} value={value} onValueChange={setValue} />
    </View>
  );
}

const meta = { title: 'Blocks/ColorDeck', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
