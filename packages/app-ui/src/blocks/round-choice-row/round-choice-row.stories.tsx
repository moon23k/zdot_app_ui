import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { RoundChoiceRow } from './round-choice-row';

const groups = [
  { value: 'apparel', label: '패션', source: sample(64, 200) },
  { value: 'beauty', label: '뷰티', source: sample(65, 200) },
  { value: 'living', label: '리빙', source: sample(66, 200) },
  { value: 'dessert', label: '디저트·베이커리', source: sample(67, 200) },
  { value: 'cafe', label: '커피·티', source: sample(68, 200) },
  { value: 'food', label: '그로서리', source: sample(69, 200) },
];

function Demo() {
  const [value, setValue] = useState('dessert');
  return (
    <Section title="업종 분류">
      <RoundChoiceRow
        items={groups}
        value={value}
        onValueChange={setValue}
        accessibilityLabel="업종 분류"
      />
    </Section>
  );
}

const meta = {
  title: 'Blocks/RoundChoiceRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
