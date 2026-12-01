import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { PencilGlyph, SendGlyph } from '../../internal/glyphs';
import { Button } from '../button/button';
import { ActionRow } from './action-row';

const noop = () => {};

const meta = {
  title: 'Components/ActionRow',
  component: ActionRow,
  args: { children: null },
} satisfies Meta<typeof ActionRow>;
export default meta;

export const Reply: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <Section title="오른쪽 정렬">
        <ActionRow>
          <Button variant="secondary" size="sm" leftIcon={PencilGlyph}>
            고치기
          </Button>
          <Button size="sm" leftIcon={SendGlyph}>
            그대로 보내기
          </Button>
        </ActionRow>
      </Section>
      <Section title="같은 폭 채우기 · fill">
        <ActionRow fill>
          <Button variant="secondary" onPress={noop}>
            동의 안 함
          </Button>
          <Button onPress={noop}>동의</Button>
        </ActionRow>
      </Section>
    </Column>
  ),
};
