import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { GlobeGlyph } from '../../internal/glyphs';
import type { IconRenderProps } from '../../internal/icon';
import { makeStyles } from '../../utils/styles';
import { EmptyState } from './empty-state';

const useStyles = makeStyles((t) => ({
  screen: {
    height: 360,
    maxWidth: 390,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  card: {
    maxWidth: 390,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  frame: {
    height: 360,
    maxWidth: 358,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  trayBox: { justifyContent: 'flex-end' },
  tray: {
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
}));

function TrayIcon({ color, size }: IconRenderProps) {
  const s = useStyles();
  return (
    <View
      style={[
        s.trayBox,
        { width: size, height: size, paddingBottom: size * 0.15 },
      ]}
    >
      <View style={[s.tray, { height: size * 0.45, borderColor: color }]} />
    </View>
  );
}

function Screen({ children }: { children: ReactNode }) {
  return <View style={useStyles().screen}>{children}</View>;
}

function Demo() {
  const s = useStyles();
  return (
    <>
      <Section title="default · 목록이 비었을 때">
        <Screen>
          <EmptyState
            icon={TrayIcon}
            title="아직 주문이 없어요"
            action={{ label: '내 가게 링크 공유', onPress: () => {} }}
          />
        </Screen>
      </Section>
      <Section title="actions · 처음 채우기">
        <Screen>
          <EmptyState
            title="아직 내용이 없어요"
            actions={[
              { label: '글 추가', onPress: () => {} },
              { label: '사진 추가', onPress: () => {} },
            ]}
          />
        </Screen>
      </Section>
      <Section title="search · 검색 · 필터 결과 없음">
        <Screen>
          <EmptyState
            variant="search"
            title="‘머그컵’ 배송중 주문이 없어요"
            action={{ label: '조건 초기화', onPress: () => {} }}
          />
        </Screen>
      </Section>
      <Section title="error · 불러오지 못했을 때">
        <Screen>
          <EmptyState
            variant="error"
            title="리뷰를 불러오지 못했어요"
            action={{ label: '다시 불러오기', onPress: () => {} }}
          />
        </Screen>
      </Section>
      <Section title="inline · 미리보기 실패 자리">
        <View style={s.frame}>
          <EmptyState
            variant="inline"
            icon={GlobeGlyph}
            title="미리보기를 불러오지 못했어요"
            action={{ label: '다시 시도', onPress: () => {} }}
          />
        </View>
      </Section>
      <Section title="section · 화면 안 한 섹션">
        <View style={s.card}>
          <EmptyState
            variant="section"
            icon={TrayIcon}
            title="아직 없어요"
            action={{ label: '링크 공유', onPress: () => {} }}
          />
        </View>
      </Section>
      <Section title="section · 문구만">
        <View style={s.card}>
          <EmptyState variant="section" title="회차 없음" />
        </View>
      </Section>
    </>
  );
}

const meta = { title: 'Components/EmptyState', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
