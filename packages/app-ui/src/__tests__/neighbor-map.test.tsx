import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text as RNText } from 'react-native';
import { nextMapSheetSnap } from '../blocks/map-sheet/map-sheet';
import { TAB_ICONS } from '../internal/tab-icon-pairs';
import { semantic } from '../theme/base';
import {
  FloatingTabBar,
  LogoPin,
  LogoRow,
  logoPinSize,
  MapSheet,
  ThemeProvider,
} from '../index';

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

const layout = (height: number) => ({
  nativeEvent: { layout: { x: 0, y: 0, width: 390, height } },
});

describe('LogoPin', () => {
  it('sizes the ring by kind and grows when selected', async () => {
    expect(logoPinSize('store')).toBe(38);
    expect(logoPinSize('linked')).toBe(44);
    expect(logoPinSize('me')).toBe(56);
    expect(logoPinSize('store', true)).toBe(46);
    await render(
      <ThemeProvider>
        <LogoPin kind="linked" label="와우 커피" />
      </ThemeProvider>
    );
    const ring = flat(screen.getByTestId('logo-pin-ring'));
    expect(ring.width).toBe(44);
    expect(ring.backgroundColor).toBe(semantic.light.primaryEdge);
    expect(flat(screen.getByTestId('logo-pin-tail')).backgroundColor).toBe(
      semantic.light.primaryEdge
    );
    expect(screen.getByText('와우 커피')).toBeTruthy();
    expect(screen.queryByTestId('logo-pin-dot')).toBeNull();
  });

  it('shows the request dot and plain white ring for other stores', async () => {
    await render(
      <ThemeProvider>
        <LogoPin dot selected label="서교 꽃집" />
      </ThemeProvider>
    );
    expect(screen.getByTestId('logo-pin-dot')).toBeTruthy();
    const ring = flat(screen.getByTestId('logo-pin-ring'));
    expect(ring.width).toBe(46);
    expect(ring.backgroundColor).toBe(semantic.light.surface);
  });

  it('is a button only when pressable', async () => {
    const onPress = jest.fn();
    await render(<LogoPin label="내 가게" kind="me" />);
    expect(screen.queryByRole('button')).toBeNull();
    await render(<LogoPin label="홍대 문구" selected onPress={onPress} />);
    const pin = screen.getByRole('button', { name: '홍대 문구' });
    expect(pin.props.accessibilityState.selected).toBe(true);
    await fireEvent.press(pin);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('LogoRow', () => {
  it('draws rings, badges and the request dot by state', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <LogoRow
          items={[
            {
              key: 'a',
              name: '서교 반점',
              state: 'linked',
              badge: 2,
              onPress,
            },
            { key: 'b', name: '서교 꽃집', state: 'incoming' },
            { key: 'c', name: '연남 책방', state: 'outgoing', badge: 120 },
            { key: 'd', name: '서교 세탁' },
          ]}
        />
      </ThemeProvider>
    );
    expect(flat(screen.getByTestId('logo-row-frame-a')).borderColor).toBe(
      semantic.light.primaryEdge
    );
    expect(flat(screen.getByTestId('logo-row-frame-b')).borderColor).toBe(
      semantic.light.line
    );
    expect(flat(screen.getByTestId('logo-row-frame-d')).borderColor).toBe(
      'transparent'
    );
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getByTestId('logo-row-dot-b')).toBeTruthy();
    expect(screen.queryByTestId('logo-row-dot-a')).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: '서교 반점, 링크된 가게, 새 알림 2' })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('서교 꽃집, 받은 요청')).toBeTruthy();
    expect(
      screen.getByLabelText('연남 책방, 보낸 요청, 새 알림 120')
    ).toBeTruthy();
  });

  it('leads with the add item only when it has a label and handler', async () => {
    const onAdd = jest.fn();
    await render(<LogoRow items={[]} onAdd={onAdd} />);
    expect(screen.queryByRole('button')).toBeNull();
    await render(<LogoRow items={[]} addLabel="찾기" onAdd={onAdd} />);
    await fireEvent.press(screen.getByRole('button', { name: '찾기' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.getByText('찾기')).toBeTruthy();
  });
});

describe('MapSheet', () => {
  it('toggles snap from the handle and only scrolls the body when full', async () => {
    const onSnapChange = jest.fn();
    const view = await render(
      <MapSheet
        snap="peek"
        onSnapChange={onSnapChange}
        header={<RNText>링크된 가게</RNText>}
      >
        <RNText>가까운 가게</RNText>
      </MapSheet>
    );
    expect(screen.getByText('링크된 가게')).toBeTruthy();
    expect(screen.queryByTestId('map-sheet-scroll')).toBeNull();
    expect(
      screen.getByTestId('map-sheet-scroll', { includeHiddenElements: true })
        .props.scrollEnabled
    ).toBe(false);
    const handle = screen.getByRole('button', { name: '펼치기' });
    expect(handle.props.accessibilityState.expanded).toBe(false);
    await fireEvent.press(handle);
    expect(onSnapChange).toHaveBeenLastCalledWith('full');
    await view.rerender(
      <MapSheet
        snap="full"
        onSnapChange={onSnapChange}
        header={<RNText>링크된 가게</RNText>}
      >
        <RNText>가까운 가게</RNText>
      </MapSheet>
    );
    expect(screen.getByTestId('map-sheet-scroll').props.scrollEnabled).toBe(
      true
    );
    await fireEvent.press(screen.getByRole('button', { name: '접기' }));
    expect(onSnapChange).toHaveBeenLastCalledWith('peek');
  });

  it('reports the peek height from the measured header plus inset', async () => {
    const onPeekHeightChange = jest.fn();
    const view = await render(
      <MapSheet
        snap="peek"
        onSnapChange={() => {}}
        bottomInset={34}
        onPeekHeightChange={onPeekHeightChange}
        header={<RNText>링크된 가게</RNText>}
      />
    );
    expect(onPeekHeightChange).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId('map-sheet'), 'layout', layout(700));
    const top = screen.getByTestId('map-sheet-top');
    await act(async () => top.props.onLayout(layout(140)));
    expect(onPeekHeightChange).toHaveBeenLastCalledWith(174);
    await view.rerender(
      <MapSheet
        snap="peek"
        onSnapChange={() => {}}
        bottomInset={34}
        peekHeight={200}
        onPeekHeightChange={onPeekHeightChange}
      />
    );
    expect(onPeekHeightChange).toHaveBeenLastCalledWith(234);
  });

  it('snaps on a long drag or a fling and holds otherwise', () => {
    expect(nextMapSheetSnap('peek', -60, 0)).toBe('full');
    expect(nextMapSheetSnap('peek', -10, -1)).toBe('full');
    expect(nextMapSheetSnap('peek', -10, 0)).toBe('peek');
    expect(nextMapSheetSnap('peek', 80, 2)).toBe('peek');
    expect(nextMapSheetSnap('full', 60, 0)).toBe('peek');
    expect(nextMapSheetSnap('full', 10, 1)).toBe('peek');
    expect(nextMapSheetSnap('full', -80, -2)).toBe('full');
  });
});

describe('FloatingTabBar neighbor icon', () => {
  it('swaps the map pin outline for the filled pin when selected', async () => {
    const items = [
      { key: 'home', label: '홈', icon: 'home' },
      { key: 'neighbor', label: '동네', icon: 'neighbor' },
    ] as const;
    const view = await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    const uris = () => {
      const found: string[] = [];
      const walk = (node: unknown) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        const n = node as {
          props?: { source?: { uri?: string } };
          children?: unknown[] | null;
        };
        if (n.props?.source?.uri) found.push(n.props.source.uri);
        (n.children ?? []).forEach(walk);
      };
      walk(view.toJSON());
      return found;
    };
    expect(uris()).toContain(TAB_ICONS.neighbor.line);
    await view.rerender(
      <FloatingTabBar items={items} value="neighbor" onValueChange={() => {}} />
    );
    expect(uris()).toContain(TAB_ICONS.neighbor.fill);
  });
});
