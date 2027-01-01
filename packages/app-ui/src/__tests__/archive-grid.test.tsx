import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  ArchiveFolders,
  ArchiveGrid,
  SelectionBar,
  ShareGlyph,
  stackColumns,
  TrashGlyph,
} from '../index';

const layout = { nativeEvent: { layout: { width: 390, height: 800 } } };

describe('stackColumns', () => {
  it('puts each item under the shorter column', () => {
    const columns = stackColumns(['tall', 'wide', 'a', 'b'], (key) =>
      key === 'tall' ? 0.5 : key === 'wide' ? 2 : 1
    );
    expect(columns).toEqual([['tall'], ['wide', 'a', 'b']]);
  });
});

describe('ArchiveGrid', () => {
  const items = [
    { key: 'p1', uri: 'https://x/1.jpg', ratio: 1.5 },
    { key: 'l1', uri: 'https://x/l.png', logo: true, locked: true },
  ];

  it('shows a making tile with a ring and keeps it closed', async () => {
    const onPress = jest.fn();
    await render(
      <ArchiveGrid
        items={[
          { key: 'job', uri: null, label: 'AI 이미지 1/4', progress: 0.4 },
        ]}
        onPress={onPress}
      />
    );
    await fireEvent(screen.getByTestId('archive-grid'), 'layout', layout);
    await fireEvent.press(
      screen.getByRole('button', { name: 'AI 이미지 1/4' })
    );
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('draws only the title when empty and keeps the lead tile', async () => {
    const onAdd = jest.fn();
    const page = (lead?: { label: string; onPress: () => void }) => (
      <ArchiveGrid
        items={[]}
        onPress={jest.fn()}
        lead={lead}
        empty={{ title: '사진이 없어요' }}
      />
    );
    const view = await render(page());
    expect(screen.getByText('사진이 없어요')).toBeTruthy();
    expect(screen.queryByTestId('archive-grid')).toBeNull();
    await view.rerender(page({ label: '사진첩', onPress: onAdd }));
    expect(screen.getByText('사진이 없어요')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('사진첩'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('opens a photo and blocks locked logos while selecting', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(
      <ArchiveGrid items={items} onPress={onPress} />
    );
    await fireEvent(screen.getByTestId('archive-grid'), 'layout', layout);
    await fireEvent.press(screen.getByLabelText('사진'));
    expect(onPress).toHaveBeenCalledWith('p1');

    await rerender(
      <ArchiveGrid
        items={items}
        onPress={onPress}
        selecting
        selected={['p1']}
      />
    );
    expect(
      screen.getByRole('checkbox', { name: '사진' }).props.accessibilityState
    ).toMatchObject({
      checked: true,
    });
    await fireEvent.press(screen.getByLabelText('로고'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('numbers picks in order and opens the lead tile', async () => {
    const onPress = jest.fn();
    const lead = { label: '사진첩', onPress: jest.fn() };
    const two = [
      { key: 'p1', uri: 'https://x/1.jpg', ratio: 1 },
      { key: 'p2', uri: 'https://x/2.jpg', ratio: 1 },
    ];
    await render(
      <ArchiveGrid
        items={two}
        onPress={onPress}
        selecting
        ordered
        selected={['p2', 'p1']}
        lead={lead}
      />
    );
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('사진첩'));
    expect(lead.onPress).toHaveBeenCalled();
  });
});

describe('ArchiveFolders', () => {
  it('opens a folder and starts a new one', async () => {
    const onPress = jest.fn();
    const onCreate = jest.fn();
    await render(
      <ArchiveFolders
        folders={[
          {
            key: 'fall',
            name: '가을 메뉴',
            count: '12장',
            covers: ['https://x/1.jpg'],
          },
        ]}
        onPress={onPress}
        onCreate={onCreate}
      />
    );
    await fireEvent(screen.getByTestId('archive-folders'), 'layout', layout);
    await fireEvent.press(screen.getByText('가을 메뉴'));
    await fireEvent.press(screen.getByLabelText('새 앨범'));
    expect(onPress).toHaveBeenCalledWith('fall');
    expect(onCreate).toHaveBeenCalledTimes(1);
  });
});

describe('SelectionBar icon actions', () => {
  it('shows icon tools without the count line', async () => {
    const share = jest.fn();
    await render(
      <SelectionBar
        count={2}
        onClear={() => {}}
        actions={[
          { label: '공유', icon: ShareGlyph, onPress: share },
          {
            label: '삭제',
            icon: TrashGlyph,
            tone: 'danger',
            onPress: () => {},
          },
        ]}
      />
    );
    expect(screen.queryByText('2개 선택됨')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: '공유' }));
    expect(share).toHaveBeenCalledTimes(1);
  });
});
