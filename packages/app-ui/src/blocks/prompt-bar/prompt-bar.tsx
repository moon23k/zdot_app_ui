import {
  ActivityIndicator,
  TextInput,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { CreditCost } from '../../components/credit/credit';
import { Photo } from '../../components/photo/photo';
import { CloseGlyph, SendGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { imageSource } from '../image-tile-grid/image-tile-grid';

export type PromptBarAttachment = {
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
};

export type PromptBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  inputLabel?: string;
  attachment?: PromptBarAttachment | null;
  onRemoveAttachment?: () => void;
  removeLabel?: string;
  cost?: number | null;
  sendLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { paddingHorizontal: t.space[3], paddingTop: t.space[2] },
  card: {
    gap: t.space[2],
    padding: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.panel,
  },
  thumb: { width: t.controlSize.sm, height: t.controlSize.sm },
  remove: {
    position: 'absolute',
    top: -t.space[1] - t.space[1] / 2,
    right: -t.space[1] - t.space[1] / 2,
    width: t.space[5],
    height: t.space[5],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  input: {
    minHeight: t.controlSize.sm,
    paddingHorizontal: 0,
    paddingVertical: t.space[2],
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    color: t.colors.title,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: t.space[3],
  },
  send: {
    width: t.space[10],
    height: t.space[10],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ready: { backgroundColor: t.colors.primary },
  rest: { backgroundColor: t.colors.disabledSurface },
}));

export function PromptBar({
  value,
  onChangeText,
  onSend,
  placeholder,
  inputLabel,
  attachment,
  onRemoveAttachment,
  removeLabel = '첨부 삭제',
  cost,
  sendLabel = '보내기',
  disabled = false,
  loading = false,
  maxLength = 200,
  autoFocus,
  bottomInset = 0,
  style,
}: PromptBarProps) {
  const t = useTheme();
  const s = useStyles();
  const off = disabled || loading || !value.trim();
  const send = () => {
    if (!off) onSend();
  };
  return (
    <View style={[s.root, { paddingBottom: t.space[2] + bottomInset }, style]}>
      <View style={s.card}>
        {attachment ? (
          <View style={s.thumb}>
            <Photo
              source={imageSource(attachment)}
              radius={t.radius.md}
              seed={attachment.label}
              accessibilityLabel={attachment.label}
            />
            {onRemoveAttachment ? (
              <PressableBase
                accessibilityRole="button"
                accessibilityLabel={removeLabel}
                hitSlop={t.space[2]}
                onPress={onRemoveAttachment}
                style={s.remove}
              >
                <CloseGlyph
                  color={t.colors.mutedForeground}
                  size={t.space[3]}
                />
              </PressableBase>
            ) : null}
          </View>
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={t.colors.faint}
          selectionColor={t.colors.primary}
          cursorColor={t.colors.primary}
          accessibilityLabel={inputLabel ?? placeholder}
          maxLength={maxLength}
          autoFocus={autoFocus}
          editable={!disabled}
          returnKeyType="send"
          submitBehavior="blurAndSubmit"
          onSubmitEditing={send}
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.input}
        />
        <View style={s.foot}>
          {cost !== undefined && cost !== null ? (
            <CreditCost value={cost} tone={disabled ? 'disabled' : 'muted'} />
          ) : null}
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={sendLabel}
            accessibilityState={{ disabled: off, busy: loading }}
            disabled={off}
            disabledStyle={{}}
            feedback="small"
            onPress={send}
            style={[s.send, off && !loading ? s.rest : s.ready]}
          >
            {loading ? (
              <ActivityIndicator color={t.colors.primaryForeground} />
            ) : (
              <SendGlyph
                color={
                  off ? t.colors.disabledForeground : t.colors.primaryForeground
                }
                size={t.iconSize.md}
              />
            )}
          </PressableBase>
        </View>
      </View>
    </View>
  );
}
