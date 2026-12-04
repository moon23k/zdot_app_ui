import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, sample, Section } from '../../__stories__/helpers';
import { StoreAvatar } from './store-avatar';

function Demo() {
  return (
    <>
      <Section title="로고 · 커버 · 빈 틀">
        <Row>
          <StoreAvatar
            size="lg"
            logo={sample(44, 160).uri}
            cover={sample(431, 160).uri}
          />
          <StoreAvatar size="lg" cover={sample(431, 160).uri} />
          <StoreAvatar size="lg" />
        </Row>
      </Section>
      <Section title="크기">
        <Row>
          <StoreAvatar size="sm" cover={sample(292, 96).uri} />
          <StoreAvatar size="md" cover={sample(292, 96).uri} />
          <StoreAvatar size={56} cover={sample(292, 120).uri} />
        </Row>
      </Section>
      <Section title="모서리 둥근 사각">
        <Row>
          <StoreAvatar shape="tile" size={36} logo={sample(42, 96).uri} />
          <StoreAvatar shape="tile" size={56} cover={sample(431, 120).uri} />
          <StoreAvatar shape="tile" size={56} />
        </Row>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/StoreAvatar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
