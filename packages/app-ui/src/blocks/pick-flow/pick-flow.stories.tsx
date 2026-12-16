import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { PickFlow } from './pick-flow';

const questions = [
  {
    key: 'age',
    label: '주 고객 연령',
    pick: 2,
    options: [
      { value: 'teens', label: '10~20대', source: sample(64, 300) },
      { value: 'thirties', label: '30대', source: sample(65, 300) },
      { value: 'forties', label: '40대', source: sample(66, 300) },
      { value: 'fifties', label: '50대 이상', source: sample(67, 300) },
    ],
  },
  {
    key: 'occasion',
    label: '구매 상황',
    pick: 2,
    options: [
      { value: 'daily', label: '일상', source: sample(68, 300) },
      { value: 'gift', label: '선물', source: sample(69, 300) },
      { value: 'anniversary', label: '기념일', source: sample(70, 300) },
      { value: 'hobby', label: '취미', source: sample(71, 300) },
    ],
  },
] as const;

type Key = (typeof questions)[number]['key'];

function Demo() {
  const [value, setValue] = useState<Partial<Record<Key, string[]>>>({
    age: ['thirties', 'forties'],
  });
  const [open, setOpen] = useState<Key | null>(null);
  return (
    <Section title="스토어 정보">
      <PickFlow
        questions={questions}
        value={value}
        onValueChange={(key, picks) =>
          setValue((v) => ({ ...v, [key]: picks }))
        }
        open={open}
        onOpenChange={setOpen}
      />
    </Section>
  );
}

const meta = {
  title: 'Blocks/PickFlow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
