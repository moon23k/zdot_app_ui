import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { TrendHead } from './trend-head';

const meta: Meta<typeof TrendHead> = {
  title: 'Components/TrendHead',
  component: TrendHead,
};
export default meta;

export const Default: StoryObj<typeof TrendHead> = {
  args: {
    label: '오늘 순매출',
    value: '182,000원',
    note: '지난주 목요일보다 40,000원 ↑',
    noteTone: 'primary',
    data: [148000, 96000, 212000, 180000, 244000, 222000, 182000],
  },
};
