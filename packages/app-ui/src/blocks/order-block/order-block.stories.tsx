import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { SwipeAction } from './order-block';

const meta = {
  title: 'Blocks/SwipeAction',
  component: SwipeAction,
  args: { label: '발송 처리' },
} satisfies Meta<typeof SwipeAction>;
export default meta;

export const Swiped: StoryObj<typeof meta> = {};
