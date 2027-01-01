import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { FormCard } from '../components/form-card/form-card';
import { NavHeader } from '../components/page-header/nav-header';
import { ListRow } from '../components/list-row/list-row';
import { CopyGlyph, PhoneGlyph, SmsGlyph } from '../internal/glyphs';
import { ScrollScope } from '../internal/scroll-signal';
import { Won } from '../components/text/figures';
import { Text } from '../components/text/text';
import { Phone, useStoryStyles } from '../__stories__/phone';
import { ListSection } from './parts';
import { DetailTemplate } from './scroll-templates';

function Line({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={useStoryStyles().between}>
      <Text
        variant="body"
        tone={strong ? 'default' : 'muted'}
        weight={strong ? 'strong' : 'regular'}
      >
        {label}
      </Text>
      <Text variant="body" weight={strong ? 'strong' : 'regular'}>
        <Won>{value}</Won>
      </Text>
    </View>
  );
}

function Screen({ deposit }: { deposit?: boolean }) {
  const s = useStoryStyles();
  const thumb = <View style={s.thumb} />;
  return (
    <Phone
      title="2026102800012"
      leading="back"
      action={<Text variant="bodyLg">⋮</Text>}
    >
      <DetailTemplate
        title={deposit ? '입금 대기' : '상품 준비 중'}
        notice={
          deposit
            ? {
                reason: 'money',
                text: '10월 28일 17:00까지 입금이 없으면 주문이 취소돼요',
              }
            : undefined
        }
        primaryAction={
          deposit ? undefined : { label: '송장 입력', onPress: () => {} }
        }
      >
        <ListSection inset={false} title="상품 2">
          <ListRow
            leading={thumb}
            title="린넨 오버핏 셔츠"
            description="아이보리 · L · 1개"
            trailing={
              <Text variant="body">
                <Won>29,000원</Won>
              </Text>
            }
          />
          <ListRow
            leading={thumb}
            title="패브릭 코스터 세트"
            description="1개"
            trailing={
              <Text variant="body">
                <Won>6,000원</Won>
              </Text>
            }
          />
        </ListSection>
        <ListSection inset={false} title="배송">
          <ListRow
            title="김*지 · 010-****-1234"
            description={'서울 마포구 성미산로 12, 3층\n문 앞에 놓아 주세요'}
          />
        </ListSection>
        <ListSection title="결제" inset>
          <View style={s.stack}>
            <Line label="상품" value="35,000원" />
            <Line label="배송비" value="0원" />
            <Line
              label={deposit ? '합계 · 가상계좌' : '합계 · 카드'}
              value="35,000원"
              strong
            />
          </View>
        </ListSection>
      </DetailTemplate>
    </Phone>
  );
}

function Order() {
  const contacts = [
    { icon: PhoneGlyph, label: '전화', onPress: () => {} },
    { icon: SmsGlyph, label: '문자', onPress: () => {} },
  ];
  return (
    <Phone title="주문 상세" leading="back">
      <DetailTemplate
        hero={{
          statusLine: '신규 주문 · 12월 3일까지 발송',
          title: '48,000원',
          caption: '20261201-00011 · 12월 1일 주문',
        }}
        primaryAction={{ label: '승인', onPress: () => {} }}
        secondaryAction={{ label: '거절', onPress: () => {} }}
      >
        <FormCard title="상품">
          <ListRow
            image={null}
            title="린넨 쿠션"
            description="1개"
            value="45,000원"
          />
          <ListRow tone="info" title="배송비" value="3,000원" />
          <ListRow tone="total" title="결제 금액" value="48,000원" />
        </FormCard>
        <FormCard title="배송지">
          <ListRow
            title="강비회원"
            description="010-2000-0001"
            iconActions={contacts}
          />
          <ListRow
            title="서울 강남구 테헤란로 152"
            description="06236"
            iconActions={[
              { icon: CopyGlyph, label: '주소 복사', onPress: () => {} },
            ]}
          />
        </FormCard>
      </DetailTemplate>
    </Phone>
  );
}

function Overdue() {
  return (
    <Phone title="주문 상세" leading="back">
      <DetailTemplate
        hero={{
          statusLine: '발송 기한 지남 · 12월 1일까지',
          statusTone: 'warning',
          title: '42,000원',
          caption: '20261128-00004 · 11월 28일 주문',
        }}
        refreshing={false}
        onRefresh={() => {}}
        primaryAction={{ label: '초안 만들기', cost: 100, onPress: () => {} }}
      >
        <FormCard title="상품">
          <ListRow image={null} title="린넨 쿠션" description="1개" />
        </FormCard>
      </DetailTemplate>
    </Phone>
  );
}

function RangeSummary() {
  return (
    <Phone title="성수기 기간" leading="back">
      <DetailTemplate
        actionSummary={{
          from: '12월 8일(월)',
          to: '12월 11일(목)',
          value: '4일',
        }}
        primaryAction={{ label: '성수기로 지정', onPress: () => {} }}
      >
        <FormCard title="기간">
          <ListRow title="여름 성수기" description="12월 15일 ~ 1월 10일" />
        </FormCard>
      </DetailTemplate>
    </Phone>
  );
}

function History() {
  return (
    <Phone>
      <ScrollScope scrollKey="history">
        <NavHeader title="" leading="back" onLeadingPress={() => {}} />
        <DetailTemplate
          hero={{ title: '강비회원', caption: '010-2000-0001' }}
          primaryAction={{ label: '쿠폰 보내기', onPress: () => {} }}
        >
          <FormCard title="주문">
            {Array.from({ length: 20 }, (_, i) => (
              <ListRow
                key={i}
                image={null}
                title="린넨 쿠션"
                description={`12월 ${20 - i}일`}
                value="45,000원"
              />
            ))}
          </FormCard>
        </DetailTemplate>
      </ScrollScope>
    </Phone>
  );
}

function Demo() {
  return <Screen />;
}

const meta = { title: 'Templates/4 상세', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};

export const Sections: StoryObj<typeof meta> = {
  render: () => <Order />,
};

export const OverdueWithCost: StoryObj<typeof meta> = {
  render: () => <Overdue />,
};

export const WithSummary: StoryObj<typeof meta> = {
  render: () => <RangeSummary />,
};

export const LongScroll: StoryObj<typeof meta> = {
  render: () => <History />,
};
