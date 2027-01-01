import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { EmptySlots } from './empty-slots';

const noop = () => {};

function Demo() {
  return (
    <Column>
      <Section title="twoLine">
        <EmptySlots label="답변 추가" onAdd={noop} />
      </Section>
      <Section title="oneLine">
        <EmptySlots label="품목 추가" onAdd={noop} size="oneLine" />
      </Section>
      <Section title="photo">
        <EmptySlots label="상품 추가" onAdd={noop} size="photo" count={1} />
      </Section>
      <Section title="count 0">
        <EmptySlots label="행사 배너 추가" onAdd={noop} count={0} />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/EmptySlots',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
