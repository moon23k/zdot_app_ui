import { View, type StyleProp, type ViewStyle } from 'react-native';
import { LeadSlot } from '../../internal/lead-slot';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type NoticeReason = 'error' | 'money' | 'irreversible' | 'legal';

export type ReasonNotice = { reason: NoticeReason; text: string };

export type NoticeRowProps = ReasonNotice & {
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
};

const DOT = 8;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.minTouchSize,
    paddingVertical: t.space[4],
    paddingHorizontal: t.layout.screenX,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  text: { flex: 1 },
}));

export function NoticeRow({ text, action, style }: NoticeRowProps) {
  const s = useStyles();
  const body = (
    <>
      <LeadSlot>
        <View style={s.dot} />
      </LeadSlot>
      <Text tone="title" style={s.text}>
        {text}
      </Text>
      {action ? (
        <Text tone="primary" weight="medium">
          {action.label}
        </Text>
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
