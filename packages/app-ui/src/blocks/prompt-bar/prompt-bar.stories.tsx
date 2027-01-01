import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { sample, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { PromptBar } from './prompt-bar';

function Demo() {
  const t = useTheme();
  const [value, setValue] = useState('잎사귀를 조금 줄여 주세요');
  const [attached, setAttached] = useState(true);
  return (
    <View style={{ marginHorizontal: -t.space[4] }}>
      <Section title="첨부 · 크레딧">
        <PromptBar
          value={value}
          onChangeText={setValue}
          onSend={() => {}}
          placeholder="요청"
          onAttach={() => setAttached(true)}
          attachments={
            attached
              ? [
                  {
                    key: 'a',
                    label: '로고 후보 1',
                    ...sample(225),
                    onRemove: () => setAttached(false),
                  },
                ]
              : []
          }
          ratio={{ label: '4:5', value: 0.8, onPress: () => {} }}
          count={{ label: '4장', onPress: () => {} }}
          look={{ label: '자동', onPress: () => {} }}
          cost={600}
        />
      </Section>
      <Section title="빈 입력">
        <PromptBar
          value=""
          onChangeText={() => {}}
          onSend={() => {}}
          placeholder="요청"
          cost={200}
        />
      </Section>
      <Section title="다시 만들기">
        <PromptBar
          value="겨울 린넨 전 상품 30% 할인, 크리스마스까지"
          onChangeText={() => {}}
          onSend={() => {}}
          cost={600}
          again
        />
      </Section>
      <Section title="보내는 중">
        <PromptBar
          value="글자를 조금 키워 주세요"
          onChangeText={() => {}}
          onSend={() => {}}
          loading
        />
      </Section>
    </View>
  );
}

const meta = {
  title: 'Blocks/PromptBar',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
