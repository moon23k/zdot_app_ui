import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { CheckList } from './check-list';

const KINDS = [
  { value: 'biz', label: '사업자등록증' },
  { value: 'mail', label: '통신판매업 신고증' },
  { value: 'food', label: '영업 신고증' },
] as const;

const DAYS = ['월', '화', '수', '목', '금', '토', '일'].map((d) => ({
  value: d,
  label: `${d}요일`,
}));

function Demo() {
  const [kind, setKind] = useState<string | null>('biz');
  const [days, setDays] = useState<string[]>(['토', '일']);
  return (
    <>
      <Section title="유의사항">
        <CheckList
          items={[
            '이름 · 휴대폰 번호가 삭제되고 복구할 수 없어요.',
            '모든 기기에서 로그아웃돼요.',
          ]}
        />
      </Section>
      <Section title="하나 선택">
        <CheckList items={KINDS} value={kind} onValueChange={setKind} />
      </Section>
      <Section title="여러 개 선택">
        <CheckList multiple items={DAYS} value={days} onValueChange={setDays} />
      </Section>
    </>
  );
}

const meta = { title: 'Components/CheckList', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
