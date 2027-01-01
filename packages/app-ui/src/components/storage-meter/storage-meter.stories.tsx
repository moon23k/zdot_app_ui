import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Section } from '../../__stories__/helpers';
import { StorageDot, StorageMeter } from './storage-meter';

function Demo() {
  return (
    <Section title="default">
      <StorageMeter used="3.7GB" total="10GB" />
    </Section>
  );
}

const meta = {
  title: 'Components/StorageMeter',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Dot: StoryObj<typeof meta> = {
  render: () => (
    <Section title="dot">
      <StorageDot index={0} />
    </Section>
  ),
};
