import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import {
  BellGlyph,
  ChecklistGlyph,
  OpenGlyph,
  PersonGlyph,
  SearchGlyph,
  ShareGlyph,
  TrashGlyph,
} from '../../internal/glyphs';
import { HeaderButton, PageHeader } from './page-header';
import { HeaderAction, HeaderIcon, HeaderMenu, NavHeader } from './nav-header';
import { StoreHeader } from './store-header';

function Demo() {
  return (
    <Section title="header">
      <Column>
        <StoreHeader
          name="주문 데모 리빙"
          onPress={() => {}}
          actions={[
            { icon: OpenGlyph, label: '사이트 열기', onPress: () => {} },
            { icon: BellGlyph, label: '알림', badge: true, onPress: () => {} },
          ]}
        />
        <StoreHeader
          name="Loma"
          onPress={() => {}}
          actions={[
            { icon: OpenGlyph, label: '사이트 열기', onPress: () => {} },
            { icon: BellGlyph, label: '알림', badge: 6, onPress: () => {} },
          ]}
        />
        <StoreHeader
          name="Loma"
          onPress={() => {}}
          action={{
            icon: BellGlyph,
            label: '알림',
            badge: 128,
            onPress: () => {},
          }}
        />
        <StoreHeader
          name="Loma"
          onPress={() => {}}
          actions={[
            { icon: SearchGlyph, label: '검색', onPress: () => {} },
            { icon: ChecklistGlyph, label: '선택', onPress: () => {} },
            { icon: BellGlyph, label: '알림', badge: 6, onPress: () => {} },
          ]}
        />
        <PageHeader
          title="주문"
          actions={[
            { icon: SearchGlyph, label: '검색', onPress: () => {} },
            { icon: ChecklistGlyph, label: '일괄 처리', onPress: () => {} },
          ]}
        />
        <PageHeader
          title="메뉴"
          action={{
            icon: PersonGlyph,
            label: '내 정보',
            onPress: () => {},
          }}
        />
        <PageHeader
          title="상품"
          actions={[
            { icon: SearchGlyph, label: '검색', onPress: () => {} },
            { icon: ChecklistGlyph, label: '선택', onPress: () => {} },
            { icon: ShareGlyph, label: '공유', onPress: () => {} },
          ]}
        />
        <NavHeader title="설정" leading="back" onLeadingPress={() => {}} />
        <NavHeader
          title="오늘 요약"
          surface="card"
          leading="back"
          onLeadingPress={() => {}}
        />
        <NavHeader
          title="배송"
          leading="back"
          onLeadingPress={() => {}}
          right={<HeaderAction label="저장" onPress={() => {}} />}
        />
        <NavHeader
          title="상품 등록"
          leading="close"
          onLeadingPress={() => {}}
          right={<HeaderAction label="임시저장" quiet onPress={() => {}} />}
        />
        <NavHeader
          title="주문 상세"
          leading="back"
          onLeadingPress={() => {}}
          right={
            <>
              <HeaderIcon icon={ShareGlyph} label="공유" onPress={() => {}} />
              <HeaderMenu
                items={[
                  {
                    key: 'delete',
                    icon: TrashGlyph,
                    label: '주문 취소',
                    tone: 'danger',
                    onPress: () => {},
                  },
                ]}
              />
            </>
          }
        />
        <NavHeader
          title="주문"
          leading="back"
          onLeadingPress={() => {}}
          right={
            <HeaderIcon
              icon={BellGlyph}
              label="알림"
              badge={3}
              onPress={() => {}}
            />
          }
        />
        <HeaderAction label="저장" disabled onPress={() => {}} />
        <HeaderButton label="저장" onPress={() => {}} />
      </Column>
    </Section>
  );
}

const meta = {
  title: 'Components/PageHeader',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Section title="불러오는 중">
      <Column>
        <NavHeader
          title="주문 상세"
          leading="back"
          onLeadingPress={() => {}}
          right={
            <HeaderIcon icon={ShareGlyph} label="공유" onPress={() => {}} />
          }
        />
        <NavHeader titleLoading leading="back" onLeadingPress={() => {}} />
      </Column>
    </Section>
  ),
};
