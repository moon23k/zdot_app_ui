import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Text } from 'react-native';
import { PhotoViewer } from '../blocks/photo-viewer/photo-viewer';
import { DayToggleRow } from '../components/day-toggle-row/day-toggle-row';
import { GridBars } from '../components/grid-bars/grid-bars';
import { StatusSteps } from '../components/status-steps/status-steps';
import { SwipeRow } from '../components/swipe-row/swipe-row';
import { TimeWheel } from '../components/time-wheel/time-wheel';
import { BoxGlyph, CameraGlyph, TruckGlyph } from '../internal/glyphs';

describe('TimeWheel', () => {
  const value = { start: '11:00', end: '19:00' };

  it('switches the side when the other time is tapped', async () => {
    const onActiveChange = jest.fn();
    await render(
      <TimeWheel
        value={value}
        active="end"
        onActiveChange={onActiveChange}
        onValueChange={() => {}}
      />
    );
    await fireEvent.press(screen.getByLabelText('시작 11:00'));
    expect(onActiveChange).toHaveBeenCalledWith('start');
    expect(
      screen.getByLabelText('종료 19:00').props.accessibilityState
    ).toMatchObject({ selected: true });
  });

  it('steps the active hour and minute from accessibility actions', async () => {
    const onValueChange = jest.fn();
    await render(
      <TimeWheel
        value={value}
        active="end"
        onActiveChange={() => {}}
        onValueChange={onValueChange}
        minuteStep={15}
      />
    );
    await fireEvent(screen.getByLabelText('종료 시'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '11:00',
      end: '20:00',
    });
    await fireEvent(screen.getByLabelText('종료 분'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '11:00',
      end: '19:15',
    });
    expect(screen.getByText('45')).toBeTruthy();
    expect(screen.queryByText('50')).toBeNull();
  });
});

describe('DayToggleRow', () => {
  it('adds and removes days in weekday order', async () => {
    const onValueChange = jest.fn();
    await render(
      <DayToggleRow
        value={[1, 3]}
        onValueChange={onValueChange}
        disabled={[6]}
      />
    );
    await fireEvent.press(screen.getByLabelText('수요일'));
    expect(onValueChange).toHaveBeenLastCalledWith([1, 2, 3]);
    await fireEvent.press(screen.getByLabelText('화요일'));
    expect(onValueChange).toHaveBeenLastCalledWith([3]);
    await fireEvent.press(screen.getByLabelText('일요일'));
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(
      screen.getByLabelText('목요일').props.accessibilityState
    ).toMatchObject({ checked: true });
  });
});

describe('GridBars selectable', () => {
  const data = [10, 20, 30];
  const axis = [
    ['월', '23'],
    ['화', '24'],
    ['수', '25'],
  ] as const;

  it('selects a bar and shows its value bubble', async () => {
    const onSelect = jest.fn();
    await render(
      <GridBars
        barStyle="thin"
        data={data}
        selected={1}
        onSelect={onSelect}
        valueLabel={(i) => `${data[i]}원`}
        axisLabels={axis}
      />
    );
    expect(screen.getByText('20원')).toBeTruthy();
    expect(screen.queryByText('30원')).toBeNull();
    expect(screen.getByText('24')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('수 25 30원'));
    expect(onSelect).toHaveBeenCalledWith(2);
    expect(
      screen.getByLabelText('화 24 20원').props.accessibilityState
    ).toMatchObject({ selected: true });
  });

  it('keeps the block chart without selection props', async () => {
    await render(
      <GridBars data={[1000, 225000]} axisLabels={['11.2', '12.1']} />
    );
    expect(screen.getByText('24만')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('StatusSteps icon', () => {
  it('reports progress and keeps every label', async () => {
    await render(
      <StatusSteps
        variant="icon"
        steps={['요청', '수거중', '수거완료']}
        icons={[CameraGlyph, TruckGlyph, BoxGlyph]}
        current={1}
      />
    );
    expect(screen.getByLabelText('3단계 중 2단계, 수거중')).toBeTruthy();
    expect(screen.getByText('수거완료')).toBeTruthy();
  });
});

describe('PhotoViewer', () => {
  it('shows the counter, info and closes', async () => {
    const onClose = jest.fn();
    await render(
      <PhotoViewer
        open
        onClose={onClose}
        items={[
          { key: 'a', uri: 'https://example.com/a.jpg' },
          { key: 'b', uri: 'https://example.com/b.jpg' },
        ]}
        index={1}
        onIndexChange={() => {}}
        info={(i) => <Text>{`사진 ${i + 1}`}</Text>}
      />
    );
    expect(screen.getByText('2 / 2')).toBeTruthy();
    expect(screen.getByText('사진 2')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('닫기'));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('SwipeRow', () => {
  it('deletes from the action and skips the swipe when disabled', async () => {
    const onDelete = jest.fn();
    await render(
      <GestureHandlerRootView>
        <SwipeRow onDelete={onDelete}>
          <Text>주문 감사합니다</Text>
        </SwipeRow>
        <SwipeRow disabled onDelete={() => {}}>
          <Text>기본 카테고리</Text>
        </SwipeRow>
      </GestureHandlerRootView>
    );
    expect(screen.getByText('주문 감사합니다')).toBeTruthy();
    expect(screen.getByText('기본 카테고리')).toBeTruthy();
    expect(screen.getAllByLabelText('삭제')).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText('삭제'));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
