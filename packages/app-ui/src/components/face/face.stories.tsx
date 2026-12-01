import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section, sample } from '../../__stories__/helpers';
import { Face } from './face';

function Demo() {
  return (
    <>
      <Section title="이니셜 · 타일 색">
        <Row>
          <Face name="김매니저" />
          <Face name="이직원" />
          <Face name="두 곳을 운영하는 스토어 대표" />
          <Face name="박" size={26} />
        </Row>
      </Section>
      <Section title="사진 · 없음">
        <Row>
          <Face name="김매니저" uri={sample(64, 120).uri} />
          <Face />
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
