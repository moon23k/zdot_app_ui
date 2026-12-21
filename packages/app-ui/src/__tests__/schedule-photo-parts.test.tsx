import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Text } from 'react-native';
import { PhotoViewer } from '../blocks/photo-viewer/photo-viewer';
import { Calendar } from '../components/calendar/calendar';
import { DayHoursRow } from '../components/day-hours-row/day-hours-row';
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

describe('DayHoursRow', () => {
  it('opens each time cell and switches the day', async () => {
    const onOpenChange = jest.fn();
    const onStartPress = jest.fn();
    const onEndPress = jest.fn();
    await render(
      <DayHoursRow
        label="화"
        open
        onOpenChange={onOpenChange}
        start="10:00"
        end="18:00"
        onStartPress={onStartPress}
        onEndPress={onEndPress}
      />
    );
    await fireEvent.press(screen.getByLabelText('화 시작 10:00'));
    await fireEvent.press(screen.getByLabelText('화 종료 18:00'));
    expect(onStartPress).toHaveBeenCalledTimes(1);
    expect(onEndPress).toHaveBeenCalledTimes(1);
    await fireEvent(screen.getByLabelText('화 영업'), 'valueChange', false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText('휴무')).toBeNull();
  });

  it('shows the closed label instead of times when off', async () => {
    await render(
      <DayHoursRow
        label="월"
        open={false}
        onOpenChange={() => {}}
        start="10:00"
        end="18:00"
      />
    );
    expect(screen.getByText('휴무')).toBeTruthy();
    expect(screen.queryByText('10:00')).toBeNull();
  });
});

describe('Calendar bands', () => {
  const days = ['2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09'].map(
    (date) => ({ date })
  );

  it('names the band on its days and lists it under the month', async () => {
    await render(
      <Calendar
        days={days}
        mode="range"
        value={{}}
        onValueChange={() => {}}
        bands={[{ start: '2026-11-07', end: '2026-11-08', label: '성수기' }]}
      />
    );
    expect(screen.getByLabelText('11월 7일 토요일 성수기')).toBeTruthy();
    expect(screen.getByLabelText('11월 8일 일요일 성수기')).toBeTruthy();
    expect(screen.getByLabelText('11월 9일 월요일')).toBeTruthy();
    expect(screen.getAllByText('성수기 11.7 ~ 11.8')).toHaveLength(1);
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

  it('puts labels beside the marks in one bar', async () => {
    await render(
      <StatusSteps
        variant="icon"
        labels="beside"
        steps={['제출', '심사 중', '승인']}
        current={1}
      />
    );
    expect(screen.getByLabelText('3단계 중 2단계, 심사 중')).toBeTruthy();
    expect(screen.getByText('승인')).toBeTruthy();
  });
});

describe('StatusSteps segment', () => {
  it('shows only the current step name over the segments', async () => {
    await render(
      <StatusSteps
        variant="segment"
        steps={['요청', '수거중', '수거완료', '완료']}
        current={1}
      />
    );
    expect(screen.getByLabelText('4단계 중 2단계, 수거중')).toBeTruthy();
    expect(screen.getByText('수거중')).toBeTruthy();
    expect(screen.queryByText('수거완료')).toBeNull();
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
