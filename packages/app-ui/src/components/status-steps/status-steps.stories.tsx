import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Section } from '../../__stories__/helpers';
import {
  BoxGlyph,
  CameraGlyph,
  TruckGlyph,
  WalletGlyph,
} from '../../internal/glyphs';
import { StatusSteps } from './status-steps';

const STEPS = ['결제', '상품 준비', '배송 중', '배송 완료'];

const RETURN_STEPS = ['요청', '수거중', '수거완료', '완료'];

const RETURN_ICONS = [CameraGlyph, TruckGlyph, BoxGlyph, WalletGlyph];

function Demo() {
  return (
    <Section title="주문 진행 · 처음 · 중간 · 끝">
      <StatusSteps steps={STEPS} current={0} />
      <StatusSteps steps={STEPS} current={1} />
      <StatusSteps steps={STEPS} current={3} />
    </Section>
  );
}

const meta = {
  title: 'Components/StatusSteps',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Vertical: StoryObj<typeof meta> = {
  render: () => (
    <StatusSteps
      orientation="vertical"
      steps={['결제', '발주 확인', '상품 준비 중', '배송 중', '배송 완료']}
      times={['11월 8일 01:00', '11월 8일 09:12', '11월 11일까지']}
      current={2}
    />
  ),
};

export const Messages: StoryObj<typeof meta> = {
  render: () => (
    <Section title="주문 진행 · 손님 알림톡">
      <StatusSteps
        orientation="vertical"
        steps={['주문 접수', '발주 확인', '발송']}
        times={['09:12', '10:30', '12:04']}
        messages={[
          { label: '손님 알림톡', status: 'sent', detail: '발송 완료 09:12' },
          null,
          {
            label: '손님 알림톡',
            status: 'skipped',
            detail: '번호 없음 · 보내지 않음',
          },
        ]}
        current={2}
        done
      />
    </Section>
  ),
};

export const Icon: StoryObj<typeof meta> = {
  render: () => (
    <Section title="반품 진행 · 아이콘 · 요청 · 수거완료 · 완료">
      <StatusSteps
        variant="icon"
        steps={RETURN_STEPS}
        icons={RETURN_ICONS}
        current={0}
      />
      <StatusSteps
        variant="icon"
        steps={RETURN_STEPS}
        icons={RETURN_ICONS}
        current={2}
      />
      <StatusSteps
        variant="icon"
        steps={RETURN_STEPS}
        icons={RETURN_ICONS}
        current={3}
        done
      />
    </Section>
  ),
};

export const Segment: StoryObj<typeof meta> = {
  render: () => (
    <Section title="반품 진행 · 칸 막대">
      <StatusSteps variant="segment" steps={RETURN_STEPS} current={1} />
      <StatusSteps variant="segment" steps={RETURN_STEPS} current={3} done />
      <StatusSteps loading variant="segment" steps={RETURN_STEPS} />
    </Section>
  ),
};

export const IconBeside: StoryObj<typeof meta> = {
  render: () => (
    <Section title="사업자 심사 · 아이콘 · 글자 옆">
      <StatusSteps
        variant="icon"
        labels="beside"
        steps={['제출', '심사 중', '승인']}
        current={1}
      />
      <StatusSteps
        variant="icon"
        labels="beside"
        steps={['제출', '심사 중', '승인']}
        current={2}
        done
      />
      <StatusSteps
        loading
        variant="icon"
        labels="beside"
        steps={['제출', '심사 중', '승인']}
      />
    </Section>
  ),
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Section title="주문 진행 · 불러오는 중">
      <StatusSteps loading steps={STEPS} />
      <StatusSteps steps={STEPS} current={1} />
      <StatusSteps
        loading
        variant="icon"
        steps={RETURN_STEPS}
        icons={RETURN_ICONS}
      />
      <StatusSteps
        loading
        orientation="vertical"
        steps={['결제', '발주 확인', '상품 준비 중', '배송 중', '배송 완료']}
        times={3}
      />
    </Section>
  ),
};
