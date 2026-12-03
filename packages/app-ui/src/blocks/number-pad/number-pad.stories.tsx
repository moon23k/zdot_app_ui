import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { NumberPad } from './number-pad';

const meta = {
  title: 'Blocks/NumberPad',
  component: NumberPad,
  args: {
    value: '',
    onChange: () => {},
    placeholder: '010-0000-0000',
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <NumberPad {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof NumberPad>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};

export const Typed: StoryObj<typeof meta> = {
  args: { value: '01012345678' },
};

export const Disabled: StoryObj<typeof meta> = {
  args: { value: '0101234', disabled: true },
};
