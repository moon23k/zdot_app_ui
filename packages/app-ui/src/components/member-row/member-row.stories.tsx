import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { LinkGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { FormCard } from '../form-card/form-card';
import { MemberRow } from './member-row';

const noop = () => {};

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="구성원 · 회색 원 + 역할 글자">
        <View style={page}>
          <FormCard divided>
            <MemberRow
              name="주문 데모 리빙 대표"
              me="나"
              caption="f6-orders@demo.malldot"
              role="대표"
            />
            <MemberRow
              name="김매니저"
              caption="f15-manager@demo.malldot"
              role="매니저"
              onRolePress={noop}
            />
            <MemberRow
              name="이직원"
              caption="f15-staff@demo.malldot"
              role="직원"
              onRolePress={noop}
            />
          </FormCard>
        </View>
      </Section>
      <Section title="초대 중 · 링크 아이콘 + 주황 글자 동작">
        <View style={page}>
          <FormCard divided>
            <MemberRow
              name="매니저 초대 링크"
              caption="12월 6일까지"
              icon={LinkGlyph}
              action={{ label: '공유', onPress: noop }}
            />
            <MemberRow
              name="직원 초대 링크"
              caption="12월 6일까지"
              icon={LinkGlyph}
              action={{ label: '공유', onPress: noop }}
            />
          </FormCard>
        </View>
      </Section>
    </>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/MemberRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

function LoadingDemo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.surface,
  };
  return (
    <Section title="구성원 · 불러오는 중">
      <View style={page}>
        <FormCard divided>
          <MemberRow loading caption role />
          <MemberRow
            name="김매니저"
            caption="f15-manager@demo.malldot"
            role="매니저"
            onRolePress={noop}
          />
          <MemberRow loading caption role />
        </FormCard>
      </View>
    </Section>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
