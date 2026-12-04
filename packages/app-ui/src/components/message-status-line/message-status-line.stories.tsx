import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column } from '../../__stories__/helpers';
import { MessageStatusLine } from './message-status-line';

function Demo() {
  return (
    <Column>
      <MessageStatusLine
        label="손님 알림톡"
        status="sent"
        detail="발송 완료 12:04"
      />
      <MessageStatusLine
        label="손님 알림톡"
        status="skipped"
        detail="번호 없음 · 보내지 않음"
      />
      <MessageStatusLine
        label="손님 알림톡"
        status="failed"
        detail="발송 실패"
      />
      <MessageStatusLine
        label="손님 알림톡"
        status="queued"
        detail="발송 대기"
      />
    </Column>
  );
}

const meta = {
  title: 'Components/MessageStatusLine',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const States: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <MessageStatusLine loading label="손님 알림톡" />
    </Column>
  ),
};
