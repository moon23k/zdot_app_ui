import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import {
  KitColorPage,
  KitDepthPage,
  KitFontPage,
  KitLogoPage,
  KitMoodPage,
  KitSpacePage,
  type KitBrand,
} from '../blocks/brand-kit';
import { sample } from '../__stories__/helpers';
import { Phone } from '../__stories__/phone';
import { KitTemplate } from './kit-template';

const brand: KitBrand = {
  name: '시나로',
  colors: {
    main: { hex: '#294C74', name: '다크 데님' },
    accent: { hex: '#466D9A', name: '코발트' },
    secondary: { hex: '#CEE0F7', name: '블루벨' },
    background: { hex: '#FFFFFF', name: '흰색' },
    text: { hex: '#160D07', name: '누아르' },
  },
  fonts: { title: { label: '고딕체' }, body: { label: '고딕체' } },
  photos: [11, 12, 13, 14].map((id) => sample(id, 480, 480)),
  copy: {
    title: '오래 곁에 두는 물건',
    subtitle: '이번 주 새 상품',
    body: '매일 쓰는 작은 물건을 오래 곁에 두도록 고릅니다.',
    rows: [
      { title: '이번 주 새 상품', meta: '보러 가기' },
      { title: '3만 원 이상 무료 배송', meta: '안내' },
      { title: '오래 곁에 두는 물건', meta: '담기' },
    ],
  },
  corner: { radius: 8, label: '살짝 둥글게' },
  gutter: 8,
};

const pages = [
  { key: 'color', label: '컬러', render: () => <KitColorPage brand={brand} /> },
  { key: 'logo', label: '로고', render: () => <KitLogoPage brand={brand} /> },
  { key: 'font', label: '폰트', render: () => <KitFontPage brand={brand} /> },
  { key: 'mood', label: '분위기', render: () => <KitMoodPage brand={brand} /> },
  {
    key: 'depth',
    label: '깊이감',
    render: () => <KitDepthPage brand={brand} />,
  },
  {
    key: 'space',
    label: '공간감',
    render: () => <KitSpacePage brand={brand} />,
  },
] as const;

function Demo() {
  return (
    <Phone>
      <KitTemplate
        pages={pages}
        tint={brand.colors.main.hex}
        primaryAction={{ label: '디자인 고르기', onPress: () => {} }}
      />
    </Phone>
  );
}

const meta = {
  title: 'Templates/0 브랜드 키트',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
