import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { AlertGlyph, CheckGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { ChoiceCards } from './choice-cards';

const ITEMS = [
  { value: 'ok', label: '이상 없음', icon: CheckGlyph },
  { value: 'issue', label: '문제 있음', icon: AlertGlyph, tone: 'danger' },
] as const;

function Demo() {
  const t = useTheme();
  const [ok, setOk] = useState<'ok' | 'issue'>('ok');
  const [issue, setIssue] = useState<'ok' | 'issue'>('issue');
  const [none, setNone] = useState<'ok' | 'issue' | null>(null);
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <>
      <Section title="수거완료 검수 · 이상 없음">
        <View style={page}>
          <ChoiceCards items={ITEMS} value={ok} onValueChange={setOk} />
        </View>
      </Section>
      <Section title="수거완료 검수 · 문제 있음">
        <View style={page}>
          <ChoiceCards items={ITEMS} value={issue} onValueChange={setIssue} />
        </View>
      </Section>
      <Section title="고르기 전">
        <View style={page}>
          <ChoiceCards items={ITEMS} value={none} onValueChange={setNone} />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/ChoiceCards',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
