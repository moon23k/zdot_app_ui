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
} from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { ActionRow } from '../action-row/action-row';
import { RowAction } from '../button/row-action';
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
    backgroundColor: t.colors.surface,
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
        <ListRow title="클레임" leading={ReturnGlyph} leadingTile locked />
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
      <Section title="누르는 줄">
        <ListRow
          title="스토어 정보"
          description="상호, 연락처, 영업시간"
          onPress={() => {}}
        />
        <ListRow
          title="배송 정책"
          onPress={() => {}}
          trailing={<Text tone="muted">3개</Text>}
        />
      </Section>
      <Section title="줄 끝 · 이동 › · 시트 ⌄ · 없음">
        <ListRow title="픽업 장소" value="2곳" onPress={() => {}} />
        <ListRow
          title="발급 기간"
          value="12월 23일 ~ 12월 31일"
          end="sheet"
          onPress={() => {}}
        />
        <ListRow title="로그아웃" end="none" onPress={() => {}} />
      </Section>
      <Section title="사진 쓰는 목록 · 56 · 84 · 빈 값 칸 · 줄 단추">
        <ListRow
          image={sample(0).uri}
          title={demoProducts.long}
          description="18,000원"
          descriptionSize="md"
          end="none"
          onPress={() => {}}
        />
        <ListRow
          image={null}
          title="사진 없는 상품"
          description="12,000원"
          descriptionSize="md"
          end="none"
          onPress={() => {}}
        />
        <ListRow
          image={sample(1).uri}
          imageSize="lg"
          overline="오늘 발송"
          title={demoProducts.long}
          titleLines={2}
          titleSuffix="외 2건"
          description="김지은 · 3개"
          summary="54,000원"
          rowAction={{ label: '발송 처리', onPress: () => {} }}
          end="none"
          onPress={() => {}}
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
          end="none"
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
          end="none"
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
      <ListRow loading leading description value end="nav" />
      <ListRow loading image description value end="nav" />
      <ListRow loading title="적립금" onPress={() => {}} />
      <ListRow loading title="결제 금액" strong />
    </Section>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/ListRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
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

const products = [
  { id: 1060, title: demoProducts.shirt, badge: '품절', on: false },
  { id: 1080, title: '머그 · 컵', badge: '일부 품절', on: true },
  { id: 225, title: '캔들 · 향', on: true },
  { id: 225, title: '무드등', badge: '판매대기', on: false },
  {
    id: 431,
    title: '패브릭 포스터',
    badge: '일부 품절',
    sample: true,
    on: true,
  },
  {
    id: 1063,
    title: '리넨 쿠션 커버',
    badge: '판매대기',
    sample: true,
    on: false,
  },
  { id: 1068, title: '플라워 베이스', sample: true, on: true },
];

function ProductsDemo() {
  const t = useTheme();
  const [on, setOn] = useState(products.map((item) => item.on));
  return (
    <View style={{ gap: t.space[3] }}>
      {products.map((item, i) => (
        <FormCard key={item.id}>
          <ListRow
            image={sample(item.id).uri}
            imageSize="lg"
            title={item.title}
            summary="24,000원"
            imageBadge={item.badge}
            imageBadgeEnd={item.sample ? '예시' : undefined}
            trailing={
              <Switch
                size="sm"
                accessibilityLabel={`${item.title} 판매 중`}
                value={!!on[i]}
                onValueChange={(next) =>
                  setOn((list) =>
                    list.map((value, n) => (n === i ? next : value))
                  )
                }
              />
            }
            end="none"
            onPress={() => {}}
          />
          <ActionRow>
            <RowAction label="재고 수정" onPress={() => {}} />
            <RowAction label="상품 수정" onPress={() => {}} />
          </ActionRow>
        </FormCard>
      ))}
    </View>
  );
}

export const Products: StoryObj<typeof meta> = {
  parameters: { stage: 'card' },
  render: () => <ProductsDemo />,
};

function PhotoActionsDemo() {
  const [on, setOn] = useState(true);
  return (
    <FormCard>
      <ListRow
        image={sample(1068).uri}
        imageSize="lg"
        title="플라워 베이스"
        summary="24,000원"
        trailing={
          <Switch
            size="sm"
            accessibilityLabel="플라워 베이스 판매 중"
            value={on}
            onValueChange={setOn}
          />
        }
        rowActions={[
          { label: '재고 수정', onPress: () => {} },
          { label: '상품 수정', onPress: () => {} },
        ]}
        end="none"
        onPress={() => {}}
      />
    </FormCard>
  );
}

export const PhotoActions: StoryObj<typeof meta> = {
  parameters: { stage: 'card' },
  render: () => <PhotoActionsDemo />,
};
