import type { Decorator, Preview } from '@storybook/react-native-web-vite';
import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import {
  defaultThemes,
  makeStyles,
  ThemeProvider,
  useTheme,
} from '../packages/app-ui/src';
import {
  BleedContext,
  SurfaceScope,
} from '../packages/app-ui/src/internal/surface';

const useStyles = makeStyles((t) => ({
  canvas: {
    flex: 1,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  },
  plain: { backgroundColor: t.colors.surface },
}));

function Canvas({ plain, children }: { plain: boolean; children: ReactNode }) {
  const s = useStyles();
  const t = useTheme();
  if (!plain) return <View style={s.canvas}>{children}</View>;
  return (
    <SurfaceScope surface="plain">
      <View style={[s.canvas, s.plain]}>
        <BleedContext.Provider value={t.space[4]}>
          {children}
        </BleedContext.Provider>
      </View>
    </SurfaceScope>
  );
}

const withTheme: Decorator = (Story, { globals, parameters }) => (
  <ThemeProvider themes={defaultThemes} colorScheme={globals.scheme}>
    <Canvas plain={parameters.stage === 'plain'}>
      <Story />
    </Canvas>
  </ThemeProvider>
);

const preview: Preview = {
  globalTypes: {
    scheme: {
      description: 'Color scheme',
      toolbar: {
        title: 'Scheme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { scheme: 'light' },
  decorators: [withTheme],
  parameters: { layout: 'fullscreen' },
};

export default preview;
