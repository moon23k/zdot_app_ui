import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { ListRow } from '../../components/list-row/list-row';
import { Phone } from '../../__stories__/phone';
import { ListSection } from '../../templates/parts';
import { DetailTemplate } from '../../templates/scroll-templates';
import { ColorFamilyTabs } from '../color-family-tabs/color-family-tabs';
import { StepScreen } from '../step-screen/step-screen';
import { ColorDots, PaletteCard } from './palette-block';

const families = [
  { value: 'red', label: '빨강', color: '#B64C2F' },
  { value: 'orange', label: '주황', color: '#AF6100' },
  { value: 'yellow', label: '노랑', color: '#8F7000' },
  { value: 'green', label: '초록', color: '#52820E' },
  { value: 'teal', label: '청록', color: '#008285' },
  { value: 'blue', label: '파랑', color: '#1275C1' },
  { value: 'violet', label: '보라', color: '#815AB8' },
  { value: 'rose', label: '자주', color: '#B04774' },
  { value: 'neutral', label: '검정', color: '#221B19' },
];

function Pick() {
  const [family, setFamily] = useState('green');
  return (
    <Phone>
      <StepScreen
        title="메인 컬러를 골라 주세요"
        total={3}
        current={1}
        onBack={() => {}}
        primaryAction={{ label: '다음', onPress: () => {} }}
      >
        <ColorFamilyTabs
          items={families}
          value={family}
          onValueChange={setFamily}
        />
      </StepScreen>
    </Phone>
  );
}

function Detail() {
  return (
    <Phone>
      <DetailTemplate
        primaryAction={{ label: '이 컬러로 팔레트 보기', onPress: () => {} }}
      >
        <ListSection inset>
          <PaletteCard
            name="서교 베이커리"
            colors={['#FFFFFF', '#8A4B2A', '#F2E2D8', '#2B1A12']}
          />
        </ListSection>
        <ListSection title="어울리는 컬러" card>
          <ListRow
            title="톤 온 톤"
            trailing={<ColorDots colors={['#9D6038', '#F7E0CC', '#5B2F12']} />}
            end="nav"
            onPress={() => {}}
          />
        </ListSection>
      </DetailTemplate>
    </Phone>
  );
}

const meta = {
  title: 'Blocks/Brand/ColorSystem',
  component: PaletteCard,
  args: {
    name: '서교 베이커리',
    colors: ['#FFFFFF', '#8A4B2A', '#F2E2D8', '#2B1A12'],
  },
} satisfies Meta<typeof PaletteCard>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const ColorPick: StoryObj<typeof meta> = { render: () => <Pick /> };
export const ColorDetail: StoryObj<typeof meta> = { render: () => <Detail /> };
