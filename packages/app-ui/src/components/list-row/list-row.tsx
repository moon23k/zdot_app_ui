import {
  useContext,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  ActivityIndicator,
  type ImageSourcePropType,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { ChevronGlyph, LockGlyph } from '../../internal/glyphs';
import { FILL_FROM, usePop } from '../../internal/motion';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { LeadSlot } from '../../internal/lead-slot';
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import type { SectionAnchor } from '../dropdown-menu/dropdown-menu';
import { RowAction } from '../button/row-action';
import { IconButton } from '../icon-button/icon-button';
import { Photo } from '../photo/photo';
import { PhotoBadge } from '../photo/photo-pieces';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { FlushRowContext, useRowEdge } from '../../internal/flush-row';
import { useEdge } from '../../internal/edge';
import { useLeadInset } from '../../internal/surface';
import { lead, type Edge } from '../../theme/rhythm';
import type { ThemeTokens } from '../../types';
import { TextActionButton, type TextAction } from '../../internal/text-action';
import { isNumericValue, VALUE_MAX, valueFit } from '../../internal/value-fit';
import { haptic } from '../../internal/haptics';
import { Figures, Won, type FiguresScope } from '../text/figures';
import { tabularNums } from '../text/metrics';
import { Text, type TextTone } from '../text/text';

export type ListRowTone = 'muted' | 'warning' | 'danger';

export type ListRowAction = TextAction;

export type ListRowIconAction = {
  icon: IconSlot;
  label: string;
  onPress?: () => void;
  onPressAt?: (anchor: SectionAnchor) => void;
  plain?: boolean;
};

export type ListRowKind = 'default' | 'danger' | 'info' | 'total';

export type ListRowEnd = 'nav' | 'sheet' | 'none';

export type ListRowButton = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  testID?: string;
};

export type ListRowProps = Omit<
  PressableBaseProps,
  'children' | 'touchHeight'
> & {
  title: string;
  titleSuffix?: string;
  description?: string;
  descriptionSize?: 'sm' | 'md';
  descriptionAlert?: string;
  summary?: string;
  rowAction?: ListRowButton;
  rowActions?: readonly ListRowButton[];
  overline?: string;
  overlineTone?: ListRowTone;
  overlineIcon?: IconSlot;
  leading?: IconSlot;
  image?: string | null;
  imageSource?: ImageSourcePropType;
  imageBadge?: string;
  imageBadgeEnd?: string;
  images?: readonly string[];
  imageSize?: 'md' | 'lg';
  dimmed?: boolean;
  match?: string;
  trailing?: IconSlot;
  end?: ListRowEnd;
  value?: string;
  valueTone?: 'default' | 'muted' | 'ink' | 'warning' | 'danger';
  loading?: boolean;
  pending?: boolean;
  valueSize?: 'sm' | 'md';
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
  locked?: boolean;
  field?: ReactNode;
  footer?: ReactNode;
  footerAlign?: 'row' | 'body';
};

export type ListRowLoadingProps = {
  loading: true;
  title?: string;
  description?: string | true;
  descriptionSize?: 'sm' | 'md';
  summary?: string | boolean;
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
  end?: ListRowEnd;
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
  'loading' | 'image' | 'value'
> & {
  image: boolean;
  value: boolean;
  disabled?: boolean | null;
};

const LOCKED = '항상';
const MOSAIC_GAP = 2;
const MOSAIC_MAX = 4;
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
    paddingVertical: t.layout.rowY,
    paddingHorizontal: t.layout.screenX,
    backgroundColor: 'transparent',
  },
  divided: {
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.muted,
  },
  twoLine: { minHeight: t.listRow.twoLine },
  threeLine: { minHeight: t.listRow.threeLine },
  flush: { paddingHorizontal: 0 },
  highlighted: { backgroundColor: t.colors.recess },
  top: { alignItems: 'flex-start' },
  image: { width: t.photoSize.md },
  imageLg: { width: t.photoSize.lg },
  mosaic: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: MOSAIC_GAP,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  mosaicMd: { width: t.photoSize.md, height: t.photoSize.md },
  mosaicLg: { width: t.photoSize.lg, height: t.photoSize.lg },
  halfMd: {
    width: (t.photoSize.md - MOSAIC_GAP) / 2,
    height: t.photoSize.md,
    aspectRatio: (t.photoSize.md - MOSAIC_GAP) / 2 / t.photoSize.md,
  },
  halfLg: {
    width: (t.photoSize.lg - MOSAIC_GAP) / 2,
    height: t.photoSize.lg,
    aspectRatio: (t.photoSize.lg - MOSAIC_GAP) / 2 / t.photoSize.lg,
  },
  quarterMd: {
    width: (t.photoSize.md - MOSAIC_GAP) / 2,
    height: (t.photoSize.md - MOSAIC_GAP) / 2,
  },
  quarterLg: {
    width: (t.photoSize.lg - MOSAIC_GAP) / 2,
    height: (t.photoSize.lg - MOSAIC_GAP) / 2,
  },
  dimmed: { opacity: t.opacity.disabled },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  body: { flex: 1 },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    flexShrink: 1,
    maxWidth: VALUE_MAX,
  },
  steady: { flexShrink: 0, maxWidth: '100%' },
  locked: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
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
    width: t.photoSize.md,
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
  overline: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  titleLine: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[1] },
  titleText: { flexShrink: 1 },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[2] },
  bottomText: { flex: 1 },
  corner: { flex: 1, height: t.photoSize.lg },
  cornerTop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[3],
  },
  cornerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: t.space[2],
  },
  mid: { alignSelf: 'center' },
  chevron: { marginLeft: -t.space[1], marginRight: -t.space[1] },
  sheet: { transform: [{ rotate: '90deg' }] },
  markSpace: { width: MARK, height: MARK },
  chevronSpace: {
    width: t.iconFixed.rowEnd,
    height: t.iconFixed.rowEnd,
    marginLeft: -t.space[1],
    marginRight: -t.space[1],
  },
  fit: { maxWidth: '100%' },
  stacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: t.space[2],
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  press: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: t.space[3],
    minHeight: t.minTouchSize,
  },
  field: { width: t.controlSize.lg * 2 },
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
  strong: boolean
): TextTone {
  return tone === 'danger'
    ? 'danger'
    : tone === 'warning'
      ? 'warning'
      : tone === 'muted'
        ? 'muted'
        : tone === 'ink' || kind === 'total'
          ? 'title'
          : strong
            ? 'point'
            : kind === 'default'
              ? 'muted'
              : 'foreground';
}

function padOf(
  t: ThemeTokens,
  box: boolean,
  first: Edge,
  last: Edge
): { paddingTop: number; paddingBottom: number; inset: number } {
  if (box)
    return {
      paddingTop: t.layout.visible.part,
      paddingBottom: t.layout.visible.part,
      inset: t.layout.visible.part,
    };
  const half = t.layout.visible.row / 2;
  return {
    paddingTop: half - lead(t, first),
    paddingBottom: half - lead(t, last),
    inset: half,
  };
}

function heightOf(lines: number) {
  return lines === 2 ? 'threeLine' : lines === 1 ? 'twoLine' : null;
}

export function endOf(
  end: ListRowEnd | undefined,
  pressable: boolean
): ListRowEnd {
  return end ?? (pressable ? 'nav' : 'none');
}

function EndGlyph({ end }: { end: ListRowEnd }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      testID={end === 'sheet' ? 'list-row-end-sheet' : 'list-row-end-nav'}
      style={[s.chevron, end === 'sheet' && s.sheet]}
    >
      <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
    </View>
  );
}

function LeadGroup({
  on,
  top,
  children,
}: {
  on: boolean;
  top: boolean;
  children: ReactNode;
}) {
  const s = useStyles();
  if (!on) return <>{children}</>;
  return <View style={[s.main, top && s.top]}>{children}</View>;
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
        width={t.photoSize.md}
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

function AnchoredIconAction({
  item,
  disabled,
}: {
  item: ListRowIconAction;
  disabled?: boolean;
}) {
  const box = useRef<ComponentRef<typeof View>>(null);
  return (
    <View ref={box} collapsable={false}>
      <IconButton
        icon={item.icon}
        accessibilityLabel={item.label}
        onPress={() =>
          box.current?.measureInWindow((x, y, width, height) =>
            item.onPressAt?.({ x, y, width, height })
          )
        }
        disabled={disabled}
      />
    </View>
  );
}

function PlainIconAction({
  item,
  disabled,
}: {
  item: ListRowIconAction;
  disabled?: boolean;
}) {
  const t = useTheme();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={item.label}
      hitSlop={(t.minTouchSize - t.iconSize.sm) / 2}
      feedback="small"
      onPress={item.onPress}
      disabled={disabled}
    >
      {renderIcon(item.icon, { color: t.icon.muted, size: t.iconSize.sm })}
    </PressableBase>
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
      {actions.map((item) =>
        item.onPressAt ? (
          <AnchoredIconAction
            key={item.label}
            item={item}
            disabled={disabled}
          />
        ) : item.plain ? (
          <PlainIconAction key={item.label} item={item} disabled={disabled} />
        ) : (
          <IconButton
            key={item.label}
            icon={item.icon}
            accessibilityLabel={item.label}
            onPress={item.onPress}
            disabled={disabled}
          />
        )
      )}
    </>
  );
}

function Mosaic({
  images,
  size,
  seed,
  dimmed,
}: {
  images: readonly string[];
  size: 'md' | 'lg';
  seed: string;
  dimmed: boolean;
}) {
  const s = useStyles();
  const shown = images.slice(0, MOSAIC_MAX);
  const lg = size === 'lg';
  const pair = shown.length === 2;
  const cell = pair
    ? lg
      ? s.halfLg
      : s.halfMd
    : lg
      ? s.quarterLg
      : s.quarterMd;
  return (
    <View
      testID="list-row-mosaic"
      style={[s.mosaic, lg ? s.mosaicLg : s.mosaicMd, dimmed && s.dimmed]}
    >
      {shown.map((uri, i) => (
        <Photo
          key={`${i}-${uri}`}
          source={{ uri }}
          radius={0}
          seed={`${seed}-${i}`}
          style={cell}
        />
      ))}
    </View>
  );
}

export function ListRow(props: ListRowProps | ListRowLoadingProps) {
  if (props.loading) {
    const { image, value, ...rest } = props;
    return (
      <ListRowLoading
        {...rest}
        image={image !== undefined && image !== false}
        value={value === undefined ? rest.title !== undefined : value !== false}
      />
    );
  }
  return <ListRowContent {...props} />;
}

function ListRowLoading({
  title,
  description,
  descriptionSize = 'md',
  summary,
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
  end,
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
  const lines = [overline, description, summary].filter(Boolean).length;
  const height = heightOf(lines);
  const large = imageSize === 'lg';
  const titleVariant = titleSize === 'lg' ? 'bodyLg' : 'body';
  const titleTone = titleToneOf(tone, strong, titleSize);
  const descriptionVariant = descriptionSize === 'md' ? 'label' : 'eyebrow';
  const pad = padOf(
    t,
    !!image ||
      !!iconActions?.length ||
      leadingValue !== undefined ||
      (!!leading && (leadingCircle || leadingTile)),
    overline ? 'eyebrow' : titleVariant,
    summary ? 'body' : description ? descriptionVariant : titleVariant
  );
  const edge = useEdge(pad.inset, pad.inset, 'row');
  useLeadInset(pad.inset, true);
  const rowEnd = endOf(end, !!onPress);
  const arrow = tone !== 'danger' && !iconActions?.length && rowEnd !== 'none';
  const rowStyle = [
    s.row,
    { paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom },
    !!image && edge.stacked && !edge.first && s.divided,
    flush && s.flush,
    height && s[height],
    image && large && s.top,
    tone === 'total' && s.total,
    highlighted && s.highlighted,
    style,
  ];
  const firstLine = overline ? 'eyebrow' : titleVariant;
  const bulky =
    image ||
    leadingValue !== undefined ||
    (!!leading && (leadingCircle || leadingTile));
  const content = (
    <>
      <LeadGroup on={bulky || !!leading || !!selection} top={image && large}>
        {selection ? (
          bulky ? (
            <View style={[s.markSpace, s.mid]} />
          ) : (
            <LeadSlot variant={firstLine}>
              <View style={s.markSpace} />
            </LeadSlot>
          )
        ) : null}
        {leading || leadingValue !== undefined ? (
          <LeadSlot variant={firstLine}>
            <Leading
              leading={leading}
              circle={leadingCircle}
              tile={leadingTile}
              value={leadingValue}
            />
          </LeadSlot>
        ) : null}
        {image ? (
          <LeadSlot variant={firstLine}>
            <Skeleton
              shape="media"
              width={large ? t.photoSize.lg : t.photoSize.md}
              radius={t.radius.lg}
            />
          </LeadSlot>
        ) : null}
        <View style={s.body}>
          {overline === true ? (
            <SkeletonText variant="eyebrow" span="mid" style={s.fit} />
          ) : overline ? (
            <Text
              numberOfLines={1}
              variant="eyebrow"
              weight="medium"
              tone={overlineTone}
            >
              {overline}
            </Text>
          ) : null}
          {title ? (
            <Text
              numberOfLines={2}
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
              style={s.fit}
            />
          ) : description ? (
            <Text
              numberOfLines={2}
              variant={descriptionVariant}
              weight="regular"
              tone="muted"
            >
              {description}
            </Text>
          ) : null}
          {summary ? (
            <SkeletonText variant="body" span="short" style={s.fit} />
          ) : null}
        </View>
      </LeadGroup>
      {trailing || value || arrow || iconActions?.length ? (
        <View style={[s.trailing, image && large && s.mid]}>
          {value ? (
            <SkeletonText variant={valueVariantOf(tone)} span="short" />
          ) : null}
          {trailing ? renderIcon(trailing, icon) : null}
          {iconActions?.length ? (
            <IconActions actions={iconActions} disabled />
          ) : null}
          {arrow && onPress ? (
            <EndGlyph end={rowEnd} />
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

function Matched({ title, match }: { title: string; match: string }) {
  const at = title.indexOf(match);
  return (
    <>
      {title.slice(0, at)}
      <Text tone="primary">{match}</Text>
      {title.slice(at + match.length)}
    </>
  );
}

function ListRowContent({
  title,
  titleSuffix,
  description,
  descriptionSize = 'md',
  descriptionAlert,
  summary,
  rowAction,
  rowActions,
  overline,
  overlineTone = 'muted',
  overlineIcon,
  leading,
  image,
  imageSource,
  imageBadge,
  imageBadgeEnd,
  images,
  imageSize,
  dimmed = false,
  match,
  trailing,
  end,
  value,
  valueTone = 'default',
  valueSize = 'md',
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
  locked,
  field,
  footer,
  footerAlign = 'row',
  pending = false,
  onPress,
  style,
  ...rest
}: ListRowProps) {
  const t = useTheme();
  const s = useStyles();
  const [bodyX, setBodyX] = useState(0);
  const flush = useContext(FlushRowContext);
  useRowEdge(t.space[1]);
  const pop = usePop(selected, FILL_FROM);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const danger = tone === 'danger';
  const contacts = !!iconActions?.length;
  const rowEnd = endOf(end, !!onPress);
  const showChevron =
    !danger && !action && !contacts && !pending && !locked && rowEnd !== 'none';
  const lines = [overline, description, summary].filter(Boolean).length;
  const height = heightOf(lines);
  const photo = !!imageSource || image !== undefined || !!images;
  const large = photo && imageSize === 'lg';
  const buttons = rowActions ?? (rowAction ? [rowAction] : []);
  const corner = large && !footer && !!rowActions?.length;
  const descriptionVariant = descriptionSize === 'md' ? 'label' : 'eyebrow';
  const titleVariant = titleSize === 'lg' ? 'bodyLg' : 'body';
  const titlePx = t.typography[titleVariant].fontSize;
  const titleTone = titleToneOf(tone, strong, titleSize);
  const valueVariant = valueSize === 'sm' ? 'label' : valueVariantOf(tone);
  const valueType = t.typography[valueVariant];
  const valueInk = valueToneOf(valueTone, tone, strong);
  const tall =
    contacts ||
    !!buttons.length ||
    !!field ||
    leadingValue !== undefined ||
    (!!leading && (leadingCircle || leadingTile));
  const pad = padOf(
    t,
    photo || tall,
    overline ? 'eyebrow' : titleVariant,
    summary
      ? 'body'
      : description || descriptionAlert
        ? descriptionVariant
        : titleVariant
  );
  const edge = useEdge(pad.inset, pad.inset, 'row');
  useLeadInset(pad.inset, true);

  const selectionProps = selection
    ? ({
        accessibilityRole: selection === 'check' ? 'checkbox' : 'radio',
        accessibilityState: { checked: selected },
      } as const)
    : undefined;

  const rowStyle = [
    s.row,
    { paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom },
    photo && edge.stacked && !edge.first && s.divided,
    flush && s.flush,
    height && s[height],
    large && s.top,
    tone === 'total' && s.total,
    highlighted && s.highlighted,
    footer || field ? s.stacked : null,
    style,
  ];

  const titleText = (
    <Text
      numberOfLines={titleLines}
      variant={titleVariant}
      tone={titleTone}
      weight={strong || titleSize === 'lg' ? 'medium' : undefined}
      style={titleSuffix ? s.titleText : undefined}
    >
      {match && title.includes(match) ? (
        <Matched title={title} match={match} />
      ) : titleFigures ? (
        <Figures
          size={titlePx}
          tracking={t.typography[titleVariant].letterSpacing}
          scope={titleFigures}
        >
          {title}
        </Figures>
      ) : (
        <Won size={titlePx} tracking={t.typography[titleVariant].letterSpacing}>
          {title}
        </Won>
      )}
    </Text>
  );

  const lower = (
    <>
      {description || descriptionAlert ? (
        <Text
          numberOfLines={2}
          variant={descriptionVariant}
          weight="regular"
          tone="muted"
        >
          {description}
          {description && descriptionAlert ? ' · ' : null}
          {descriptionAlert ? (
            <Text
              testID="list-row-alert"
              variant={descriptionVariant}
              tone="danger"
            >
              {descriptionAlert}
            </Text>
          ) : null}
        </Text>
      ) : null}
      {summary ? (
        <Text testID="list-row-summary" numberOfLines={1} variant="body">
          <Won
            size={t.typography.body.fontSize}
            tracking={t.typography.body.letterSpacing}
          >
            {summary}
          </Won>
        </Text>
      ) : null}
    </>
  );

  const firstLine = overline ? 'eyebrow' : titleVariant;
  const bulky =
    photo ||
    leadingValue !== undefined ||
    (!!leading && (leadingCircle || leadingTile));
  const mark = selection ? (
    <Animated.View
      style={[
        s.mark,
        s[selection],
        selected && (selection === 'check' ? s.checkOn : s.radioOn),
        bulky && s.mid,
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
  ) : null;
  const actions = buttons.map((item) => (
    <RowAction key={item.label} {...item} />
  ));
  const body = (
    <View
      style={[s.body, dimmed && s.dimmed]}
      onLayout={
        footer && footerAlign === 'body'
          ? (event) => setBodyX(event.nativeEvent.layout.x)
          : undefined
      }
    >
      {overline && overlineIcon ? (
        <View style={s.overline}>
          {renderIcon(overlineIcon, {
            color:
              overlineTone === 'muted'
                ? t.icon.default
                : overlineTone === 'danger'
                  ? t.icon.danger
                  : t.colors.warningText,
            size: t.iconSize.sm,
          })}
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="medium"
            tone={overlineTone}
          >
            {overline}
          </Text>
        </View>
      ) : overline ? (
        <Text
          numberOfLines={1}
          variant="eyebrow"
          weight="medium"
          tone={overlineTone}
        >
          {overline}
        </Text>
      ) : null}
      {titleSuffix ? (
        <View style={s.titleLine}>
          {titleText}
          <Text
            testID="list-row-title-suffix"
            numberOfLines={1}
            variant={titleVariant}
            tone={titleTone}
          >
            {titleSuffix}
          </Text>
        </View>
      ) : (
        titleText
      )}
      {buttons.length && !corner ? (
        <View style={s.bottom}>
          <View style={s.bottomText}>{lower}</View>
          {actions}
        </View>
      ) : (
        lower
      )}
    </View>
  );
  const tail =
    trailing ||
    value ||
    showChevron ||
    action ||
    pending ||
    contacts ||
    locked ? (
      <View
        testID="list-row-trailing"
        style={[
          s.trailing,
          !!value && isNumericValue(value) && s.steady,
          large && !corner && s.mid,
        ]}
      >
        {locked ? (
          <View
            testID="list-row-locked"
            accessible
            accessibilityLabel={LOCKED}
            style={s.locked}
          >
            <LockGlyph color={t.icon.muted} size={t.iconSize.md} />
          </View>
        ) : null}
        {value ? (
          <Text
            variant={valueVariant}
            tone={valueInk}
            style={[valueFit(value), tabularNums]}
            weight={
              strong || valueTone === 'ink' || tone === 'total'
                ? 'medium'
                : undefined
            }
          >
            <Won size={valueType.fontSize} tracking={valueType.letterSpacing}>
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
        {showChevron ? <EndGlyph end={rowEnd} /> : null}
      </View>
    ) : null;
  const line = (
    <>
      <LeadGroup on={bulky || !!leading || !!selection} top={large && !footer}>
        {mark && !bulky ? (
          <LeadSlot variant={firstLine}>{mark}</LeadSlot>
        ) : (
          mark
        )}
        {leading || leadingValue !== undefined ? (
          <LeadSlot variant={firstLine}>
            <Leading
              leading={leading}
              circle={leadingCircle}
              tile={leadingTile}
              value={leadingValue}
            />
          </LeadSlot>
        ) : null}
        {photo ? (
          <LeadSlot variant={firstLine}>
            {images && images.length > 1 ? (
              <Mosaic
                images={images}
                size={imageSize ?? 'md'}
                seed={title}
                dimmed={dimmed}
              />
            ) : (
              <Photo
                source={imageSource ?? { uri: image ?? images?.[0] ?? '' }}
                radius={t.radius.lg}
                seed={title}
                topStart={
                  imageBadge ? <PhotoBadge>{imageBadge}</PhotoBadge> : undefined
                }
                bottomEnd={
                  imageBadgeEnd ? (
                    <PhotoBadge>{imageBadgeEnd}</PhotoBadge>
                  ) : undefined
                }
                style={[
                  imageSize === 'lg' ? s.imageLg : s.image,
                  dimmed && s.dimmed,
                ]}
              />
            )}
          </LeadSlot>
        ) : null}
        {corner ? (
          <View testID="list-row-corner" style={s.corner}>
            <View style={s.cornerTop}>
              {body}
              {tail}
            </View>
            <View testID="list-row-actions" style={s.cornerActions}>
              {actions}
            </View>
          </View>
        ) : (
          body
        )}
      </LeadGroup>
      {corner ? null : tail}
    </>
  );

  const press = (pressStyle: StyleProp<ViewStyle>, children: ReactNode) => (
    <PressableBase
      {...rest}
      {...selectionProps}
      accessibilityState={{
        ...rest.accessibilityState,
        ...selectionProps?.accessibilityState,
        busy: pending,
      }}
      disabled={pending || rest.disabled}
      onPress={
        selection
          ? (event) => {
              haptic('select');
              onPress?.(event);
            }
          : onPress
      }
      feedback="row"
      style={pressStyle}
    >
      {children}
    </PressableBase>
  );

  const row = field ? (
    <>
      {onPress ? press(s.press, line) : <View style={s.press}>{line}</View>}
      <View style={s.field}>{field}</View>
    </>
  ) : (
    line
  );

  const content =
    footer || field ? (
      <>
        <View style={s.line}>{row}</View>
        {footer ? (
          <View
            testID="list-row-footer"
            style={footerAlign === 'body' ? { marginLeft: bodyX } : undefined}
          >
            {footer}
          </View>
        ) : null}
      </>
    ) : (
      row
    );

  if (field) return <View style={rowStyle}>{content}</View>;
  if (!onPress) {
    const { testID, accessibilityHint, accessible } = rest;
    const accessibilityLabel =
      rest.accessibilityLabel ?? (locked ? `${title}, ${LOCKED}` : undefined);
    return (
      <View
        testID={testID}
        accessible={accessible ?? (accessibilityLabel ? true : undefined)}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={pending ? { busy: true } : undefined}
        style={rowStyle}
      >
        {content}
      </View>
    );
  }
  return press(rowStyle, content);
}
