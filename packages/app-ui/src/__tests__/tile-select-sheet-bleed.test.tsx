import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View } from 'react-native';
import { ListRow, ProductTile, Sheet, defaultThemes } from '../index';

type Measured = (x: number, y: number, width: number, height: number) => void;

describe('ProductTile selection', () => {
  it('stays a plain button without selected', async () => {
    await render(
      <ProductTile name="무드등" price="45,000원" onPress={() => {}} />
    );
    expect(
      screen.getByRole('button', { name: '무드등 45,000원' })
    ).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('reads as a checkbox and reports long press and press', async () => {
    const onPress = jest.fn();
    const onLongPress = jest.fn();
    await render(
      <ProductTile
        name="무드등"
        price="45,000원"
        selected
        onPress={onPress}
        onLongPress={onLongPress}
      />
    );
    const tile = screen.getByRole('checkbox', { name: '무드등 45,000원' });
    expect(tile.props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent(tile, 'longPress');
    await fireEvent.press(tile);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('marks an unpicked tile as not checked', async () => {
    await render(
      <ProductTile
        name="러그"
        price="69,000원"
        selected={false}
        onPress={() => {}}
      />
    );
    const tile = screen.getByRole('checkbox', { name: '러그 69,000원' });
    expect(tile.props.accessibilityState).toMatchObject({ checked: false });
  });
});

describe('Sheet bleed', () => {
  it('wraps content edge to edge only when asked', async () => {
    const view = await render(
      <Sheet open onOpenChange={() => {}}>
        <Text>사진</Text>
      </Sheet>
    );
    expect(screen.queryByTestId('sheet-bleed')).toBeNull();
    await view.rerender(
      <Sheet open onOpenChange={() => {}} bleed>
        <Text>사진</Text>
      </Sheet>
    );
    expect(screen.getByTestId('sheet-bleed')).toBeTruthy();
    expect(screen.getByText('사진')).toBeTruthy();
  });
});

describe('ListRow mosaic, dimmed, anchored action', () => {
  it('draws up to four photos in one square', async () => {
    await render(
      <ListRow
        title="컵"
        images={['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg']}
        imageSize="lg"
      />
    );
    const mosaic = screen.getByTestId('list-row-mosaic');
    expect(mosaic.children).toHaveLength(4);
  });

  it('fills the square with two half photos', async () => {
    await render(<ListRow title="컵" images={['a.jpg', 'b.jpg']} />);
    const [half] = screen.getByTestId('list-row-mosaic').children;
    const { width, height, aspectRatio } = StyleSheet.flatten(
      (half as never as { props: { style: never } }).props.style
    ) as { width: number; height: number; aspectRatio: number };
    expect(height).toBe(defaultThemes.light.photoSize.md);
    expect(aspectRatio).toBeCloseTo(width / height);
  });

  it('falls back to one photo for a single image', async () => {
    await render(<ListRow title="컵" images={['a.jpg']} />);
    expect(screen.queryByTestId('list-row-mosaic')).toBeNull();
  });

  it('fades the photo and text when dimmed', async () => {
    await render(<ListRow title="캔들" images={['a.jpg', 'b.jpg']} dimmed />);
    const face = StyleSheet.flatten(
      screen.getByTestId('list-row-mosaic').props.style
    );
    expect(face.opacity).toBe(defaultThemes.light.opacity.disabled);
  });

  it('hands the button frame to onPressAt', async () => {
    const at = jest.fn();
    const spy = jest
      .spyOn(View.prototype, 'measureInWindow')
      .mockImplementation((...args: unknown[]) =>
        (args[0] as Measured)(10, 20, 44, 44)
      );
    await render(
      <ListRow
        title="컵"
        iconActions={[{ icon: null, label: '더보기', onPressAt: at }]}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '더보기' }));
    expect(at).toHaveBeenCalledWith({ x: 10, y: 20, width: 44, height: 44 });
    spy.mockRestore();
  });
});
