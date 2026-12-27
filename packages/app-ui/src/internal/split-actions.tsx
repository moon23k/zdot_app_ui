import { useState, type ComponentType, type ReactNode } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type SplitGhostProps<A> = {
  action: A;
  second?: boolean;
  onWidth: (width: number) => void;
};

export type SplitActionsProps<A> = {
  primaryAction: A;
  secondaryAction?: A;
  render: (action: A, second: boolean) => ReactNode;
  ghost: ComponentType<SplitGhostProps<A>>;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  pair: { gap: t.layout.itemGap },
  beside: { flexDirection: 'row' },
  half: { flex: 1 },
}));

export function SplitActions<A>({
  primaryAction,
  secondaryAction,
  render,
  ghost: Ghost,
  style,
}: SplitActionsProps<A>) {
  const t = useTheme();
  const s = useStyles();
  const [box, setBox] = useState(0);
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(0);
  const half = (box - t.layout.itemGap) / 2;
  const beside =
    !!secondaryAction && (box === 0 || Math.max(first, second) <= half);
  const cell = beside ? s.half : undefined;
  const main = (
    <View key="primary" style={cell}>
      {render(primaryAction, false)}
    </View>
  );
  const quiet = secondaryAction ? (
    <View key="secondary" style={cell}>
      {render(secondaryAction, true)}
    </View>
  ) : null;
  return (
    <View
      onLayout={(event: LayoutChangeEvent) =>
        setBox(event.nativeEvent.layout.width)
      }
      style={[s.pair, beside && s.beside, style]}
    >
      {beside ? [quiet, main] : [main, quiet]}
      {secondaryAction ? (
        <>
          <Ghost action={primaryAction} onWidth={setFirst} />
          <Ghost action={secondaryAction} second onWidth={setSecond} />
        </>
      ) : null}
    </View>
  );
}
