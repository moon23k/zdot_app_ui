import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Column, Section, useLoadDemo } from '../../__stories__/helpers';
import { Group } from '../../templates/group';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { ListRow } from '../list-row/list-row';
import { Settle } from '../../internal/settle';
import { Skeleton, SkeletonText } from './skeleton';

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  lines: { flex: 1 },
  end: { alignItems: 'flex-end' },
  tile: { width: 120 },
}));

function RowPlaceholder() {
  const s = useStyles();
  return (
    <View style={s.row}>
      <Skeleton shape="circle" />
      <View style={s.lines}>
        <SkeletonText variant="body" span="long" />
        <SkeletonText variant="label" span="mid" />
      </View>
      <View style={s.end}>
        <SkeletonText variant="body" span="short" />
      </View>
    </View>
  );
}

function Demo() {
  const s = useStyles();
  return (
    <Column>
      <Section title="글자">
        <SkeletonText variant="title" span="long" />
        <SkeletonText variant="body" span="mid" />
        <SkeletonText variant="label" span="short" />
        <Skeleton text="body" lines={3} />
      </Section>
      <Section title="사진 · 원 · 배지">
        <View style={s.row}>
          <View style={s.tile}>
            <Skeleton shape="media" />
          </View>
          <Skeleton shape="circle" />
          <Skeleton shape="badge" />
        </View>
      </Section>
      <Section title="목록 행">
        <RowPlaceholder />
        <RowPlaceholder />
      </Section>
    </Column>
  );
}

function LoadingDemo() {
  const [status, replay] = useLoadDemo(1200);
  return (
    <Column>
      <Group
        title="최근 주문"
        status={status}
        skeleton={
          <>
            <RowPlaceholder />
            <RowPlaceholder />
          </>
        }
      >
        <ListRow title="린넨 오버핏 셔츠" value="35,000원" />
        <ListRow title="머그컵" value="18,000원" />
      </Group>
      <Settle loading={status === 'loading'} skeleton={<RowPlaceholder />}>
        <ListRow title="오늘 매출" value="225,000원" />
      </Settle>
      <Button variant="secondary" size="sm" onPress={replay}>
        다시 불러오기
      </Button>
    </Column>
  );
}

const meta = { title: 'Components/Skeleton', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
