import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type NoticeRowProps = {
  text: string;
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
};

const DOT = 8;
const ROW_X = 18;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.minTouchSize,
    paddingVertical: t.space[4],
    paddingHorizontal: ROW_X,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  text: {
    ...t.typography.body,
    flex: 1,
    fontFamily: t.fontFamily,
    fontWeight: '500',
    color: t.colors.title,
  },
  action: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontWeight: '600',
    color: t.colors.primary,
  },
}));

export function NoticeRow({ text, action, style }: NoticeRowProps) {
  const t = useTheme();
  const s = useStyles();
  const body = (
    <>
      <View style={s.dot} />
      <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.text}>
        {text}
      </RNText>
      {action ? (
        <RNText maxFontSizeMultiplier={t.maxFontScale} style={s.action}>
          {action.label}
        </RNText>
      ) : null}
    </>
  );
  if (!action) {
    return (
      <View accessible accessibilityLabel={text} style={[s.root, style]}>
        {body}
      </View>
    );
  }
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={`${text}, ${action.label}`}
      feedback="surface"
      onPress={action.onPress}
      style={[s.root, style]}
    >
      {body}
    </PressableBase>
  );
}
