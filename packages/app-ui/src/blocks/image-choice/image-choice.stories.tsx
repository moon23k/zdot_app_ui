import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { ImageChoice } from './image-choice';

type Form = 'text' | 'icon' | 'badge';

const forms = [
  { value: 'text', label: '텍스트 로고', ...sample(225, 400, 300) },
  { value: 'icon', label: '아이콘 로고', ...sample(250, 400, 300) },
  { value: 'badge', label: '배지 로고', ...sample(292, 400, 300) },
] as const;

function Demo() {
  const [value, setValue] = useState<Form>('text');
  return (
    <Section title="종류">
      <ImageChoice
        items={forms}
        value={value}
        onValueChange={setValue}
        accessibilityLabel="종류"
      />
    </Section>
  );
}

const meta = {
  title: 'Blocks/ImageChoice',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
