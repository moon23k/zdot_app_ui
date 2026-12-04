import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { demoProducts, sample, Section } from '../../__stories__/helpers';
import { View } from 'react-native';
import {
  BellGlyph,
  CopyGlyph,
  MoreGlyph,
  PhoneGlyph,
  ReturnGlyph,
  SmsGlyph,
  StoreGlyph,
  SwapGlyph,
  TruckGlyph,
  WalletGlyph,
} from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { Divider } from '../divider/divider';
import { DueBar, DueText } from '../due-text/due-text';
import { FormCard } from '../form-card/form-card';
import { Switch } from '../switch/switch';
import { Text } from '../text/text';
import { ListRow } from './list-row';

function Grouped() {
  const t = useTheme();
  const [parcel, setParcel] = useState(true);
  const [pickup, setPickup] = useState(true);
  const page = {
    maxWidth: 390,
    gap: t.space[3],
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <View style={page}>
      <FormCard divided>
        <ListRow title="결제 수단" value="신한카드 5555" onPress={() => {}} />
        <ListRow title="청구 내역" onPress={() => {}} />
        <ListRow title="매월 크레딧" value="3,000" />
        <ListRow
          title="쿠폰 코드"
          value="SPRING3000"
          valueTone="ink"
          trailing={CopyGlyph}
        />
      </FormCard>
      <FormCard divided>
        <ListRow
          title="택배"
          leading={TruckGlyph}
          leadingCircle
          trailing={
            <Switch
              value={parcel}
              onValueChange={setParcel}
              accessibilityLabel="택배"
            />
          }
        />
        <ListRow
          title="매장 픽업"
          leading={StoreGlyph}
          leadingCircle
          trailing={
            <Switch
              value={pickup}
              onValueChange={setPickup}
              accessibilityLabel="매장 픽업"
            />
          }
        />
      </FormCard>
      <FormCard divided>
        <ListRow
          title="클레임"
          leading={ReturnGlyph}
          leadingTile
          locked="항상"
        />
        <ListRow
          title="주문"
          leading={BellGlyph}
          leadingTile
          trailing={
            <Switch
              value={parcel}
              onValueChange={setParcel}
              accessibilityLabel="주문"
            />
          }
        />
      </FormCard>
      <FormCard divided>
        <ListRow
          title="매니저 초대 링크"
          description="12월 6일까지"
          action={{ label: '공유', onPress: () => {} }}
        />
      </FormCard>
      <FormCard divided>
        <ListRow title="구독 해지" tone="danger" onPress={() => {}} />
      </FormCard>
    </View>
  );
}

function Demo() {
  const [notify, setNotify] = useState(true);
  return (
    <>
      <Section title="묶음 카드 안 · 값 · 글자 동작 · 아이콘 원 · 위험 줄">
        <Grouped />
      </Section>
      <Section title="줄 앞 타일 · 줄 끝 연락 · 정보 줄 · 합계 줄">
        <ListRow
          title="휴대폰 번호"
          leading={PhoneGlyph}
          leadingTile
          value="010-9000-0000"
          onPress={() => {}}
        />
        <ListRow
          title="마케팅 정보 수신"
          leading={BellGlyph}
          leadingTile
          trailing={
            <Switch
              value={notify}
              onValueChange={setNotify}
              accessibilityLabel="마케팅 정보 수신"
            />
          }
        />
        <ListRow
          title="무료배송 쿠폰"
          description="10.23 – 1.21 · FREESHIP"
          leadingValue="무료"
          onPress={() => {}}
        />
        <ListRow
          title="김민지"
          description="010-3100-0001"
          iconActions={[
            { icon: PhoneGlyph, label: '전화', onPress: () => {} },
            { icon: SmsGlyph, label: '문자', onPress: () => {} },
          ]}
        />
        <ListRow tone="info" title="사유" value="배송 중 파손" />
        <ListRow tone="total" title="결제 금액" value="48,000원" />
      </Section>
      <Section title="pressable · chevron">
        <ListRow
          title="스토어 정보"
          description="상호, 연락처, 영업시간"
          onPress={() => {}}
        />
        <Divider inset={16} />
        <ListRow
          title="배송 정책"
          onPress={() => {}}
          trailing={<Text tone="muted">3개</Text>}
        />
      </Section>
      <Section title="trailing 컨트롤">
        <ListRow
          title="새 주문 알림"
          description="주문이 들어오면 바로 알려드려요"
          trailing={
            <Switch
              value={notify}
              onValueChange={setNotify}
              accessibilityLabel="새 주문 알림"
            />
          }
        />
        <Divider inset={16} />
        <ListRow
          title={`${demoProducts.shirt} 외 1건`}
          description="김민지 · 11월 3일"
          image={null}
          value="42,000원"
          onPress={() => {}}
        />
        <ListRow
          image={null}
          overline="반품요청"
          overlineIcon={ReturnGlyph}
          title={demoProducts.shirt}
          description="김민지"
          value="42,000원"
          valueTone="ink"
          chevron={false}
          onPress={() => {}}
        />
        <ListRow
          image={null}
          overline="교환요청"
          overlineIcon={SwapGlyph}
          title={demoProducts.shirt}
          description="김하나 · 화이트 → 블루"
          value="28,000원"
          valueTone="ink"
          chevron={false}
          onPress={() => {}}
        />
        <ListRow title="결제 금액" value="42,000원" strong />
        <ListRow
          title="새 문의"
          description="배송 언제 오나요?"
          highlighted
          onPress={() => {}}
        />
        <ListRow
          title="#20261023-0012"
          description={`${demoProducts.shirt} 외 1건 · 42,000원`}
          value="배송중"
          valueTone="muted"
          onPress={() => {}}
        />
      </Section>
      <Section title="긴 내용">
        <ListRow
          title={demoProducts.long}
          description="설명은 두 줄까지 보여요. 리뷰 내용처럼 길어지는 경우에도 행 높이가 내용에 맞게 늘어납니다. 세 번째 줄부터는 잘립니다."
          onPress={() => {}}
        />
      </Section>
    </>
  );
}

function LoadingDemo() {
  return (
    <Section title="불러오는 중">
      <ListRow loading leading description value chevron />
      <ListRow loading image description value chevron />
      <ListRow loading title="적립금" onPress={() => {}} />
      <ListRow loading title="결제 금액" strong />
    </Section>
  );
}

const meta = { title: 'Components/ListRow', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};

function MosaicDemo() {
  const photos = [1060, 1080, 225, 30].map((id) => sample(id).uri);
  return (
    <Section title="사진 모음 · 숨김 · 더보기 위치">
      <ListRow
        images={photos.slice(0, 2)}
        imageSize="lg"
        title="머그 · 컵"
        description="상품 3개"
        iconActions={[
          { icon: MoreGlyph, label: '더보기', onPressAt: () => {} },
        ]}
      />
      <ListRow
        images={photos}
        imageSize="lg"
        title="캔들 · 향"
        description="상품 4개 · 숨김"
        dimmed
        iconActions={[
          { icon: MoreGlyph, label: '더보기', onPressAt: () => {} },
        ]}
      />
    </Section>
  );
}

export const Mosaic: StoryObj<typeof meta> = {
  render: () => <MosaicDemo />,
};

const NOW = new Date('2026-12-04T13:24:00+09:00');
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

function FooterDemo() {
  const claims = [
    {
      title: '반품 요청 · 한*수',
      description: '무화과 깜파뉴 · 8,500원',
      icon: ReturnGlyph,
      due: at(-40),
      from: at(-24 * 60 - 40),
    },
    {
      title: '취소 요청 · 박*우',
      description: '버터 소금빵 6입 · 12,000원',
      icon: ReturnGlyph,
      due: at(108),
      from: at(-22 * 60 - 12),
    },
    {
      title: '환불 · 오*연',
      description: '시즌 슈톨렌 · 32,000원',
      icon: WalletGlyph,
      due: at(21 * 60 + 36),
      from: at(-2 * 60 - 24),
    },
  ];
  return (
    <Section title="아래 칸 · 처리 기한 선">
      {claims.map((item) => (
        <ListRow
          key={item.title}
          title={item.title}
          description={item.description}
          leading={item.icon}
          leadingTile
          trailing={<DueText due={item.due} now={NOW} />}
          footerAlign="body"
          footer={<DueBar due={item.due} from={item.from} now={NOW} />}
          onPress={() => {}}
        />
      ))}
      <ListRow
        title="취소 요청 · 박*우"
        description="버터 소금빵 6입 · 12,000원"
        leading={ReturnGlyph}
        leadingTile
        footer={<DueBar due={at(108)} from={at(-22 * 60)} now={NOW} />}
      />
    </Section>
  );
}

export const Footer: StoryObj<typeof meta> = {
  render: () => <FooterDemo />,
};
