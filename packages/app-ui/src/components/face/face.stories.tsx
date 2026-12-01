import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section, sample } from '../../__stories__/helpers';
import { LinkGlyph } from '../../internal/glyphs';
import { Face } from './face';

function Demo() {
  return (
    <>
      <Section title="회색 원 + 사람 · 사진 · 아이콘">
        <Row>
          <Face name="김매니저" />
          <Face name="김매니저" uri={sample(64, 120).uri} />
          <Face icon={LinkGlyph} />
          <Face size={26} />
          <Face size={84} />
        </Row>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/Face',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
