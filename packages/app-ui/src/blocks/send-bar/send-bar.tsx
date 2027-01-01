import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { PlusGlyph, SendGlyph } from '../../internal/glyphs';
import { useSwitch } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type SendBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  inputLabel?: string;
  sendLabel?: string;
  disabled?: boolean;
  bottomInset?: number;
  onAttach?: () => void;
  attachLabel?: string;
  ai?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SEND_FROM = 0.82;
const MARK = 20;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: t.space[2],
    paddingLeft: t.layout.screenX,
    paddingRight: t.space[3],
    paddingTop: t.space[2] + t.space[1] / 2,
    backgroundColor: t.colors.background,
    borderTopWidth: 1,
    borderTopColor: t.colors.muted,
  },
  attach: {
    width: t.controlSize.sm,
    height: t.controlSize.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
  },
  mark: {
    marginLeft: t.space[3],
    marginBottom: (t.controlSize.sm - MARK) / 2,
  },
  input: {
    flex: 1,
    minHeight: t.controlSize.sm,
    maxHeight: t.controlSize.sm * 3,
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[2] + t.space[1] / 2,
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    color: t.colors.title,
  },
  inputAi: { paddingLeft: t.space[2] },
  rootAttach: { paddingLeft: t.space[2] },
  send: {
    width: t.controlSize.sm,
    height: t.controlSize.sm,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function SendBar({
  value,
  onChangeText,
  onSend,
  placeholder,
  inputLabel,
  sendLabel = '보내기',
  disabled,
  bottomInset = 0,
  onAttach,
  attachLabel = '첨부',
  ai = false,
  style,
}: SendBarProps) {
  const t = useTheme();
  const s = useStyles();
  const off = disabled || !value.trim();
  const live = useSwitch(!off, 'spring', 'spring');
  const rest = t.colors.disabledSurface;
  const fill = t.colors.primary;
  const ready = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      Math.min(1, Math.max(0, live.value)),
      [0, 1],
      [rest, fill]
    ),
    transform: [{ scale: SEND_FROM + (1 - SEND_FROM) * live.value }],
  }));
  return (
    <View
      style={[
        s.root,
        !!onAttach && s.rootAttach,
        { paddingBottom: t.space[3] + bottomInset },
        style,
      ]}
    >
      {onAttach ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={attachLabel}
          feedback="small"
          touchHeight={t.controlSize.sm}
          onPress={onAttach}
          style={s.attach}
        >
          <PlusGlyph color={t.icon.default} size={t.iconSize.md} />
        </PressableBase>
      ) : null}
      <View style={s.field}>
        {ai ? <AiMark size={MARK} style={s.mark} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          accessibilityLabel={inputLabel}
          placeholder={placeholder}
          placeholderTextColor={t.colors.secondaryForeground}
          multiline
          maxLength={1000}
          maxFontSizeMultiplier={t.maxFontScale}
          style={[s.input, ai && s.inputAi]}
        />
      </View>
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={sendLabel}
        disabled={off}
        disabledStyle={{}}
        feedback="small"
        touchHeight={t.controlSize.sm}
        onPress={onSend}
        style={s.send}
      >
        <Animated.View style={[s.send, ready]}>
          <SendGlyph
            color={
              off ? t.colors.disabledForeground : t.colors.primaryForeground
            }
            size={t.iconSize.sm}
          />
        </Animated.View>
      </PressableBase>
    </View>
  );
}
