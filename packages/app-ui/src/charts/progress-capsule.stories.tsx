import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { ProgressCapsule } from './progress-capsule';

const steps = [
  { key: 'photo', label: '사진', value: 1 },
  { key: 'text', label: '글', value: 0.5 },
  { key: 'compose', label: '구성', value: 0 },
  { key: 'finish', label: '마무리', value: 0 },
];

const meta = {
  title: 'Charts/ProgressCapsule',
  component: ProgressCapsule,
  args: { value: 0.41, steps },
} satisfies Meta<typeof ProgressCapsule>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};
export const Done: StoryObj<typeof meta> = {
  args: {
    value: 1,
    done: true,
    onPress: () => {},
    steps: steps.map((step) => ({ ...step, value: 1 })),
  },
};
