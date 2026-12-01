import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { TotalBar } from './total-bar';

const noop = () => {};

const useStyles = makeStyles((t) => ({
  stage: {
    maxWidth: 390,
    gap: t.space[4],
    backgroundColor: t.colors.background,
  },
}));

function Demo() {
  const s = useStyles();
  return (
    <Section title="아래 고정 합계 줄 · 이름 + 금액 + 주 단추">
      <View style={s.stage}>
        <TotalBar
          label="총 견적 금액"
          value="1,250,000원"
          actionLabel="견적 보내기"
          onAction={noop}
        />
        <TotalBar
          label="총 견적 금액"
          value="0원"
          actionLabel="견적 보내기"
          onAction={noop}
          disabled
        />
        <TotalBar
          label="총 견적 금액"
          value="1,250,000원"
          actionLabel="견적 보내기"
          onAction={noop}
          loading
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/TotalBar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
