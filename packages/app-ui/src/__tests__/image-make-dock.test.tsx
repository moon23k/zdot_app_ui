import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  BackgroundRail,
  CostAction,
  DescribeBar,
  MakeFrame,
  RatioPopover,
  ResultBar,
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
        <DescribeBar
          variant="row"
          value=""
          onChangeText={() => {}}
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

  it('keeps the cost inside the make button', async () => {
    await render(<CostAction label="만들기" cost={600} onPress={() => {}} />);
    const button = screen.getByRole('button');
    expect(button).toHaveTextContent(/만들기.*600/);
  });

  it('keeps the needed cost on the charge button', async () => {
    await render(<CostAction label="충전하기" cost={700} onPress={() => {}} />);
    expect(screen.getByRole('button')).toHaveTextContent(/충전하기.*700/);
  });

  it('retries with a cost next to the done button', async () => {
    const again = jest.fn();
    const done = jest.fn();
    const edit = jest.fn();
    await render(
      <ResultBar
        again={{ label: '다시 만들기', cost: 600, onPress: again }}
        secondary={{ label: '수정', onPress: edit }}
        primary={{ label: '게시', onPress: done }}
      />
    );
    await fireEvent.press(screen.getByLabelText('다시 만들기'));
    await fireEvent.press(screen.getByText('수정'));
    await fireEvent.press(screen.getByText('게시'));
    expect(again).toHaveBeenCalledTimes(1);
    expect(edit).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledTimes(1);
    expect(screen.getByText('600')).toBeTruthy();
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
