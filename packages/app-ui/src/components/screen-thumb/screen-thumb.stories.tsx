import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, sample, Section } from '../../__stories__/helpers';
import { ScreenThumb } from './screen-thumb';

function Demo() {
  return (
    <Section title="사진 · 사진 없음">
      <Row>
        <ScreenThumb image={sample(431, 120).uri} />
        <ScreenThumb image={sample(292, 120).uri} />
        <ScreenThumb />
      </Row>
    </Section>
  );
}

const meta = {
  title: 'Components/ScreenThumb',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
