import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  BackgroundRail,
  MakeFrame,
  PromptBar,
  RatioPopover,
  SuggestRail,
} from '../index';

const tree = () => JSON.stringify(screen.toJSON());
const count = (text: string, needle: string) => text.split(needle).length - 1;

const RATIOS = [
  { key: '1:1', label: '1:1', ratio: 1 },
  { key: '4:5', label: '4:5', ratio: 0.8 },
];

describe('image make dock', () => {
  it('places the cut-out product on every scene tile', async () => {
    await render(
      <BackgroundRail
        items={[
          { kind: 'auto', key: 'auto', label: '자동' },
          {
            kind: 'image',
            key: 'linen',
            label: '리넨',
            uri: 'https://x/l.jpg',
          },
        ]}
        value="linen"
        cutout="https://x/cut.png"
        onValueChange={() => {}}
      />
    );
    expect(count(tree(), 'https://x/cut.png')).toBe(2);
    expect(screen.getByText('리넨')).toBeTruthy();
  });

  it('shows the scene alone without a cut-out', async () => {
    await render(
      <BackgroundRail
        items={[
          {
            kind: 'image',
            key: 'linen',
            label: '리넨',
            uri: 'https://x/l.jpg',
          },
        ]}
        value="linen"
        onValueChange={() => {}}
      />
    );
    expect(count(tree(), '"uri":')).toBe(1);
  });

  it('opens the ratio from the describe row and picks a shape', async () => {
    const open = jest.fn();
    const pick = jest.fn();
    const close = jest.fn();
    await render(
      <>
        <PromptBar
          value=""
          onChangeText={() => {}}
          onSend={() => {}}
          placeholder="이미지 설명"
          ratio={{ label: '4:5', value: 0.8, onPress: open }}
        />
        <RatioPopover
          open
          items={RATIOS}
          value="4:5"
          onValueChange={pick}
          onClose={close}
        />
      </>
    );
    await fireEvent.press(screen.getByLabelText('비율, 4:5'));
    expect(open).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('1:1'));
    expect(pick).toHaveBeenCalledWith('1:1');
    await fireEvent.press(screen.getByLabelText('닫기'));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('renders nothing while the ratio is closed', async () => {
    await render(
      <RatioPopover
        open={false}
        items={RATIOS}
        value="4:5"
        onValueChange={() => {}}
        onClose={() => {}}
      />
    );
    expect(screen.queryByLabelText('1:1')).toBeNull();
  });

  it('turns send into again and keeps the cost beside it', async () => {
    const again = jest.fn();
    await render(
      <PromptBar
        value="겨울 린넨 30% 할인, 크리스마스까지"
        onChangeText={() => {}}
        onSend={again}
        cost={600}
        again
      />
    );
    await fireEvent.press(screen.getByLabelText('다시 만들기'));
    expect(again).toHaveBeenCalledTimes(1);
    expect(screen.getByText('600')).toBeTruthy();
    expect(screen.queryByLabelText('보내기')).toBeNull();
  });

  it('presses the text area on the frame', async () => {
    const edit = jest.fn();
    await render(
      <MakeFrame
        ratio={0.8}
        ratioLabel="4:5"
        showRatio={false}
        uri="https://x/p.jpg"
        textBox={[0.1, 0.1, 0.8, 0.3]}
        textSelected
        onTextPress={edit}
      />
    );
    await fireEvent(screen.root!, 'layout', {
      nativeEvent: { layout: { width: 200, height: 250 } },
    });
    await fireEvent.press(screen.getByLabelText('문구 수정'));
    expect(edit).toHaveBeenCalledTimes(1);
  });

  it('hides the ratio chip on the frame and blurs the source while making', async () => {
    await render(
      <MakeFrame
        ratio={0.8}
        ratioLabel="4:5"
        showRatio={false}
        uri="https://x/p.jpg"
        pending
      />
    );
    await fireEvent(screen.root!, 'layout', {
      nativeEvent: { layout: { width: 200, height: 250 } },
    });
    expect(screen.queryByLabelText('비율, 4:5')).toBeNull();
    expect(tree()).toMatch(/"blurRadius":[1-9]/);
  });

  it('fills the popup from a suggestion card', async () => {
    const pick = jest.fn();
    await render(
      <SuggestRail
        items={[
          {
            key: 'new',
            tag: '새 상품',
            label: '스톤 머그 새로 나왔어요',
            uri: 'https://x/m.jpg',
            onPress: pick,
          },
          {
            key: 'coupon',
            tag: '쿠폰',
            label: '베리 타르트 10% 할인',
            onPress: () => {},
          },
        ]}
      />
    );
    await fireEvent.press(
      screen.getByLabelText('새 상품, 스톤 머그 새로 나왔어요')
    );
    expect(pick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('쿠폰')).toBeTruthy();
  });

  it('fills the frame with a result in the same ratio', async () => {
    await render(
      <MakeFrame
        ratio={0.8}
        ratioLabel="4:5"
        showRatio={false}
        uri="https://x/r.jpg"
        fill="cover"
      />
    );
    await fireEvent(screen.root!, 'layout', {
      nativeEvent: { layout: { width: 200, height: 250 } },
    });
    expect(tree()).toContain('"resizeMode":"cover"');
    expect(tree()).not.toContain('"resizeMode":"contain"');
  });
});
