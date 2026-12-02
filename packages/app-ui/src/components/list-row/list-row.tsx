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
import { IconButton } from '../icon-button/icon-button';
import { Photo } from '../photo/photo';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { TextActionButton, type TextAction } from '../../internal/text-action';
import { haptic } from '../../internal/haptics';
import { Figures, Won, type FiguresScope } from '../text/figures';
import { Text, type TextTone } from '../text/text';

export type ListRowTone = 'muted' | 'warning' | 'danger';

export type ListRowAction = TextAction;

export type ListRowIconAction = {
  icon: IconSlot;
  label: string;
  onPress: () => void;
};

export type ListRowKind = 'default' | 'danger' | 'info' | 'total';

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
  iconActions?: readonly ListRowIconAction[];
  tone?: ListRowKind;
  leadingCircle?: boolean;
  leadingTile?: boolean;
  leadingValue?: string;
};

export type ListRowLoadingProps = {
  loading: true;
  title?: string;
  description?: string | true;
  overline?: string | true;
  overlineTone?: ListRowTone;
  leading?: IconSlot;
  leadingCircle?: boolean;
  leadingTile?: boolean;
  leadingValue?: string | true;
  iconActions?: readonly ListRowIconAction[];
  tone?: ListRowKind;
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
  disabled?: boolean | null;
};

const IMAGE = 52;
const IMAGE_LG = 56;
const VALUE_TILE_H = 44;
const MARK = 22;
const CIRCLE = 40;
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
  tile: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  valueTile: {
    width: IMAGE,
    height: VALUE_TILE_H,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  total: {
    marginTop: t.space[1],
    paddingTop: t.space[3] + t.space[1] / 2,
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.muted,
  },
  description: { marginTop: t.space[1] / 2 },
  chevron: { marginLeft: -t.space[1], marginRight: -t.space[1] },
  markSpace: { width: MARK, height: MARK },
  chevronSpace: {
    width: t.iconSize.sm,
    height: t.iconSize.sm,
    marginLeft: -t.space[1],
    marginRight: -t.space[1],
  },
  fit: { maxWidth: '100%' },
}));

type ValueTone = NonNullable<ListRowProps['valueTone']>;

function valueVariantOf(kind: ListRowKind) {
  return kind === 'total' ? 'question' : 'body';
}

function titleToneOf(
  kind: ListRowKind,
  strong: boolean,
  titleSize: 'md' | 'lg'
): TextTone {
  return kind === 'danger'
    ? 'danger'
    : kind === 'info'
      ? 'secondary'
      : strong || titleSize === 'lg'
        ? 'title'
        : 'foreground';
}

function valueToneOf(
  tone: ValueTone,
  kind: ListRowKind,
  strong: boolean,
  arrow: boolean
): TextTone {
  return tone === 'danger'
    ? 'danger'
    : tone === 'muted'
      ? 'muted'
      : tone === 'ink' || kind === 'total'
        ? 'title'
        : strong
          ? 'point'
          : arrow && kind !== 'info'
            ? 'muted'
            : 'foreground';
}

function heightOf(lines: number) {
  return lines === 2 ? 'threeLine' : lines === 1 ? 'twoLine' : null;
}

function Leading({
  leading,
  circle,
  tile,
  value,
}: {
  leading?: IconSlot;
  circle: boolean;
  tile: boolean;
  value?: string | true;
}) {
  const t = useTheme();
  const s = useStyles();
  if (value === true) {
    return (
      <Skeleton
        shape="media"
        width={IMAGE}
        height={VALUE_TILE_H}
        radius={t.radius.lg}
      />
    );
  }
  if (value !== undefined) {
    return (
      <View style={s.valueTile}>
        <Text numberOfLines={1} variant="label" weight="medium" tone="title">
          {value}
        </Text>
      </View>
    );
  }
  if (leading === true) {
    return circle ? (
      <Skeleton shape="circle" width={CIRCLE} />
    ) : tile ? (
      <Skeleton shape="media" width={CIRCLE} radius={t.radius.lg} />
    ) : (
      <Skeleton shape="media" width={t.iconSize.md} radius={t.radius.sm} />
    );
  }
  if (!leading) return null;
  if (tile) {
    return (
      <View style={s.tile}>
        {renderIcon(leading, {
          color: t.colors.secondaryForeground,
          size: t.iconSize.md,
        })}
      </View>
    );
  }
  const icon = { color: t.icon.default, size: t.iconSize.md };
  return circle ? (
    <View style={s.circle}>{renderIcon(leading, icon)}</View>
  ) : (
    <>{renderIcon(leading, icon)}</>
  );
}

function IconActions({
  actions,
  disabled,
}: {
  actions: readonly ListRowIconAction[];
  disabled?: boolean;
}) {
  return (
    <>
      {actions.map((item) => (
        <IconButton
          key={item.label}
          icon={item.icon}
          accessibilityLabel={item.label}
          onPress={item.onPress}
          disabled={disabled}
        />
      ))}
    </>
  );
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
  leadingTile = false,
  leadingValue,
  iconActions,
  image,
  imageSize,
  trailing,
  value,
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
  useRowEdge(t.space[1]);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const lines = [overline, description].filter(Boolean).length;
  const height = heightOf(lines);
  const titleVariant = titleSize === 'lg' ? 'bodyLg' : 'body';
  const titleTone = titleToneOf(tone, strong, titleSize);
  const arrow =
    tone !== 'danger' && !iconActions?.length && (chevron ?? !!onPress);
  const rowStyle = [
    s.row,
    flush && s.flush,
    height && s[height],
    meta && s.top,
    tone === 'total' && s.total,
    highlighted && s.highlighted,
    style,
  ];
  const content = (
    <>
      {selection ? <View style={s.markSpace} /> : null}
      <Leading
        leading={leading}
        circle={leadingCircle}
        tile={leadingTile}
        value={leadingValue}
      />
      {image ? (
        <Skeleton
          shape="media"
          width={imageSize === 'lg' ? IMAGE_LG : IMAGE}
          radius={t.radius.lg}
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
            variant="eyebrow"
            span="mid"
            style={[s.fit, s.description]}
          />
        ) : description ? (
          <Text
            numberOfLines={2}
            variant="eyebrow"
            weight="regular"
            tone="muted"
            style={s.description}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {meta ? <SkeletonText variant="label" span="short" /> : null}
      {trailing || value || arrow || iconActions?.length ? (
        <View style={s.trailing}>
          {value ? (
            <SkeletonText variant={valueVariantOf(tone)} span="short" />
          ) : null}
          {trailing ? renderIcon(trailing, icon) : null}
          {iconActions?.length ? (
            <IconActions actions={iconActions} disabled />
          ) : null}
          {arrow && onPress ? (
            <View style={s.chevron}>
              <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
            </View>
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
  iconActions,
  tone = 'default',
  leadingCircle = false,
  leadingTile = false,
  leadingValue,
  pending = false,
  onPress,
  style,
  ...rest
}: ListRowProps) {
  const t = useTheme();
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  const pop = usePop(selected, FILL_FROM);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const danger = tone === 'danger';
  const contacts = !!iconActions?.length;
  const showChevron =
    !danger && !action && !contacts && !pending && (chevron ?? !!onPress);
  const lines = [overline, description].filter(Boolean).length;
  const height = heightOf(lines);
  const titleVariant = titleSize === 'lg' ? 'bodyLg' : 'body';
  const titlePx = t.typography[titleVariant].fontSize;
  const titleTone = titleToneOf(tone, strong, titleSize);
  const valueVariant = valueVariantOf(tone);
  const valueSize = t.typography[valueVariant];
  const valueInk = valueToneOf(valueTone, tone, strong, showChevron);

  const selectionProps = selection
    ? ({
        accessibilityRole: selection === 'check' ? 'checkbox' : 'radio',
        accessibilityState: { checked: selected },
      } as const)
    : undefined;

  const rowStyle = [
    s.row,
    flush && s.flush,
    height && s[height],
    meta && s.top,
    tone === 'total' && s.total,
    highlighted && s.highlighted,
    style,
  ];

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
      <Leading
        leading={leading}
        circle={leadingCircle}
        tile={leadingTile}
        value={leadingValue}
      />
      {image !== undefined ? (
        <Photo
          source={{ uri: image ?? '' }}
          radius={t.radius.lg}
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
            variant="eyebrow"
            weight="regular"
            tone="muted"
            style={s.description}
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
      {trailing || value || showChevron || action || pending || contacts ? (
        <View style={s.trailing}>
          {value ? (
            <Text
              variant={valueVariant}
              tone={valueInk}
              weight={
                strong || valueTone === 'ink' || tone === 'total'
                  ? 'medium'
                  : undefined
              }
            >
              <Won size={valueSize.fontSize} tracking={valueSize.letterSpacing}>
                {value}
              </Won>
            </Text>
          ) : null}
          {trailing && !pending ? renderIcon(trailing, icon) : null}
          {contacts && iconActions ? (
            <IconActions actions={iconActions} disabled={pending} />
          ) : null}
          {pending ? (
            <ActivityIndicator
              testID="list-row-pending"
              size="small"
              color={t.icon.default}
            />
          ) : null}
          {action ? <TextActionButton action={action} /> : null}
          {showChevron ? (
            <View style={s.chevron}>
              <ChevronGlyph color={t.icon.muted} size={t.iconSize.sm} />
            </View>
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
        style={rowStyle}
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
      style={rowStyle}
    >
      {content}
    </PressableBase>
  );
}
