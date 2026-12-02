import { useContext, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph, CloseGlyph } from '../../internal/glyphs';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import type { IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import {
  isTextAction,
  TextActionButton,
  type TextAction,
} from '../../internal/text-action';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Face } from '../face/face';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type MemberRowProps = {
  name: string;
  caption?: string;
  face?: { name?: string; uri?: string | null } | null;
  icon?: IconSlot;
  me?: string;
  role?: string;
  onRolePress?: () => void;
  action?: ReactNode | TextAction;
  onDismiss?: () => void;
  dismissLabel?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type MemberRowLoadingProps = {
  loading: true;
  caption?: boolean;
  role?: boolean;
  style?: StyleProp<ViewStyle>;
};

const ROW_Y = 10;
const ROW_X = 18;
const ROW_ONE = 56;
const ROW_TWO = 64;
const CAPTION_GAP = 1;
const CHEVRON = 14;
const CLOSE = 18;
const CLOSE_BOX = 32;
const FACE = 44;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: ROW_ONE,
    paddingVertical: ROW_Y,
    paddingHorizontal: ROW_X,
  },
  two: { minHeight: ROW_TWO },
  flush: { paddingHorizontal: 0 },
  text: { flex: 1, minWidth: 0 },
  caption: { marginTop: CAPTION_GAP },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] / 2,
  },
  down: { transform: [{ rotate: '90deg' }] },
  close: {
    width: CLOSE_BOX,
    height: CLOSE_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function MemberRow(props: MemberRowProps | MemberRowLoadingProps) {
  if (props.loading) return <MemberRowLoading {...props} />;
  return <MemberRowView {...props} />;
}

function MemberRowLoading({
  caption = false,
  role = false,
  style,
}: MemberRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1] + t.space[1] / 2);
  return (
    <View style={[s.row, caption && s.two, flush && s.flush, style]}>
      <Skeleton shape="circle" width={FACE} />
      <View style={s.text}>
        <SkeletonText span="mid" />
        {caption ? (
          <SkeletonText variant="eyebrow" span="long" style={s.caption} />
        ) : null}
      </View>
      {role ? <SkeletonText span="short" /> : null}
    </View>
  );
}

function MemberRowView({
  name,
  caption,
  face,
  icon,
  me,
  role,
  onRolePress,
  action,
  onDismiss,
  dismissLabel = '초대 취소',
  style,
}: MemberRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1] + t.space[1] / 2);
  return (
    <View style={[s.row, !!caption && s.two, flush && s.flush, style]}>
      <Face uri={face?.uri} icon={icon} />
      <View style={s.text}>
        <Text numberOfLines={1} tone="title">
          {name}
          {me ? <Text variant="label" tone="muted">{` · ${me}`}</Text> : null}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            tone="muted"
            weight="regular"
            style={s.caption}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      {role && onRolePress ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${name} 역할, ${role}`}
          touchHeight={t.minTouchSize}
          feedback="small"
          onPress={onRolePress}
          style={s.picker}
        >
          <Text tone="muted">{role}</Text>
          <View style={s.down}>
            <ChevronGlyph size={CHEVRON} color={t.icon.default} />
          </View>
        </PressableBase>
      ) : null}
      {role && !onRolePress ? <Text tone="muted">{role}</Text> : null}
      {isTextAction(action) ? <TextActionButton action={action} /> : action}
      {onDismiss ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${name} ${dismissLabel}`}
          touchHeight={CLOSE_BOX}
          feedback="small"
          onPress={onDismiss}
          style={s.close}
        >
          <CloseGlyph size={CLOSE} color={t.icon.default} />
        </PressableBase>
      ) : null}
    </View>
  );
}
