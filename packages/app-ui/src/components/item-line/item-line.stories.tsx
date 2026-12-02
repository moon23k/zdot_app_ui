import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section, sample } from '../../__stories__/helpers';
import { ItemLine } from './item-line';

function Demo() {
  return (
    <Column>
      <Section title="주문 상세 상품 줄 · 사진 84">
        <ItemLine
          size="lg"
          image={sample(30, 240).uri}
          title="우드 트레이"
          caption="1개"
          amount="32,000원"
        />
      </Section>
      <Section title="목록 줄 · 사진 64">
        <ItemLine
          image={sample(106, 200).uri}
          title="한정 수제 화병"
          caption="단골 손님 · 1개"
          amount="68,000원"
          flag="3일 남음"
          onPress={() => {}}
        />
        <ItemLine
          title="사진 없는 상품"
          caption="옵션 없음 · 2개"
          amount="12,000원"
        />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/ItemLine',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <Section title="주문 상세 상품 줄 · 불러오는 중">
        <ItemLine loading size="lg" />
        <ItemLine
          size="lg"
          image={sample(30, 240).uri}
          title="우드 트레이"
          caption="1개"
          amount="32,000원"
        />
      </Section>
      <Section title="목록 줄 · 불러오는 중">
        <ItemLine loading flag />
        <ItemLine loading />
      </Section>
    </Column>
  ),
};
