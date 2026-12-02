import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { ImageTileGrid, type ImageTileItem } from './image-tile-grid';

const items: ImageTileItem[] = [
  { key: 'a', label: '심플 예시 1', ...sample(225) },
  { key: 'b', label: '모던 예시 1', ...sample(250) },
  { key: 'c', label: '레트로 예시 1', ...sample(292) },
  { key: 'd', label: '빈티지 예시 1', ...sample(312) },
  { key: 'e', label: '마스코트 예시 1', pending: true },
];

function Demo() {
  const [value, setValue] = useState<string | null>('b');
  const [last, setLast] = useState<string | null>(null);
  return (
    <>
      <Section title="누르기">
        <ImageTileGrid items={items} onPress={setLast} />
      </Section>
      <Section title={`선택 ${last ?? ''}`}>
        <ImageTileGrid
          items={items}
          value={value}
          onValueChange={setValue}
          aspectRatio={4 / 3}
        />
      </Section>
      <Section title="불러오는 중">
        <ImageTileGrid items={[]} loading placeholderCount={4} />
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/ImageTileGrid',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <ImageTileGrid items={[]} loading placeholderCount={4} />,
};
