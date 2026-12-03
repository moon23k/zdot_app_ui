import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/button/button';
import { sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { DoneSheet } from './done-sheet';

const useStyles = makeStyles((t) => ({
  root: {
    width: 390,
    height: 640,
    padding: t.space[6],
    backgroundColor: t.colors.background,
  },
}));

function Demo() {
  const s = useStyles();
  const [open, setOpen] = useState(true);
  return (
    <View style={s.root}>
      <Button onPress={() => setOpen(true)}>게시</Button>
      <DoneSheet
        open={open}
        title="게시했어요"
        link={{
          url: 'heukson.zasadot.com',
          thumbnail: sample(1060, 200).uri,
          onCopy: () => {},
          onOpen: () => {},
        }}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/DoneSheet',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
