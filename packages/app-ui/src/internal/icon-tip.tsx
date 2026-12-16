import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Text } from '../components/text/text';
import { makeStyles } from '../utils/styles';

const SHOW_MS = 1500;

export function useIconTip() {
  const [tip, setTip] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );
  const show = (key: string) => {
    if (timer.current) clearTimeout(timer.current);
    setTip(key);
    timer.current = setTimeout(() => setTip(null), SHOW_MS);
  };
  return { tip, show };
}

const useStyles = makeStyles((t) => ({
  wrap: {
    position: 'absolute',
    bottom: '100%',
    left: -t.space[8],
    right: -t.space[8],
    alignItems: 'center',
    paddingBottom: t.space[2],
  },
  bubble: {
    backgroundColor: t.colors.foreground,
    borderRadius: t.radius.md,
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[1],
  },
}));

export function IconTip({ label }: { label: string }) {
  const s = useStyles();
  return (
    <View pointerEvents="none" style={s.wrap}>
      <View style={s.bubble}>
        <Text variant="caption" tone="inverse" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}
