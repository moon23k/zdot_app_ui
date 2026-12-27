import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { SwatchStack } from './preview-row';

const meta = {
  title: 'Components/SwatchStack',
  component: SwatchStack,
  args: { colors: ['#2f5d8c', '#c9d6e4', '#f3efe8'] },
} satisfies Meta<typeof SwatchStack>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
