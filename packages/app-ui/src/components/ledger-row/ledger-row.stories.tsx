import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { demoPhotoIds, sample, Section } from '../../__stories__/helpers';
import {
  CardGlyph,
  ClockGlyph,
  ReturnGlyph,
  WandGlyph,
} from '../../internal/glyphs';
import { ListSection } from '../../templates/parts';
import { useTheme } from '../../theme/theme-provider';
import { FormCard } from '../form-card/form-card';
import { LedgerRow } from './ledger-row';

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    paddingBottom: t.space[4],
    backgroundColor: t.colors.background,
  };
  const card = { marginHorizontal: t.space[4] };
  return (
    <>
      <Section title="내역 줄 · 아이콘 원 + 시각 + 금액(+ 초록 · − 잉크)">
        <View style={page}>
          <ListSection inset={false} title="12월 2일">
            <FormCard divided style={card}>
              <LedgerRow
                icon={WandGlyph}
                image={sample(demoPhotoIds.mug, 120, 184).uri}
                imageKind="page"
                title="상세페이지 만들기"
                caption="한정 수제 화병 · 20:56"
                amount="−1,000"
              />
              <LedgerRow
                icon={WandGlyph}
                image={sample(demoPhotoIds.mug, 160).uri}
                title="배경 지우기"
                caption="한정 수제 화병 · 20:41"
                amount="−100"
              />
            </FormCard>
          </ListSection>
          <ListSection inset={false} title="12월 1일">
            <FormCard divided style={card}>
              <LedgerRow
                icon={WandGlyph}
                title="AI 이미지"
                caption="12:14"
                amount="−600"
              />
              <LedgerRow
                icon={CardGlyph}
                title="구독 포함"
                caption="09:35"
                amount="+3,000"
              />
              <LedgerRow
                icon={ClockGlyph}
                title="소멸"
                caption="09:35"
                amount="−3,000"
              />
              <LedgerRow
                icon={ReturnGlyph}
                title="사용 취소"
                caption="09:35 · 주문 20261201-00018"
                amount="+2,000"
              />
            </FormCard>
          </ListSection>
        </View>
      </Section>
      <Section title="청구 내역 · 금액 + 꺾쇠">
        <View style={page}>
          <ListSection inset={false} title="2026년 10월">
            <FormCard divided style={card}>
              <LedgerRow
                title="몰닷 구독"
                caption="10월 31일 · 결제 완료"
                amount="9,900원"
                onPress={() => {}}
              />
              <LedgerRow
                title="크레딧 충전"
                caption="10월 12일 · 결제 완료"
                amount="33,000원"
                onPress={() => {}}
              />
            </FormCard>
          </ListSection>
        </View>
      </Section>
    </>
  );
}

function LoadingDemo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    paddingBottom: t.space[4],
    backgroundColor: t.colors.background,
  };
  const card = { marginHorizontal: t.space[4] };
  return (
    <Section title="불러오는 중">
      <View style={page}>
        <ListSection inset={false} title="12월 1일">
          <FormCard divided style={card}>
            <LedgerRow loading icon caption />
            <LedgerRow loading icon caption />
            <LedgerRow loading caption end="nav" />
          </FormCard>
        </ListSection>
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/LedgerRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
