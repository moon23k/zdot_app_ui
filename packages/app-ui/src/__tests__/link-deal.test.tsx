import { render, screen } from '@testing-library/react-native';
import { semantic } from '../theme/base';
import { HeaderMenu, NavHeader, ThemeProvider } from '../index';

describe('NavHeader overlay', () => {
  it('drops the background and tints icons for a photo backdrop', async () => {
    await render(
      <ThemeProvider>
        <NavHeader
          title=""
          leading="back"
          onLeadingPress={() => {}}
          overlay
          right={<HeaderMenu items={[]} />}
        />
      </ThemeProvider>
    );
    const tree = JSON.stringify(screen.toJSON());
    expect(tree).toContain('"backgroundColor":"transparent"');
    expect(tree).not.toContain(semantic.light.title);
    expect(tree).not.toContain(semantic.light.mutedForeground);
  });
});
