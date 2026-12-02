import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section } from '../../__stories__/helpers';
import { DotLabel } from './dot-label';

function Demo() {
  return (
    <Section title="상태 값 글자">
      <Row>
        <DotLabel>구독 중</DotLabel>
        <DotLabel>영업 중</DotLabel>
        <DotLabel tone="warning">확인 대기</DotLabel>
        <DotLabel tone="muted">종료</DotLabel>
      </Row>
    </Section>
  );
}

const meta = {
  title: 'Components/DotLabel',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
