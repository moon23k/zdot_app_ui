import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../utils/styles';
import { CornerRoundGlyph, CornerSharpGlyph, DialRuler } from './dial-ruler';

const useStyles = makeStyles((t) => ({
  root: {
    width: 390,
    paddingVertical: t.space[6],
    backgroundColor: t.colors.surface,
  },
}));

function Demo() {
  const s = useStyles();
  const [value, setValue] = useState(28);
  return (
    <View style={s.root}>
      <DialRuler
        value={value}
        min={0}
        max={48}
        onValueChange={setValue}
        startGlyph={CornerSharpGlyph}
        endGlyph={CornerRoundGlyph}
        accessibilityLabel="모서리"
      />
    </View>
  );
}

const meta = {
  title: 'Adjust/DialRuler',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
