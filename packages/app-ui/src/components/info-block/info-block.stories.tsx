import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { InfoBlock } from './info-block';

function Demo() {
  return (
    <Column>
      <Section title="받는 곳">
        <InfoBlock
          label="받는 곳"
          value="서울 강남구 테헤란로 152"
          caption="06236 · 단골 손님 · 010-2000-0001"
        />
      </Section>
      <Section title="보조 줄 없음">
        <InfoBlock label="배송 메모" value="문 앞에 놓아 주세요" />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/InfoBlock',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <Section title="받는 곳 · 불러오는 중">
        <InfoBlock loading label="받는 곳" caption />
        <InfoBlock
          label="받는 곳"
          value="서울 강남구 테헤란로 152"
          caption="06236 · 단골 손님 · 010-2000-0001"
        />
      </Section>
      <Section title="여러 줄 · 불러오는 중">
        <InfoBlock loading label="배송 메모" lines={2} />
      </Section>
    </Column>
  ),
};
