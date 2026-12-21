import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { RoundChoiceGrid } from './round-choice-grid';

const groups = [
  { value: 'apparel', label: '패션', source: sample(64, 200) },
  { value: 'fashion', label: '슈즈·백·액세서리', source: sample(70, 200) },
  { value: 'jewelry', label: '주얼리·워치', source: sample(71, 200) },
  { value: 'beauty', label: '뷰티', source: sample(65, 200) },
  { value: 'living', label: '리빙', source: sample(66, 200) },
  { value: 'dessert', label: '디저트·베이커리', source: sample(67, 200) },
  { value: 'cafe', label: '커피·티', source: sample(68, 200) },
  { value: 'food', label: '델리·그로서리', source: sample(69, 200) },
  { value: 'wellness', label: '웰니스', source: sample(72, 200) },
];

function Demo() {
  const [value, setValue] = useState('dessert');
  return (
    <Section title="업종">
      <RoundChoiceGrid
        items={groups}
        value={value}
        onValueChange={setValue}
        accessibilityLabel="업종"
      />
    </Section>
  );
}

const meta = {
  title: 'Blocks/RoundChoiceGrid',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
