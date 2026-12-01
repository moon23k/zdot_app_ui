import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { SendBar } from './send-bar';

const meta = {
  title: 'Blocks/SendBar',
  component: SendBar,
  args: {
    value: '',
    onChangeText: () => {},
    onSend: () => {},
    placeholder: '메시지를 입력해 주세요',
  },
} satisfies Meta<typeof SendBar>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};

export const Desk: StoryObj<typeof meta> = {
  args: {
    value: '사진 잘 받았어요. 확인 후 바로 안내해 드릴게요',
    onAttach: () => {},
    ai: true,
  },
};
