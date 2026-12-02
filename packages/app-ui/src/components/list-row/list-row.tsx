import { useContext } from 'react';
import {
  ActivityIndicator,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { ChevronGlyph } from '../../internal/glyphs';
import { FILL_FROM, usePop } from '../../internal/motion';
import { renderIcon, type IconSlot } from '../../internal/icon';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Photo } from '../photo/photo';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import {
  FlushRowContext,
  GroupRowContext,
  useRowEdge,
} from '../../internal/flush-row';
import { TextActionButton, type TextAction } from '../../internal/text-action';
import { haptic } from '../../internal/haptics';
import { Figures, Won, type FiguresScope } from '../text/figures';
import { Text, type TextTone } from '../text/text';

export type ListRowTone = 'muted' | 'warning' | 'danger';

export type ListRowAction = TextAction;

export type ListRowProps = Omit<
  PressableBaseProps,
  'children' | 'touchHeight'
> & {
  title: string;
  description?: string;
  overline?: string;
  overlineTone?: ListRowTone;
  leading?: IconSlot;
  image?: string | null;
  imageSize?: 'md' | 'lg';
  trailing?: IconSlot;
  chevron?: boolean;
  value?: string;
  valueTone?: 'default' | 'muted' | 'ink' | 'danger';
  loading?: boolean;
  pending?: boolean;
  meta?: string;
  highlighted?: boolean;
  strong?: boolean;
  titleSize?: 'md' | 'lg';
  titleLines?: number;
  titleFigures?: FiguresScope;
  selection?: 'check' | 'radio';
  selected?: boolean;
  action?: ListRowAction;
  tone?: 'default' | 'danger';
  leadingCircle?: boolean;
};

export type ListRowLoadingProps = {
  loading: true;
  title?: string;
  description?: string | true;
  overline?: string | true;
  overlineTone?: ListRowTone;
  leading?: IconSlot;
  leadingCircle?: boolean;
  image?: boolean;
  imageSize?: 'md' | 'lg';
  trailing?: IconSlot;
  value?: boolean;
  valueTone?: ListRowProps['valueTone'];
  meta?: boolean;
  chevron?: boolean;
  selection?: 'check' | 'radio';
  highlighted?: boolean;
  strong?: boolean;
  titleSize?: 'md' | 'lg';
  onPress?: PressableBaseProps['onPress'];
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

type ListRowLoadingView = Omit<
  ListRowLoadingProps,
  'loading' | 'image' | 'value' | 'meta'
> & {
  image: boolean;
  value: boolean;
  meta: boolean;
  tone?: ListRowProps['tone'];
  disabled?: boolean | null;
};

const IMAGE = 48;
const IMAGE_LG = 56;
const MARK = 22;
const CIRCLE = 40;
const GROUP_TWO = 64;
const GROUP_Y = 10;
const CAPTION_GAP = 1;
const RADIO_DOT = 10;
const RADIO_RING = (MARK - RADIO_DOT) / 2;

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.listRow.oneLine,
    paddingVertical: t.space[2],
    paddingHorizontal: t.layout.screenX,
    backgroundColor: 'transparent',
  },
  twoLine: { minHeight: t.listRow.twoLine },
  threeLine: { minHeight: t.listRow.threeLine },
  flush: { paddingHorizontal: 0 },
  highlighted: { backgroundColor: t.colors.recess },
  top: { alignItems: 'flex-start' },
  image: { width: IMAGE },
  imageLg: { width: IMAGE_LG },
  body: { flex: 1 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  mark: {
    width: MARK,
    height: MARK,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.input,
    backgroundColor: t.colors.surface,
  },
  check: { borderRadius: t.radius.sm },
  radio: { borderRadius: t.radius.full },
  checkOn: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  radioOn: { borderWidth: RADIO_RING, borderColor: t.colors.primary },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  groupRow: { paddingVertical: GROUP_Y },
  groupTwo: { minHeight: GROUP_TWO },
  groupDescription: { marginTop: CAPTION_GAP },
  markSpace: { width: MARK, height: MARK },
  chevronSpace: { width: t.iconSize.sm, height: t.iconSize.sm },
  fit: { maxWidth: '100%' },
}));

type ValueTone = NonNullable<ListRowProps['valueTone']>;

function valueVariantOf(tone: ValueTone, group: boolean) {
  return tone === 'muted' || tone === 'danger'
    ? 'label'
    : group || tone === 'ink'
      ? 'body'
      : 'bodyLg';
}

export function ListRow(props: ListRowProps | ListRowLoadingProps) {
  if (props.loading) {
    const { image, value, meta, ...rest } = props;
    return (
      <ListRowLoading
        {...rest}
        image={image !== undefined && image !== false}
        value={value === undefined ? rest.title !== undefined : value !== false}
        meta={meta !== undefined && meta !== false}
      />
    );
  }
  return <ListRowContent {...props} />;
}

function ListRowLoading({
  title,
  description,
  overline,
  overlineTone = 'muted',
  leading,
  leadingCircle = false,
  image,
  imageSize,
  trailing,
  value,
  valueTone = 'default',
  meta,
  chevron,
  selection,
  highlighted = false,
  strong = false,
  titleSize = 'md',
  tone = 'default',
  disabled,
  onPress,
  accessibilityLabel,
  testID,
  style,
}: ListRowLoadingView) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const group = useContext(GroupRowContext);
  useRowEdge(t.space[1]);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const lines = [overline, description].filter(Boolean).length;
  const height = group
    ? [s.groupRow, lines > 0 && s.groupTwo]
    : lines === 2
      ? s.threeLine
      : lines === 1
        ? s.twoLine
        : null;
  const titleVariant = group ? 'body' : 'bodyLg';
  const titleTone: TextTone =
    tone === 'danger'
      ? 'danger'
      : group || strong || titleSize === 'lg'
        ? 'title'
        : 'foreground';
  const descriptionVariant = group ? 'eyebrow' : 'label';
  const arrow = tone !== 'danger' && (chevron ?? !!onPress);
  const rowStyle = [
    s.row,
    flush && s.flush,
    height,
    meta && s.top,
    highlighted && s.highlighted,
    style,
  ];
  const content = (
    <>
      {selection ? <View style={s.markSpace} /> : null}
      {leading === true ? (
        leadingCircle ? (
          <Skeleton shape="circle" width={CIRCLE} />
        ) : (
          <Skeleton shape="media" width={t.iconSize.md} radius={t.radius.sm} />
        )
      ) : leading && leadingCircle ? (
        <View style={s.circle}>{renderIcon(leading, icon)}</View>
      ) : leading ? (
        renderIcon(leading, icon)
      ) : null}
      {image ? (
        <Skeleton
          shape="media"
          width={imageSize === 'lg' ? IMAGE_LG : IMAGE}
          radius={t.radius.md}
        />
      ) : null}
      <View style={s.body}>
        {overline === true ? (
          <SkeletonText variant="caption" span="mid" style={s.fit} />
        ) : overline ? (
          <Text
            numberOfLines={1}
            variant="caption"
            weight="medium"
            tone={overlineTone}
          >
            {overline}
          </Text>
        ) : null}
        {title ? (
          <Text
            numberOfLines={1}
            variant={titleVariant}
            tone={titleTone}
            weight={strong || titleSize === 'lg' ? 'medium' : undefined}
          >
            {title}
          </Text>
        ) : (
          <SkeletonText variant={titleVariant} span="long" style={s.fit} />
        )}
        {description === true ? (
          <SkeletonText
            variant={descriptionVariant}
            span="mid"
            style={[s.fit, group && s.groupDescription]}
          />
        ) : description ? (
          <Text
            numberOfLines={2}
            variant={descriptionVariant}
            weight="regular"
            tone="muted"
            style={group ? s.groupDescription : undefined}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {meta ? <SkeletonText variant="label" span="short" /> : null}
      {trailing || value || arrow ? (
        <View style={s.trailing}>
          {value ? (
            <SkeletonText
              variant={valueVariantOf(valueTone, group)}
              span="short"
            />
          ) : null}
          {trailing ? renderIcon(trailing, icon) : null}
          {arrow && onPress ? (
            <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
          ) : arrow ? (
            <View style={s.chevronSpace} />
          ) : null}
        </View>
      ) : null}
    </>
  );
  if (!onPress) {
    return (
      <View testID={testID} style={rowStyle}>
        {content}
      </View>
    );
  }
  return (
    <PressableBase
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled ?? undefined}
      onPress={onPress}
      feedback="row"
      style={rowStyle}
    >
      {content}
    </PressableBase>
  );
}

function ListRowContent({
  title,
  description,
  overline,
  overlineTone = 'muted',
  leading,
  image,
  imageSize,
  trailing,
  chevron,
  value,
  valueTone = 'default',
  meta,
  highlighted = false,
  strong = false,
  titleSize = 'md',
  titleLines = 1,
  titleFigures,
  selection,
  selected = false,
  action,
  tone = 'default',
  leadingCircle = false,
  pending = false,
  onPress,
  style,
  ...rest
}: ListRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  const group = useContext(GroupRowContext);
  useRowEdge(t.space[1]);
  const pop = usePop(selected, FILL_FROM);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const danger = tone === 'danger';
  const showChevron = !danger && !action && !pending && (chevron ?? !!onPress);
  const lines = [overline, description].filter(Boolean).length;
  const height = group
    ? [s.groupRow, lines > 0 && s.groupTwo]
    : lines === 2
      ? s.threeLine
      : lines === 1
        ? s.twoLine
        : null;
  const titleVariant = group ? 'body' : 'bodyLg';
  const titlePx = t.typography[titleVariant].fontSize;
  const titleTone: TextTone = danger
    ? 'danger'
    : group || strong || titleSize === 'lg'
      ? 'title'
      : 'foreground';
  const valueVariant = valueVariantOf(valueTone, group);
  const valueSize = t.typography[valueVariant];
  const valueInk: TextTone =
    valueTone === 'danger'
      ? 'danger'
      : strong && valueTone !== 'muted'
        ? 'point'
        : valueTone === 'muted'
          ? 'muted'
          : valueTone === 'ink'
            ? 'title'
            : group
              ? 'muted'
              : 'foreground';

  const selectionProps = selection
    ? ({
        accessibilityRole: selection === 'check' ? 'checkbox' : 'radio',
        accessibilityState: { checked: selected },
      } as const)
    : undefined;

  const content = (
    <>
      {selection ? (
        <Animated.View
          style={[
            s.mark,
            s[selection],
            selected && (selection === 'check' ? s.checkOn : s.radioOn),
            pop,
          ]}
        >
          {selection === 'check' ? (
            <DrawnCheck
              on={selected}
              color={t.colors.primaryForeground}
              size={t.iconSize.sm}
            />
          ) : null}
        </Animated.View>
      ) : null}
      {leading && leadingCircle ? (
        <View style={s.circle}>{renderIcon(leading, icon)}</View>
      ) : leading ? (
        renderIcon(leading, icon)
      ) : null}
      {image !== undefined ? (
        <Photo
          source={{ uri: image ?? '' }}
          radius={t.radius.md}
          seed={title}
          style={imageSize === 'lg' ? s.imageLg : s.image}
        />
      ) : null}
      <View style={s.body}>
        {overline ? (
          <Text
            numberOfLines={1}
            variant="caption"
            weight="medium"
            tone={overlineTone}
          >
            {overline}
          </Text>
        ) : null}
        <Text
          numberOfLines={titleLines}
          variant={titleVariant}
          tone={titleTone}
          weight={strong || titleSize === 'lg' ? 'medium' : undefined}
        >
          {titleFigures ? (
            <Figures
              size={titlePx}
              tracking={t.typography[titleVariant].letterSpacing}
              scope={titleFigures}
            >
              {title}
            </Figures>
          ) : (
            <Won
              size={titlePx}
              tracking={t.typography[titleVariant].letterSpacing}
            >
              {title}
            </Won>
          )}
        </Text>
        {description ? (
          <Text
            numberOfLines={2}
            variant={group ? 'eyebrow' : 'label'}
            weight="regular"
            tone="muted"
            style={group ? s.groupDescription : undefined}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {meta ? (
        <Text variant="label" tone="muted">
          {meta}
        </Text>
      ) : null}
      {trailing || value || showChevron || action || pending ? (
        <View style={s.trailing}>
          {value ? (
            <Text
              variant={valueVariant}
              tone={valueInk}
              weight={strong || valueTone === 'ink' ? 'medium' : undefined}
            >
              <Won size={valueSize.fontSize} tracking={valueSize.letterSpacing}>
                {value}
              </Won>
            </Text>
          ) : null}
          {trailing && !pending ? renderIcon(trailing, icon) : null}
          {pending ? (
            <ActivityIndicator
              testID="list-row-pending"
              size="small"
              color={t.icon.default}
            />
          ) : null}
          {action ? <TextActionButton action={action} /> : null}
          {showChevron ? (
            <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
          ) : null}
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    const { testID, accessibilityLabel, accessibilityHint, accessible } = rest;
    return (
      <View
        testID={testID}
        accessible={accessible ?? (accessibilityLabel ? true : undefined)}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={[
          s.row,
          flush && s.flush,
          height,
          meta && s.top,
          highlighted && s.highlighted,
          style,
        ]}
      >
        {content}
      </View>
    );
  }
  return (
    <PressableBase
      {...rest}
      {...selectionProps}
      disabled={pending || rest.disabled}
      onPress={
        selection
          ? (event) => {
              haptic('select');
              onPress(event);
            }
          : onPress
      }
      feedback="row"
      style={[
        s.row,
        flush && s.flush,
        height,
        meta && s.top,
        highlighted && s.highlighted,
        style,
      ]}
    >
      {content}
    </PressableBase>
  );
}
