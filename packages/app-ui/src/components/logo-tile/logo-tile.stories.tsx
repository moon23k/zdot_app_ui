import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, sample, Section } from '../../__stories__/helpers';
import { LogoTile } from './logo-tile';

function Demo() {
  return (
    <Section title="크기 · 로고 없음">
      <Row>
        <LogoTile uri={sample(42, 96).uri} size={24} />
        <LogoTile uri={sample(43, 96).uri} size={32} />
        <LogoTile uri={sample(44, 96).uri} />
        <LogoTile size={46} />
      </Row>
    </Section>
  );
}

const meta = { title: 'Components/LogoTile', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
