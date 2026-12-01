import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { Button } from '../button/button';
import { MemberRow } from './member-row';

const noop = () => {};

function Demo() {
  const t = useTheme();
  const card = {
    maxWidth: 390,
    paddingVertical: t.space[1] + 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="구성원 · 대표는 글자, 나머지는 바꿀 수 있는 칩">
        <View style={card}>
          <MemberRow
            name="주문 데모 리빙 대표"
            me="나"
            caption="f6-orders@demo.zdot"
            face={{ name: '대표' }}
            role="대표"
          />
          <MemberRow
            name="김매니저"
            caption="f15-manager@demo.zdot"
            face={{ name: '김매니저' }}
            role="매니저"
            onRolePress={noop}
          />
          <MemberRow
            name="두 곳을 운영하는 스토어 대표"
            caption="f15-branch@demo.zdot"
            face={{ name: '두' }}
            role="직원"
            onRolePress={noop}
          />
        </View>
      </Section>
      <Section title="초대 중 · 중립 단추 + ✕">
        <View style={card}>
          <MemberRow
            name="매니저 초대"
            caption="12월 6일까지"
            action={
              <Button variant="secondary" size="sm" onPress={noop}>
                링크 공유
              </Button>
            }
            onDismiss={noop}
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/MemberRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
