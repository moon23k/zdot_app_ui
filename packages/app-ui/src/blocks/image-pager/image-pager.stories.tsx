import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { ImagePager, type ImagePagerItem } from './image-pager';

const items: ImagePagerItem[] = [
  { key: 'a', label: '로고 후보 1', ...sample(225, 800, 600) },
  { key: 'b', label: '로고 후보 2', ...sample(250, 800, 600) },
  { key: 'c', label: '로고 후보 3', pending: true },
];

function Demo() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <Section title="후보 넘기기 · 대표">
        <ImagePager
          items={items}
          index={index}
          onIndexChange={setIndex}
          primaryKey="a"
          onPress={() => {}}
        />
      </Section>
      <Section title="만드는 중">
        <ImagePager items={[]} index={0} onIndexChange={() => {}} loading />
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/ImagePager',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <ImagePager items={[]} index={0} onIndexChange={() => {}} loading />
  ),
};
