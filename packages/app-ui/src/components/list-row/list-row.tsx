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
import {
  PressableBase,
  type PressableBaseProps,
} from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import type { SectionAnchor } from '../dropdown-menu/dropdown-menu';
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
  onPress?: () => void;
  onPressAt?: (anchor: SectionAnchor) => void;
  plain?: boolean;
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
  overlineIcon?: IconSlot;
  leading?: IconSlot;
  image?: string | null;
  imageSource?: ImageSourcePropType;
  images?: readonly string[];
  imageSize?: 'md' | 'lg';
  dimmed?: boolean;
  match?: string;
  trailing?: IconSlot;
  chevron?: boolean;
  value?: string;
  valueTone?: 'default' | 'muted' | 'ink' | 'warning' | 'danger';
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
  locked?: boolean;
  footer?: ReactNode;
  footerAlign?: 'row' | 'body';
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

const LOCKED = '항상';
const IMAGE = 52;
const IMAGE_LG = 56;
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
  mosaic: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: MOSAIC_GAP,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  mosaicMd: { width: IMAGE, height: IMAGE },
  mosaicLg: { width: IMAGE_LG, height: IMAGE_LG },
  halfMd: { width: (IMAGE - MOSAIC_GAP) / 2, height: IMAGE },
  halfLg: { width: (IMAGE_LG - MOSAIC_GAP) / 2, height: IMAGE_LG },
  quarterMd: {
    width: (IMAGE - MOSAIC_GAP) / 2,
    height: (IMAGE - MOSAIC_GAP) / 2,
  },
  quarterLg: {
    width: (IMAGE_LG - MOSAIC_GAP) / 2,
    height: (IMAGE_LG - MOSAIC_GAP) / 2,
  },
  dimmed: { opacity: t.opacity.disabled },
  body: { flex: 1 },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    flexShrink: 1,
    maxWidth: '62%',
  },
  value: { flexShrink: 1 },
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
  overline: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  chevron: { marginLeft: -t.space[1], marginRight: -t.space[1] },
  markSpace: { width: MARK, height: MARK },
  chevronSpace: {
    width: t.iconSize.sm,
    height: t.iconSize.sm,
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
  lineTop: { alignItems: 'flex-start' },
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
    : tone === 'warning'
      ? 'warning'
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
  description,
  overline,
  overlineTone = 'muted',
  overlineIcon,
  leading,
  image,
  imageSource,
  images,
  imageSize,
  dimmed = false,
  match,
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
  locked,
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
  const showChevron =
    !danger &&
    !action &&
    !contacts &&
    !pending &&
    !locked &&
    (chevron ?? !!onPress);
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
    footer ? s.stacked : null,
    style,
  ];

  const line = (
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
      {images && images.length > 1 ? (
        <Mosaic
          images={images}
          size={imageSize ?? 'md'}
          seed={title}
          dimmed={dimmed}
        />
      ) : imageSource || image !== undefined || images ? (
        <Photo
          source={imageSource ?? { uri: image ?? images?.[0] ?? '' }}
          radius={t.radius.lg}
          seed={title}
          style={[imageSize === 'lg' ? s.imageLg : s.image, dimmed && s.dimmed]}
        />
      ) : null}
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
              variant="caption"
              weight="medium"
              tone={overlineTone}
            >
              {overline}
            </Text>
          </View>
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
        <Text
          numberOfLines={titleLines}
          variant={titleVariant}
          tone={titleTone}
          weight={strong || titleSize === 'lg' ? 'medium' : undefined}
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
      {trailing ||
      value ||
      showChevron ||
      action ||
      pending ||
      contacts ||
      locked ? (
        <View style={s.trailing}>
          {locked ? (
            <View testID="list-row-locked" style={s.locked}>
              <Text variant="body" tone="muted">
                {LOCKED}
              </Text>
              <LockGlyph color={t.icon.muted} size={t.iconSize.md} />
            </View>
          ) : null}
          {value ? (
            <Text
              variant={valueVariant}
              tone={valueInk}
              numberOfLines={1}
              style={s.value}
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

  const content = footer ? (
    <>
      <View style={[s.line, meta && s.lineTop]}>{line}</View>
      <View
        testID="list-row-footer"
        style={footerAlign === 'body' ? { marginLeft: bodyX } : undefined}
      >
        {footer}
      </View>
    </>
  ) : (
    line
  );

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
