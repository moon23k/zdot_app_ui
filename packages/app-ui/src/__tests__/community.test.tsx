import { render } from '@testing-library/react-native';
import { Avatar, StoreGlyph, ThemeProvider } from '../index';

describe('Avatar', () => {
  it('draws the given fallback glyph when there is no photo', async () => {
    const fallback = jest.fn(() => null);
    await render(
      <ThemeProvider>
        <Avatar size="md" fallback={fallback} />
      </ThemeProvider>
    );
    expect(fallback).toHaveBeenCalledWith(
      expect.objectContaining({ size: 24 })
    );
    fallback.mockClear();
    await render(<Avatar fallback={fallback} uri="https://x.test/a.png" />);
    expect(fallback).not.toHaveBeenCalled();
    await render(<Avatar fallback={StoreGlyph} />);
  });
});
