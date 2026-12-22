import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  BackgroundRail,
  ChoiceRail,
  LinkGlyph,
  ThumbRow,
  canvasFit,
} from '../index';

describe('placement geometry', () => {
  it('fits the canvas into the stage', () => {
    expect(canvasFit({ width: 360, height: 400 }, 1, 20)).toEqual({
      width: 320,
      height: 320,
    });
    expect(canvasFit({ width: 360, height: 400 }, 16 / 9, 20)).toEqual({
      width: 320,
      height: 180,
    });
  });
});

describe('BackgroundRail', () => {
  it('picks a background and opens the library tile', async () => {
    const bg = jest.fn();
    const add = jest.fn();
    await render(
      <BackgroundRail
        items={[
          { kind: 'auto', key: 'auto', label: '자동' },
          {
            kind: 'image',
            key: 'marble',
            label: '대리석',
            uri: 'https://x/m.jpg',
          },
        ]}
        value="auto"
        onValueChange={bg}
        onAdd={add}
      />
    );
    expect(
      screen.getByLabelText('자동').props.accessibilityState
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('대리석'));
    expect(bg).toHaveBeenCalledWith('marble');
    await fireEvent.press(screen.getByLabelText('보관함'));
    expect(add).toHaveBeenCalledTimes(1);
  });
});

describe('ThumbRow · ChoiceRail made', () => {
  it('removes a reference and adds more', async () => {
    const remove = jest.fn();
    const add = jest.fn();
    await render(
      <ThumbRow
        items={[
          {
            key: 'a',
            accessibilityLabel: '참고 이미지',
            uri: 'https://x/a.jpg',
            onRemove: remove,
          },
          { key: 'link', accessibilityLabel: '참고 링크', icon: LinkGlyph },
        ]}
        onAdd={add}
        addLabel="사진 올리기"
      />
    );
    await fireEvent.press(screen.getByLabelText('참고 이미지 삭제'));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('참고 링크')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('사진 올리기'));
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('marks an AI photo tile', async () => {
    await render(
      <ChoiceRail
        width={80}
        height={80}
        items={[
          {
            key: 'p',
            accessibilityLabel: '사진 1',
            selected: true,
            children: <Text>p</Text>,
          },
          {
            key: 'ai',
            accessibilityLabel: '사진 2',
            selected: false,
            made: true,
            children: <Text>ai</Text>,
          },
        ]}
      />
    );
    expect(screen.getAllByLabelText('AI')).toHaveLength(1);
  });
});
