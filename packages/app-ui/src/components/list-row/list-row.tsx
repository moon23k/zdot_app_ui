import { useContext } from 'react';
import { Text, View } from 'react-native';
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
import {
  FlushRowContext,
  GroupRowContext,
  useRowEdge,
} from '../../internal/flush-row';
import { TextActionButton, type TextAction } from '../../internal/text-action';
import { haptic } from '../../internal/haptics';
import { Figures, Won, isFigureText, type FiguresScope } from '../text/figures';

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
  valueTone?: 'default' | 'muted' | 'ink';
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

const IMAGE = 48;
const IMAGE_LG = 56;
const MARK = 22;
const CIRCLE = 40;
const GROUP_TWO = 64;
const GROUP_Y = 10;
const GROUP_TITLE = 16;
const GROUP_LEADING = 22;
const CAPTION_GAP = 1;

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
  value: {
    ...t.typography.bodyLg,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
  },
  quietValue: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.faint,
  },
  meta: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  body: { flex: 1 },
  overline: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    fontWeight: '600',
  },
  money: { color: t.colors.point },
  muted: { color: t.colors.mutedForeground },
  warning: { color: t.colors.warningText },
  danger: { color: t.colors.danger },
  title: {
    ...t.typography.bodyLg,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
  },
  description: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  mark: {
    width: MARK,
    height: MARK,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: t.colors.input,
    backgroundColor: t.colors.surface,
  },
  check: { borderRadius: t.radius.sm },
  radio: { borderRadius: t.radius.full },
  checkOn: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  radioOn: { borderWidth: 6, borderColor: t.colors.primary },
  strong: { color: t.colors.title, fontWeight: '600' },
  semibold: { fontWeight: '600' },
  strongTitle: { color: t.colors.title, fontWeight: '500' },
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
  groupTitle: {
    fontSize: GROUP_TITLE,
    lineHeight: GROUP_LEADING,
    color: t.colors.title,
  },
  groupDescription: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    marginTop: CAPTION_GAP,
    color: t.colors.faint,
  },
  groupValue: { ...t.typography.body, color: t.colors.mutedForeground },
  inkValue: { ...t.typography.body, fontWeight: '500', color: t.colors.title },
  strongFigure: { fontWeight: '500' },
  titleLg: {
    ...t.typography.bodyLg,
    color: t.colors.title,
    fontWeight: '500',
  },
}));

export function ListRow({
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
  const icon = { color: t.colors.mutedForeground, size: t.iconSize.md };
  const danger = tone === 'danger';
  const showChevron = !danger && !action && (chevron ?? !!onPress);
  const lines = [overline, description].filter(Boolean).length;
  const height = group
    ? [s.groupRow, lines > 0 && s.groupTwo]
    : lines === 2
      ? s.threeLine
      : lines === 1
        ? s.twoLine
        : null;
  const valueSize =
    valueTone === 'muted'
      ? t.typography.label
      : group || valueTone === 'ink'
        ? t.typography.body
        : t.typography.bodyLg;
  const titlePx = group ? GROUP_TITLE : t.typography.bodyLg.fontSize;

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
            maxFontSizeMultiplier={t.maxFontScale}
            style={[s.overline, s[overlineTone]]}
          >
            {overline}
          </Text>
        ) : null}
        <Text
          numberOfLines={titleLines}
          maxFontSizeMultiplier={t.maxFontScale}
          style={[
            s.title,
            group && s.groupTitle,
            strong && s.strongTitle,
            titleSize === 'lg' && s.titleLg,
            danger && s.danger,
            (strong || titleSize === 'lg') &&
              isFigureText(title) &&
              s.strongFigure,
          ]}
        >
          {titleFigures ? (
            <Figures
              size={titlePx}
              tracking={t.typography.bodyLg.letterSpacing}
              scope={titleFigures}
            >
              {title}
            </Figures>
          ) : (
            <Won size={titlePx} tracking={t.typography.bodyLg.letterSpacing}>
              {title}
            </Won>
          )}
        </Text>
        {description ? (
          <Text
            numberOfLines={2}
            maxFontSizeMultiplier={t.maxFontScale}
            style={[s.description, group && s.groupDescription]}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {meta ? (
        <Text maxFontSizeMultiplier={t.maxFontScale} style={s.meta}>
          {meta}
        </Text>
      ) : null}
      {trailing || value || showChevron || action ? (
        <View style={s.trailing}>
          {value ? (
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              style={[
                s.value,
                group && s.groupValue,
                valueTone === 'ink' && s.inkValue,
                valueTone === 'muted' && s.quietValue,
                strong && valueTone === 'muted' && s.semibold,
                strong && valueTone !== 'muted' && [s.strong, s.money],
                strong && isFigureText(value) && s.strongFigure,
              ]}
            >
              <Won size={valueSize.fontSize} tracking={valueSize.letterSpacing}>
                {value}
              </Won>
            </Text>
          ) : null}
          {trailing ? renderIcon(trailing, icon) : null}
          {action ? <TextActionButton action={action} /> : null}
          {showChevron ? (
            <ChevronGlyph
              color={group ? t.colors.arcMuted : t.colors.mutedForeground}
              size={t.iconSize.sm}
            />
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
