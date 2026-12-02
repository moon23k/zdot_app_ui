import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Row, Section, sample } from '../../__stories__/helpers';
import { PencilGlyph, ShareGlyph } from '../../internal/glyphs';
import { Text } from '../text/text';
import { SiteCard } from './site-card';
import { SiteThumb } from './site-thumb';
import { StepRing } from './step-ring';

const site = sample(1068, 1440, 900).uri;
const noop = () => {};

function Demo() {
  return (
    <Column>
      <Section title="홈 · 썸네일 84 + 진행 고리">
        <SiteCard
          image={site}
          title="내 사이트"
          caption="메인 배너 1개 남음"
          progress={{ done: 4, total: 5 }}
          onPress={noop}
        />
      </Section>
      <Section title="메뉴 · 썸네일 132 + 상태 점 + 회색 원 단추">
        <SiteCard
          size="lg"
          image={site}
          title="주문 데모 리빙"
          caption="f6-orders.zdot.kr"
          status={
            <Text variant="label" tone="muted">
              영업 중
            </Text>
          }
          actions={[
            { key: 'edit', icon: PencilGlyph, label: '수정', onPress: noop },
            { key: 'share', icon: ShareGlyph, label: '공유', onPress: noop },
          ]}
        />
      </Section>
      <Section title="썸네일 없음 · 고리 단계">
        <Row>
          <SiteThumb height={62} width={92} radius={10} />
          <StepRing done={0} total={5} />
          <StepRing done={1} total={5} />
          <StepRing done={3} total={5} />
          <StepRing done={5} total={5} />
        </Row>
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/SiteCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Column>
      <Section title="홈 · 불러오는 중">
        <SiteCard loading title="내 사이트" progress />
        <SiteCard
          image={site}
          title="내 사이트"
          caption="메인 배너 1개 남음"
          progress={{ done: 4, total: 5 }}
          onPress={noop}
        />
      </Section>
      <Section title="메뉴 · 불러오는 중">
        <SiteCard
          loading
          size="lg"
          status
          actions={[
            { key: 'edit', icon: PencilGlyph, label: '수정' },
            { key: 'share', icon: ShareGlyph, label: '공유' },
          ]}
        />
      </Section>
      <Section title="썸네일 · 불러오는 중">
        <Row>
          <SiteThumb loading height={62} width={92} radius={10} />
          <SiteThumb height={62} width={92} radius={10} />
        </Row>
      </Section>
      <Section title="진행 고리 · 불러오는 중">
        <Row>
          <StepRing loading />
          <StepRing done={3} total={5} />
        </Row>
      </Section>
    </Column>
  ),
};
