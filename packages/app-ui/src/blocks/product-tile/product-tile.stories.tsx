import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { ProductTile, ProductTileSpacer } from './product-tile';

function Demo() {
  return (
    <Section title="2열 상품 · 사진 없음 · 품절 · 빈 칸">
      <View style={styles.row}>
        <ProductTile
          name="패브릭 무드등"
          price="45,000원"
          state="판매 중"
          onPress={() => {}}
        />
        <ProductTile
          name="면 러그 120x180"
          price="69,000원"
          state="품절"
          onPress={() => {}}
        />
      </View>
      <View style={styles.row}>
        <ProductTile
          name="원목 트레이"
          price="26,000원"
          state="판매 중"
          onPress={() => {}}
        />
        <ProductTileSpacer />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 12 } });

const meta = {
  title: 'Blocks/Catalog/ProductTile',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Section title="2열 상품 · 불러오는 중">
      <View style={styles.row}>
        <ProductTile loading />
        <ProductTile loading />
      </View>
      <View style={styles.row}>
        <ProductTile
          name="원목 트레이"
          price="26,000원"
          state="판매 중"
          onPress={() => {}}
        />
        <ProductTile loading />
      </View>
    </Section>
  ),
};

function Picking() {
  const [picked, setPicked] = useState<string[]>(['a']);
  const toggle = (key: string) =>
    setPicked((now) =>
      now.includes(key) ? now.filter((k) => k !== key) : [...now, key]
    );
  return (
    <Section title="2열 상품 · 길게 눌러 선택">
      <View style={styles.row}>
        <ProductTile
          name="패브릭 무드등"
          price="45,000원"
          state="판매 중"
          selected={picked.includes('a')}
          onPress={() => toggle('a')}
        />
        <ProductTile
          name="면 러그 120x180"
          price="69,000원"
          state="품절"
          selected={picked.includes('b')}
          onPress={() => toggle('b')}
        />
      </View>
    </Section>
  );
}

export const Selecting: StoryObj<typeof meta> = {
  render: () => <Picking />,
};
