import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  ActionBar,
  ScrollScope,
  StepScreen,
  useScrollReport,
  type Scroller,
} from '../index';
import { BottomBar } from '../blocks/screen-parts/screen-parts';
import { SurfaceScope } from '../internal/surface';

const action = { label: '저장', onPress: () => {} };

function Shell({ children }: { children: ReactNode }) {
  const { scrollProps } = useScrollReport({ current: null as Scroller | null });
  return (
    <>
      <ScrollView testID="scroll" {...scrollProps} />
      {children}
    </>
  );
}

const bar = (
  <SurfaceScope surface="plain">
    <BottomBar primaryAction={action} />
  </SurfaceScope>
);

const step = (
  <StepScreen floatingAction chosen={null} primaryAction={action}>
    <View testID="inside" />
  </StepScreen>
);

const opacity = () =>
  StyleSheet.flatten(screen.getByTestId('more-fade').props.style).opacity;

const scroller = () => {
  let node = screen.queryByTestId('scroll') ?? screen.getByTestId('inside');
  while (!node.props.onContentSizeChange && node.parent) node = node.parent;
  return node;
};

describe('fade above the bottom bar', () => {
  it.each([
    ['BottomBar', bar, true],
    ['ActionBar', <ActionBar key="bar" action={action} />, true],
    ['StepScreen', step, false],
  ])('%s shows it only while content remains', async (_, part, shell) => {
    await render(
      <ScrollScope scrollKey="screen">
        {shell ? <Shell>{part}</Shell> : part}
      </ScrollScope>
    );
    expect(opacity()).toBe(1);
    const at = (y: number) => ({
      nativeEvent: {
        contentOffset: { x: 0, y },
        contentSize: { width: 400, height: 1000 },
        layoutMeasurement: { width: 400, height: 600 },
      },
    });
    await fireEvent.scroll(scroller(), at(100));
    expect(opacity()).toBe(1);
    await fireEvent.scroll(scroller(), at(400));
    expect(opacity()).toBe(0);
  });

  it('stays on without a scroll key', async () => {
    await render(bar);
    expect(opacity()).toBe(1);
  });

  it('stays on when no scroller reports under the key', async () => {
    await render(<ScrollScope scrollKey="screen">{bar}</ScrollScope>);
    expect(opacity()).toBe(1);
  });
});
