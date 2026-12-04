import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { StyleSheet, View } from 'react-native';
import { GlobeGlyph, ReceiptGlyph } from '../../internal/glyphs';
import { sample } from '../../__stories__/helpers';
import { Button } from '../button/button';
import { PerkCoupon } from '../perk-coupon/perk-coupon';
import { Text } from '../text/text';
import { MiniScreen } from './mini-screen';
import { MiniSiteHead, MiniSiteRows } from './mini-site';

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 10, maxWidth: 380 },
});

function Demo() {
  return (
    <View style={styles.pair}>
      <MiniScreen label="내 손님 사이트" icon={GlobeGlyph} url="seogyo-bakery">
        <MiniSiteHead
          name="서교 베이커리"
          cover={sample(431, 400, 240).uri}
          logo={sample(44, 96).uri}
        />
        <MiniSiteRows
          title="우리 동네 가게"
          rows={[
            {
              key: 'a',
              name: '서교 한상',
              dong: '서교동',
              perk: '1,000원 할인',
              marked: true,
            },
            {
              key: 'b',
              name: '와우 커피',
              dong: '서교동',
              perk: '아메리카노 증정',
            },
            { key: 'c', name: '연남 꽃집', dong: '연남동', perk: '10% 할인' },
          ]}
        />
      </MiniScreen>
      <MiniScreen label="내 계산대" icon={ReceiptGlyph} padded>
        <Text variant="label" weight="strong" tone="title">
          혜택 대상 1
        </Text>
        <PerkCoupon
          size="sm"
          who="서교 한상 손님"
          amount="2,000원 할인"
          at="D-7 · 12.11까지"
          photo={sample(292, 400, 240).uri}
          logo={sample(42, 96).uri}
        />
        <Button size="sm">사용 처리</Button>
      </MiniScreen>
    </View>
  );
}

const meta = {
  title: 'Components/MiniScreen',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const CustomerView: StoryObj<typeof meta> = {};
