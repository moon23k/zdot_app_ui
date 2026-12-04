import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section } from '../../__stories__/helpers';
import { CountBadge } from './count-badge';

function Demo() {
  return (
    <Section title="개수 · 99+ · 테두리">
      <Row>
        <CountBadge count={1} />
        <CountBadge count={12} />
        <CountBadge count={120} />
        <CountBadge count={3} ring />
        <CountBadge count={0} />
      </Row>
    </Section>
  );
}

const meta = {
  title: 'Components/CountBadge',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const States: StoryObj<typeof meta> = {};
