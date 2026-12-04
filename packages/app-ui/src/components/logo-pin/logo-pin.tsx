import { View, type StyleProp, type ViewStyle } from 'react-native';
import { StoreGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Avatar } from '../avatar/avatar';
import { Text } from '../text/text';

export type LogoPinKind = 'store' | 'linked' | 'me';

export type LogoPinProps = {
  logo?: string | null;
  kind?: LogoPinKind;
  selected?: boolean;
  dot?: boolean;
  label?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const SIZE: Record<LogoPinKind, number> = { store: 38, linked: 44, me: 56 };
const RING = 3;
const SELECTED = 1.2;
const TAIL = 8;
const DOT = 11;
const HALO = 2;

export function logoPinSize(kind: LogoPinKind = 'store', selected = false) {
  return Math.round(SIZE[kind] * (selected ? SELECTED : 1));
}

const useStyles = makeStyles((t) => ({
  root: { alignItems: 'center' },
  head: { alignItems: 'center' },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
  linked: { backgroundColor: t.colors.primaryEdge },
  tail: {
    position: 'absolute',
    width: TAIL,
    height: TAIL,
    transform: [{ rotate: '45deg' }],
    backgroundColor: t.colors.surface,
  },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
    backgroundColor: t.colors.primaryEdge,
  },
  label: {
    marginTop: t.space[2],
    textAlign: 'center',
    textShadowColor: t.colors.surface,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: HALO,
  },
}));

export function LogoPin({
  logo,
  kind = 'store',
  selected = false,
  dot = false,
  label,
  onPress,
  accessibilityLabel,
  style,
}: LogoPinProps) {
  const s = useStyles();
  const px = logoPinSize(kind, selected);
  const linked = kind === 'linked';
  const strong = kind !== 'store' || selected;
  const body = (
    <>
      <View style={[s.head, { width: px, height: px + TAIL / 2 }]}>
        <View
          testID="logo-pin-tail"
          style={[
            s.tail,
            { top: px - TAIL / 2 - 1, left: (px - TAIL) / 2 },
            linked && s.linked,
          ]}
        />
        <View
          testID="logo-pin-ring"
          style={[s.ring, { width: px, height: px }, linked && s.linked]}
        >
          <Avatar size={px - RING * 2} uri={logo} fallback={StoreGlyph} />
        </View>
        {dot ? <View testID="logo-pin-dot" style={s.dot} /> : null}
      </View>
      {label ? (
        <Text
          variant="caption"
          tone={strong ? 'title' : 'secondary'}
          weight={strong ? 'strong' : 'medium'}
          numberOfLines={1}
          style={s.label}
        >
          {label}
        </Text>
      ) : null}
    </>
  );
  const name = accessibilityLabel ?? label;
  if (!onPress) {
    return (
      <View
        accessible={!!name}
        accessibilityLabel={name}
        accessibilityState={selected ? { selected } : undefined}
        style={[s.root, style]}
      >
        {body}
      </View>
    );
  }
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected }}
      feedback="small"
      touchHeight={px}
      onPress={onPress}
      style={[s.root, style]}
    >
      {body}
    </PressableBase>
  );
}
