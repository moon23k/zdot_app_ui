import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section } from '../../__stories__/helpers';
import { Button } from './button';
import { RowAction } from './row-action';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: '저장' },
} satisfies Meta<typeof Button>;
export default meta;

const variants = ['primary', 'secondary', 'ghost', 'danger'] as const;

export const AllVariants: StoryObj<typeof meta> = {
  render: () => (
    <>
      <Section title="variant">
        <Row>
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </Row>
      </Section>
      <Section title="size">
        <Row>
          <Button size="sm">작게</Button>
          <Button size="md">보통</Button>
          <Button size="lg">크게</Button>
        </Row>
      </Section>
      <Section title="loading · disabled">
        <Row>
          <Button variant="secondary">검색</Button>
          <Button loading>저장 중</Button>
          <Button disabled>비활성</Button>
          <Button variant="secondary" disabled>
            비활성
          </Button>
        </Row>
      </Section>
      <Section title="RowAction · 줄 · 카드 안 회색 면 32">
        <Row>
          <RowAction label="발주 확인" onPress={() => {}} />
          <RowAction label="다시 시도" loading />
        </Row>
      </Section>
    </>
  ),
};

export const Playground: StoryObj<typeof meta> = {};
