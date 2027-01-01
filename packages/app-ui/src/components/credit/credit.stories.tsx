import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Column, Section } from '../../__stories__/helpers';
import { ConfirmRow } from '../../blocks/detail-studio/confirm-row';
import { StudioTools } from '../../blocks/detail-studio/studio-tools';
import { RetryGlyph } from '../../internal/retry-glyph';
import { SparklesGlyph } from '../../internal/glyphs';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import {
  CreditBadge,
  CreditChip,
  CreditCost,
  CreditMark,
  CreditMeter,
  CreditPill,
} from './credit';
import { ChargeRow } from '../charge-row/charge-row';

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  card: {
    maxWidth: 360,
    gap: t.space[3],
    padding: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
}));

function Demo() {
  const s = useStyles();
  return (
    <Column>
      <Section title="표식 · 칩 · 표 · 알약">
        <View style={s.row}>
          <CreditMark />
          <CreditMark tone="off" />
          <CreditCost value={50} />
          <CreditCost value={50} tone="danger" />
          <CreditChip value={50} />
          <CreditBadge value={50} />
          <CreditPill balance={2400} />
          <CreditPill balance={3200} onPress={() => {}} />
        </View>
      </Section>
      <Section title="주 버튼 · 잔액 막대">
        <View style={s.card}>
          <CreditMeter balance={2400} cost={400} />
          <Button size="lg" cost={400} onPress={() => {}}>
            만들기
          </Button>
        </View>
      </Section>
      <Section title="첫 생성 무료">
        <View style={s.card}>
          <CreditMeter balance={2400} cost={0} free />
          <Button size="lg" cost={0} was={400} onPress={() => {}}>
            만들기
          </Button>
        </View>
      </Section>
      <Section title="잔액 부족">
        <View style={s.card}>
          <ChargeRow amount="30,000원" card="신한 1234" onPress={() => {}} />
        </View>
      </Section>
      <Section title="아이콘 버튼 · 보조 버튼">
        <View style={s.card}>
          <StudioTools
            docked={false}
            items={[
              {
                key: 'retry',
                icon: RetryGlyph,
                label: '다시 생성',
                cost: 50,
                onPress: () => {},
              },
              {
                key: 'ai',
                icon: SparklesGlyph,
                label: 'AI',
                cost: 50,
                onPress: () => {},
              },
            ]}
          />
          <ConfirmRow
            secondary={{
              label: '다시',
              icon: RetryGlyph,
              iconOnly: true,
              cost: 50,
              onPress: () => {},
            }}
            primary={{ label: '바꾸기', onPress: () => {} }}
          />
        </View>
      </Section>
    </Column>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/Credit',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
