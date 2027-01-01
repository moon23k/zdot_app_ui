import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Column } from '../../__stories__/helpers';
import { SegmentedControl } from '../segmented-control/segmented-control';
import { Switch } from '../switch/switch';
import { Field } from '../field/field';
import { Group } from '../../templates/group';
import { FormCard, FormRow, QuickChips } from './form-card';

function plus(value: string, add: number) {
  const next = (Number(value.replace(/,/g, '')) || 0) + add;
  return next.toLocaleString('ko-KR');
}

function Demo() {
  const [kind, setKind] = useState<'free' | 'paid' | 'over'>('over');
  const [fee, setFee] = useState('3,000');
  const [free, setFree] = useState('50,000');
  const [island, setIsland] = useState(false);
  const [rate, setRate] = useState('1');
  const [days, setDays] = useState('365');
  return (
    <Column>
      <FormCard>
        <Group>
          <Field
            label="적립률"
            unit="%"
            keyboardType="number-pad"
            value={rate}
            onChangeText={setRate}
          />
          <Field
            label="유효 기간"
            unit="일"
            keyboardType="number-pad"
            value={days}
            onChangeText={setDays}
          />
        </Group>
      </FormCard>
      <FormCard>
        <Group>
          <SegmentedControl
            items={[
              { value: 'free', label: '무료' },
              { value: 'paid', label: '유료' },
              { value: 'over', label: '조건부 무료' },
            ]}
            value={kind}
            onValueChange={setKind}
          />
          <Field
            label="기본 배송비"
            unit="원"
            keyboardType="number-pad"
            value={fee}
            onChangeText={setFee}
          />
          <Field
            label="무료 배송 기준"
            unit="원"
            keyboardType="number-pad"
            value={free}
            onChangeText={setFree}
          />
          <QuickChips
            items={[
              { label: '+1만', onPress: () => setFree(plus(free, 10000)) },
              { label: '+5만', onPress: () => setFree(plus(free, 50000)) },
              { label: '+10만', onPress: () => setFree(plus(free, 100000)) },
            ]}
          />
        </Group>
      </FormCard>
      <FormCard title="지역 추가 배송비">
        <Group>
          <Field label="제주" unit="원" value="3,000" />
          <Field label="할인 전 가격" unit="원" value="" placeholder="없음" />
        </Group>
        <FormRow label="도서산간 추가비 받기">
          <Switch value={island} onValueChange={setIsland} />
        </FormRow>
      </FormCard>
      <FormCard
        title="발주 확인 대기"
        footer={{ label: '전체보기 5', onPress: () => {} }}
      >
        <FormRow label="린넨 쿠션" />
        <FormRow label="도자기 머그" />
      </FormCard>
      <FormCard title="초대 중" count={2}>
        <QuickChips
          items={[
            { label: '+1,000', onPress: () => {} },
            { label: '+5,000', onPress: () => {} },
          ]}
        />
      </FormCard>
    </Column>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/FormCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
