import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Section } from '../../__stories__/helpers';
import { PencilGlyph, TypeGlyph } from '../../internal/glyphs';
import { ActionBar } from './action-bar';

const tools = [
  { key: 'edit', icon: PencilGlyph, label: '편집', onPress: () => {} },
  { key: 'text', icon: TypeGlyph, label: '텍스트', onPress: () => {} },
];

function Demo() {
  return (
    <>
      <Section title="도구 · 주 버튼">
        <ActionBar
          tools={tools}
          action={{ label: '대표 지정', onPress: () => {} }}
        />
      </Section>
      <Section title="막힘 · 크레딧">
        <ActionBar
          tone="surface"
          tools={[{ ...tools[0]!, disabled: true }]}
          action={{ label: '적용', onPress: () => {}, cost: 200 }}
        />
      </Section>
      <Section title="처리 중">
        <ActionBar
          fade={false}
          action={{ label: '대표 지정', onPress: () => {}, loading: true }}
        />
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/ActionBar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
