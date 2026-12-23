import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field } from '../components/field/field';
import {
  FormCard,
  FormRow,
  QuickChips,
} from '../components/form-card/form-card';
import { Group } from './group';
import { HeaderAction, NavHeader } from '../components/page-header/nav-header';
import { SegmentedControl } from '../components/segmented-control/segmented-control';
import { Switch } from '../components/switch/switch';
import { Text } from '../components/text/text';
import { TruckGlyph } from '../internal/glyphs';
import { useTheme } from '../theme/theme-provider';
import { Phone } from '../__stories__/phone';
import { FormTemplate } from './scroll-templates';

type Kind = 'free' | 'paid' | 'over';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
});

function plus(value: string, add: number) {
  const next = (Number(value.replace(/,/g, '')) || 0) + add;
  return next.toLocaleString('ko-KR');
}

function Screen() {
  const t = useTheme();
  const [kind, setKind] = useState<Kind>('over');
  const [fee, setFee] = useState('3,000');
  const [free, setFree] = useState('50,000');
  const [jeju, setJeju] = useState('3,000');
  const [island, setIsland] = useState('5,000');
  const [extra, setExtra] = useState(false);
  const dirty = kind !== 'over' || fee !== '3,000' || free !== '50,000';
  return (
    <Phone>
      <NavHeader
        title="배송"
        leading="back"
        onLeadingPress={() => {}}
        right={
          <HeaderAction label="저장" disabled={!dirty} onPress={() => {}} />
        }
      />
      <FormTemplate>
        <View
          style={{
            gap: t.space[3],
            paddingHorizontal: t.space[4],
            paddingTop: t.space[1],
          }}
        >
          <FormCard>
            <View style={[styles.row, { gap: t.space[3] }]}>
              <View style={styles.grow}>
                <Text variant="label" tone="muted">
                  손님에게 보이는 배송비
                </Text>
                <Text variant="title">{`${free}원 이상 무료`}</Text>
                <Text variant="label" tone="muted">
                  {`미만 ${fee}원 · 제주 +${jeju}원`}
                </Text>
              </View>
              <TruckGlyph color={t.colors.faint} size={26} />
            </View>
          </FormCard>
          <FormCard>
            <SegmentedControl<Kind>
              items={[
                { value: 'free', label: '무료' },
                { value: 'paid', label: '유료' },
                { value: 'over', label: '조건부 무료' },
              ]}
              value={kind}
              onValueChange={setKind}
            />
            <View style={{ height: t.space[2] }} />
            <Group>
              {kind !== 'free' ? (
                <Field
                  label="기본 배송비"
                  unit="원"
                  keyboardType="number-pad"
                  value={fee}
                  onChangeText={setFee}
                />
              ) : null}
              {kind === 'over' ? (
                <Field
                  label="무료 배송 기준"
                  unit="원"
                  keyboardType="number-pad"
                  value={free}
                  onChangeText={setFree}
                />
              ) : null}
              {kind === 'over' ? (
                <QuickChips
                  items={[
                    {
                      label: '+1만',
                      onPress: () => setFree(plus(free, 10000)),
                    },
                    {
                      label: '+5만',
                      onPress: () => setFree(plus(free, 50000)),
                    },
                    {
                      label: '+10만',
                      onPress: () => setFree(plus(free, 100000)),
                    },
                  ]}
                />
              ) : null}
            </Group>
          </FormCard>
          <FormCard title="지역 추가 배송비">
            <Group>
              <Field
                label="제주"
                unit="원"
                keyboardType="number-pad"
                value={jeju}
                onChangeText={setJeju}
              />
              <Field
                label="도서산간"
                unit="원"
                keyboardType="number-pad"
                value={island}
                onChangeText={setIsland}
              />
            </Group>
            <FormRow label="도서산간 추가비 받기">
              <Switch value={extra} onValueChange={setExtra} />
            </FormRow>
          </FormCard>
        </View>
      </FormTemplate>
    </Phone>
  );
}

function Demo() {
  return <Screen />;
}

const meta = { title: 'Templates/5 설정 폼', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
