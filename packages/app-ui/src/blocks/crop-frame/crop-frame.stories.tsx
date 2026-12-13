import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { CropFrame } from './crop-frame';

const meta = {
  title: 'Blocks/CropFrame',
  component: CropFrame,
  args: {
    open: true,
    uri: 'https://picsum.photos/seed/zdot-crop/900/600',
    ratio: 1.5,
    aspect: 4 / 3,
    aspectLabel: '첫 화면',
    onCancel: () => {},
    onDone: () => {},
  },
} satisfies Meta<typeof CropFrame>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
