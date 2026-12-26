import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { PickField } from './pick-field';

function Demo() {
  return (
    <Section title="값 · 빈 값 · 오류 · 읽기 전용">
      <Column>
        <PickField label="카테고리" value="머그컵" onPress={() => {}} />
        <PickField
          label="카테고리"
          value=""
          placeholder="없음"
          onPress={() => {}}
        />
        <PickField
          label="신청 마감"
          value="1월 12일"
          error="신청 마감은 날짜 이전으로 골라 주세요"
          onPress={() => {}}
        />
        <PickField
          label="카테고리"
          value="머그컵"
          readOnly
          onPress={() => {}}
        />
      </Column>
    </Section>
  );
}

const meta = {
  title: 'Components/PickField',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
