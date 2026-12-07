import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Field } from '../field/field';
import { FieldGroup } from '../field-group/field-group';
import { SegmentedControl } from '../segmented-control/segmented-control';
import { ControlRow } from './control-row';

const types = [
  { value: 'amount', label: '할인 금액' },
  { value: 'percent', label: '할인율' },
] as const;

function Demo() {
  const [type, setType] = useState<'amount' | 'percent'>('percent');
  const [value, setValue] = useState('10');
  return (
    <FieldGroup label="할인">
      <ControlRow>
        <SegmentedControl
          size="lg"
          items={types}
          value={type}
          onValueChange={setType}
        />
        <Field
          accessibilityLabel={type === 'percent' ? '할인율' : '할인 금액'}
          keyboardType="number-pad"
          value={value}
          onChangeText={setValue}
        />
      </ControlRow>
    </FieldGroup>
  );
}

const meta = {
  title: 'Components/ControlRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
