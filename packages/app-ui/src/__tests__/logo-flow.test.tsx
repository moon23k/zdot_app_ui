import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import {
  ActionBar,
  Field,
  IconButton,
  ImageChoice,
  ImagePager,
  ImageTileGrid,
  PencilGlyph,
  PromptBar,
  TypeGlyph,
} from '../index';

const tiles = [
  { key: 'a', label: '심플 예시', uri: 'https://example.com/a.png' },
  { key: 'b', label: '모던 예시', uri: 'https://example.com/b.png' },
  { key: 'c', label: '레트로 예시', pending: true },
];

describe('ImageTileGrid', () => {
  it('reports presses without selection', async () => {
    const onPress = jest.fn();
    await render(<ImageTileGrid items={tiles} onPress={onPress} />);
    await fireEvent.press(screen.getByLabelText('모던 예시'));
    expect(onPress).toHaveBeenCalledWith('b');
    expect(screen.queryByLabelText('레트로 예시')).toBeNull();
  });

  it('marks the selected tile as checked', async () => {
    function Pick() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <ImageTileGrid items={tiles} value={value} onValueChange={setValue} />
      );
    }
    await render(<Pick />);
    await fireEvent.press(screen.getByLabelText('심플 예시'));
    expect(
      screen.getByRole('radio', { name: '심플 예시' }).props.accessibilityState
        .checked
    ).toBe(true);
    expect(
      screen.getByRole('radio', { name: '모던 예시' }).props.accessibilityState
        .checked
    ).toBe(false);
  });

  it('shows a busy placeholder while loading', async () => {
    await render(
      <ImageTileGrid items={tiles} loading loadingLabel="불러오는 중" />
    );
    expect(screen.getByLabelText('불러오는 중')).toBeTruthy();
    expect(screen.queryByLabelText('심플 예시')).toBeNull();
  });
});

describe('ImagePager', () => {
  const pages = [
    { key: 'a', label: '로고 후보 1', uri: 'https://example.com/a.png' },
    { key: 'b', label: '로고 후보 2', uri: 'https://example.com/b.png' },
  ];

  it('shows the primary mark outside the photo and no counter pill', async () => {
    await render(
      <ImagePager
        items={pages}
        index={0}
        onIndexChange={() => {}}
        primaryKey="a"
      />
    );
    expect(screen.queryByText('1/2')).toBeNull();
    expect(screen.getByText('대표')).toBeTruthy();
    expect(screen.getByLabelText('로고 후보 1, 대표')).toBeTruthy();
  });

  it('moves with accessibility actions and opens the current page', async () => {
    const onIndexChange = jest.fn();
    const onPress = jest.fn();
    await render(
      <ImagePager
        items={pages}
        index={0}
        onIndexChange={onIndexChange}
        onPress={onPress}
      />
    );
    const pager = screen.getByRole('adjustable');
    await fireEvent(pager, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onIndexChange).not.toHaveBeenCalled();
    await fireEvent(pager, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    await fireEvent(pager, 'accessibilityAction', {
      nativeEvent: { actionName: 'activate' },
    });
    expect(onPress).toHaveBeenCalledWith('a');
  });

  it('shows only a skeleton while loading', async () => {
    await render(
      <ImagePager items={pages} index={0} onIndexChange={() => {}} loading />
    );
    expect(screen.getByLabelText('만드는 중')).toBeTruthy();
    expect(screen.queryByText('1/2')).toBeNull();
  });
});

describe('ActionBar', () => {
  it('runs tools and the main action, skipping disabled tools', async () => {
    const edit = jest.fn();
    const text = jest.fn();
    const main = jest.fn();
    await render(
      <ActionBar
        tools={[
          { key: 'edit', icon: PencilGlyph, label: '편집', onPress: edit },
          {
            key: 'text',
            icon: TypeGlyph,
            label: '텍스트',
            onPress: text,
            disabled: true,
          },
        ]}
        action={{ label: '대표 지정', onPress: main }}
      />
    );
    await fireEvent.press(screen.getByLabelText('편집'));
    await fireEvent.press(screen.getByLabelText('텍스트'));
    await fireEvent.press(screen.getByText('대표 지정'));
    expect(edit).toHaveBeenCalledTimes(1);
    expect(text).not.toHaveBeenCalled();
    expect(main).toHaveBeenCalledTimes(1);
  });
});

describe('ImageChoice', () => {
  it('selects one picture option', async () => {
    const onValueChange = jest.fn();
    await render(
      <ImageChoice
        items={[
          { value: 'text', label: '텍스트 로고' },
          { value: 'icon', label: '아이콘 로고' },
          { value: 'badge', label: '배지 로고' },
        ]}
        value="text"
        onValueChange={onValueChange}
      />
    );
    expect(
      screen.getByRole('radio', { name: '텍스트 로고' }).props
        .accessibilityState.checked
    ).toBe(true);
    await fireEvent.press(screen.getByText('텍스트 로고'));
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('배지 로고'));
    expect(onValueChange).toHaveBeenCalledWith('badge');
  });
});

describe('PromptBar', () => {
  it('sends only with text and shows the cost', async () => {
    const onSend = jest.fn();
    const { rerender } = await render(
      <PromptBar
        value=" "
        onChangeText={() => {}}
        onSend={onSend}
        placeholder="요청"
        cost={200}
      />
    );
    expect(screen.getByText('200')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('보내기'));
    expect(onSend).not.toHaveBeenCalled();
    await rerender(
      <PromptBar
        value="잎사귀를 조금 줄여 주세요"
        onChangeText={() => {}}
        onSend={onSend}
        placeholder="요청"
        cost={200}
      />
    );
    await fireEvent.press(screen.getByLabelText('보내기'));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('adds and removes attachments', async () => {
    const onRemove = jest.fn();
    const onAttach = jest.fn();
    await render(
      <PromptBar
        value=""
        onChangeText={() => {}}
        onSend={() => {}}
        onAttach={onAttach}
        attachments={[
          {
            key: 'a',
            label: '로고 후보 1',
            uri: 'https://example.com/a.png',
            onRemove,
          },
        ]}
      />
    );
    await fireEvent.press(screen.getByLabelText('로고 후보 1 첨부 삭제'));
    await fireEvent.press(screen.getByLabelText('사진 추가'));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onAttach).toHaveBeenCalledTimes(1);
  });

  it('does not send while loading', async () => {
    const onSend = jest.fn();
    await render(
      <PromptBar value="글자" onChangeText={() => {}} onSend={onSend} loading />
    );
    await fireEvent.press(screen.getByLabelText('보내기'));
    expect(onSend).not.toHaveBeenCalled();
  });
});

describe('IconButton size and disabled', () => {
  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton
        icon={PencilGlyph}
        accessibilityLabel="편집"
        size="lg"
        disabled
        onPress={onPress}
      />
    );
    await fireEvent.press(screen.getByLabelText('편집'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Field marks', () => {
  it('shows required and optional marks', async () => {
    await render(
      <>
        <Field label="브랜드 이름" required />
        <Field label="슬로건" optional />
      </>
    );
    expect(screen.getByLabelText('브랜드 이름, 필수')).toBeTruthy();
    expect(screen.getByLabelText('슬로건, 선택')).toBeTruthy();
    expect(screen.getByText('선택')).toBeTruthy();
  });
});
