import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useRowEdge } from '../../internal/flush-row';
import { ChevronGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { LeadSlot } from '../../internal/lead-slot';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { endOf, type ListRowEnd } from '../list-row/list-row';
import { Photo } from '../photo/photo';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type LedgerRowProps = {
  icon?: IconSlot;
  image?: string | null;
  imageKind?: 'photo' | 'page';
  title: string;
  caption?: string;
  amount: string;
  muted?: boolean;
  end?: ListRowEnd;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type LedgerRowLoadingProps = {
  loading: true;
  icon?: boolean;
  caption?: boolean;
  end?: ListRowEnd;
  style?: StyleProp<ViewStyle>;
};

const CIRCLE = 40;
const PAGE_W = 34;
const PAGE_H = 52;
const ROW_ONE = 56;
const ROW_TWO = 64;
const CAPTION_GAP = 1;
const PLUS = /^\+/;
const MINUS = /^[-−]/;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: ROW_ONE,
    paddingVertical: t.layout.rowY,
  },
  two: { minHeight: ROW_TWO },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  photo: { width: CIRCLE, height: CIRCLE },
  page: {
    width: PAGE_W,
    height: PAGE_H,
    marginHorizontal: (CIRCLE - PAGE_W) / 2,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    boxShadow: t.shadow.sm,
  },
  text: { flex: 1, minWidth: 0 },
  amount: { flexShrink: 0, textAlign: 'right' },
  caption: { marginTop: CAPTION_GAP },
  chevronSpace: { width: t.iconFixed.rowEnd, height: t.iconFixed.rowEnd },
  sheet: { transform: [{ rotate: '90deg' }] },
  fit: { maxWidth: '100%' },
}));

export function LedgerRow(props: LedgerRowProps | LedgerRowLoadingProps) {
  if ('loading' in props) return <LedgerRowLoading {...props} />;
  return <LedgerRowContent {...props} />;
}

function LedgerRowLoading({
  icon = false,
  caption = false,
  end,
  style,
}: LedgerRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  useRowEdge(t.space[1]);
  return (
    <View style={[s.row, caption && s.two, style]}>
      {icon ? <Skeleton shape="circle" width={CIRCLE} /> : null}
      <View style={s.text}>
        <SkeletonText span="long" style={s.fit} />
        {caption ? (
          <SkeletonText
            variant="eyebrow"
            span="mid"
            style={[s.fit, s.caption]}
          />
        ) : null}
      </View>
      <SkeletonText span="short" />
      {endOf(end, false) === 'none' ? null : <View style={s.chevronSpace} />}
    </View>
  );
}

function LedgerRowContent({
  icon,
  image,
  imageKind = 'photo',
  title,
  caption,
  amount,
  muted = false,
  end,
  onPress,
  style,
}: LedgerRowProps) {
  const t = useTheme();
  const s = useStyles();
  useRowEdge(t.space[1]);
  const plus = PLUS.test(amount.trim());
  const minus = !plus && (muted || MINUS.test(amount.trim()));
  const kind = endOf(end, !!onPress);
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}${caption ? `, ${caption}` : ''}, ${amount}`}
      feedback="row"
      onPress={onPress}
      style={[s.row, !!caption && s.two, style]}
    >
      {image || icon ? (
        <LeadSlot>
          {image ? (
            <Photo
              testID="ledger-row-image"
              source={{ uri: image }}
              aspectRatio={imageKind === 'page' ? PAGE_W / PAGE_H : 1}
              radius={imageKind === 'page' ? t.radius.sm : t.radius.lg}
              style={imageKind === 'page' ? s.page : s.photo}
            />
          ) : (
            <View style={s.circle}>
              {renderIcon(icon, {
                color: t.icon.default,
                size: t.iconSize.md,
              })}
            </View>
          )}
        </LeadSlot>
      ) : null}
      <View style={s.text}>
        <Text numberOfLines={2} tone="title">
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
            style={s.caption}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      <Text
        style={s.amount}
        tone={plus ? 'success' : 'title'}
        weight={minus ? 'regular' : 'medium'}
      >
        {amount}
      </Text>
      {kind === 'none' ? null : (
        <View
          testID={kind === 'sheet' ? 'row-end-sheet' : 'row-end-nav'}
          style={kind === 'sheet' && s.sheet}
        >
          <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
        </View>
      )}
    </PressableBase>
  );
}
