import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { StyleSheet, View } from 'react-native';
import { sample } from '../../__stories__/helpers';
import { PhotoPair } from './photo-pair';

const left = {
  name: '서교 한상',
  photo: sample(292, 400, 520).uri,
  logo: sample(42, 96).uri,
};
const right = {
  name: '서교 베이커리',
  photo: sample(431, 400, 520).uri,
  logo: sample(44, 96).uri,
};

const styles = StyleSheet.create({ stack: { maxWidth: 390, gap: 24 } });

function Demo() {
  return (
    <View style={styles.stack}>
      <PhotoPair
        backdrop
        left={left}
        right={right}
        title="서교 한상 × 서교 베이커리"
        caption={{ label: '링크 요청 · 12.04 14:32', dot: 'primary' }}
      />
      <PhotoPair
        backdrop
        joined
        left={left}
        right={right}
        title="서교 한상 × 서교 베이커리"
        overline={{ label: '링크됨', dot: 'primary' }}
        caption={{ label: '2026. 12. 04 14:40' }}
      />
      <PhotoPair
        left={{ name: '서교 한상' }}
        right={{ name: '서교 베이커리' }}
        title="서교 한상 × 서교 베이커리"
        caption={{ label: '수락 대기 · 12.04 14:32', dot: 'muted' }}
      />
    </View>
  );
}

const meta = { title: 'Blocks/PhotoPair', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
