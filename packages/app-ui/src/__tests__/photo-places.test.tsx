import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text as RNText } from 'react-native';
import {
  ListRow,
  Photo,
  PhotoAction,
  PhotoBadge,
  PhotoCaption,
  PhotoCount,
  PhotoDuration,
  PhotoPlay,
  PhotoSource,
  PhotoThumb,
  PlayGlyph,
  ThemeProvider,
  defaultThemes,
} from '../index';

const t = defaultThemes.light;
const source = { uri: 'https://x/a.jpg' };
const hidden = { includeHiddenElements: true };

type Node = {
  type: string;
  props: Record<string, any>;
  children: (Node | string)[] | null;
};

const flat = (style: unknown) => StyleSheet.flatten(style as never) ?? {};
const tree = () => screen.toJSON() as unknown as Node;
const show = (node: ReactElement, colorScheme: 'light' | 'dark' = 'light') =>
  render(<ThemeProvider colorScheme={colorScheme}>{node}</ThemeProvider>);

const layout = (width: number, height = width) => ({
  nativeEvent: { layout: { x: 0, y: 0, width, height } },
});

describe('Photo places', () => {
  it('draws only the image frame when no place is passed', async () => {
    await show(<Photo source={source} />);
    const frame = tree();
    expect(frame.children).toHaveLength(1);
    expect(frame.props.onLayout).toBeUndefined();
    expect(flat(frame.props.style)).toEqual({
      width: '100%',
      overflow: 'hidden',
      aspectRatio: 1,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.skeleton,
    });
  });

  it('puts the row badge on the photo', async () => {
    await show(
      <ListRow title="머그" image="https://x/a.jpg" imageBadge="품절" />
    );
    expect(screen.getByText('품절')).toBeTruthy();
  });

  it('keeps two row badges apart on the photo', async () => {
    await show(
      <ListRow
        title="머그"
        image="https://x/a.jpg"
        imageBadge="일부 품절"
        imageBadgeEnd="예시"
      />
    );
    expect(screen.getByText('일부 품절')).toBeTruthy();
    expect(screen.getByText('예시')).toBeTruthy();
  });

  it('renders all six places', async () => {
    await show(
      <Photo
        source={source}
        topStart={<RNText>a</RNText>}
        topEnd={<RNText>b</RNText>}
        bottomStart={<RNText>c</RNText>}
        bottomEnd={<RNText>d</RNText>}
        center={<RNText>e</RNText>}
        bottomBar={<RNText>f</RNText>}
      />
    );
    for (const name of ['a', 'b', 'c', 'd', 'e', 'f'])
      expect(screen.getByText(name)).toBeTruthy();
    const bottom = tree().children!.at(-1) as Node;
    expect(flat(bottom.props.style)).toMatchObject({
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
    });
    expect(bottom.children).toHaveLength(2);
    expect((bottom.children![1] as Node).children).toEqual(['f']);
  });

  it('insets 8, and 4 on list thumbnails', async () => {
    await show(<Photo source={source} topEnd={<RNText>a</RNText>} />);
    const inset = () =>
      flat((tree().children!.at(-1) as Node).props.style).padding;
    expect(inset()).toBe(t.space[2]);
    await fireEvent(screen.root!, 'layout', layout(t.photoSize.lg));
    expect(inset()).toBe(t.space[1]);
    await fireEvent(screen.root!, 'layout', layout(148));
    expect(inset()).toBe(t.space[2]);
  });
});

describe('Photo pieces', () => {
  it.each(['light', 'dark'] as const)(
    'draws the badge white on veil in %s',
    async (scheme) => {
      await show(<PhotoBadge>품절</PhotoBadge>, scheme);
      expect(flat(tree().props.style)).toMatchObject({
        minHeight: 18,
        paddingHorizontal: 4,
        borderRadius: t.radius.sm,
        backgroundColor: t.colors.veil,
      });
      expect(flat(screen.getByText('품절').props.style)).toMatchObject({
        fontSize: 13,
        lineHeight: 16,
        fontWeight: t.weight.medium,
        color: '#ffffff',
      });
    }
  );

  it('writes counts and durations', async () => {
    await show(
      <>
        <PhotoCount current={1} total={5} />
        <PhotoCount more={4} />
        <PhotoDuration>0:12</PhotoDuration>
      </>
    );
    for (const text of ['1/5', '+4', '0:12'])
      expect(screen.getByText(text)).toBeTruthy();
  });

  it('draws the play mark', async () => {
    await show(<PhotoPlay />);
    expect(PlayGlyph).toBeTruthy();
    expect(flat(tree().props.style)).toMatchObject({
      width: t.controlSize.md,
      height: t.controlSize.md,
      backgroundColor: t.colors.veil,
    });
    expect(tree().children).toHaveLength(1);
  });

  it('shows the source name with and without an avatar image', async () => {
    await show(<PhotoSource name="살림공방" />);
    expect(flat(screen.getByText('살림공방').props.style)).toMatchObject({
      fontSize: 12,
      lineHeight: 16,
      color: '#ffffff',
    });
    expect(JSON.stringify(tree())).not.toContain('https://x/l.png');
    await show(<PhotoSource name="살림공방" uri="https://x/l.png" />);
    expect(JSON.stringify(tree())).toContain('https://x/l.png');
  });

  it('presses the action with a 48 target in a corner', async () => {
    const onPress = jest.fn();
    await show(
      <PhotoAction
        icon={PlayGlyph}
        accessibilityLabel="재생"
        onPress={onPress}
      />
    );
    const button = screen.getByRole('button', { name: '재생' });
    const { width, height } = flat(button.props.style) as {
      width: number;
      height: number;
    };
    expect([width, height]).toEqual([28, 28]);
    expect(tree().props.hitSlop + width + t.space[2]).toBeGreaterThanOrEqual(
      48
    );
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('limits the caption to two white lines and keeps the extra row', async () => {
    await show(
      <PhotoCaption text="린넨 셔츠">
        <RNText>4.8</RNText>
      </PhotoCaption>,
      'dark'
    );
    const text = screen.getByText('린넨 셔츠');
    expect(text.props.numberOfLines).toBe(2);
    expect(flat(text.props.style)).toMatchObject({
      fontSize: 14,
      lineHeight: 20,
      color: '#ffffff',
    });
    expect(screen.getByText('4.8')).toBeTruthy();
    expect(flat(tree().props.style)).toMatchObject({
      paddingTop: 24,
      paddingHorizontal: 8,
      paddingBottom: 8,
      experimental_backgroundImage: `linear-gradient(to bottom, transparent, ${t.colors.veil})`,
    });
  });

  it('frames the attached thumbnail', async () => {
    await show(<PhotoThumb source={source} accessibilityLabel="딸린 사진" />);
    expect(screen.getByLabelText('딸린 사진', hidden)).toBeTruthy();
    expect(flat(tree().props.style)).toMatchObject({
      width: 40,
      aspectRatio: 1,
      borderRadius: t.radius.sm,
      borderWidth: 1,
      borderColor: '#ffffff',
    });
  });
});
