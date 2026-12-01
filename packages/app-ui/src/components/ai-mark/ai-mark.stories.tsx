import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section } from '../../__stories__/helpers';
import { AiMark } from './ai-mark';

function Demo() {
  return (
    <Section title="AI 표시 · 크기">
      <Row>
        <AiMark size={14} />
        <AiMark size={20} />
        <AiMark />
        <AiMark size={44} />
        <AiMark size={52} accessibilityLabel="AI" />
      </Row>
    </Section>
  );
}

const meta = {
  title: 'Components/AiMark',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Sizes: StoryObj<typeof meta> = {};
