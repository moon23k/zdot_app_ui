import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar } from '../../components/avatar/avatar';
import { RowAction } from '../../components/button/row-action';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { Won } from '../../components/text/figures';
import { UsersGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

const THUMB = 72;
const AVATAR = 48;

const useStyles = makeStyles((t) => ({
  panel: {
    marginTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[5],
    gap: t.space[3],
    backgroundColor: t.colors.surface,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  grow: { flex: 1, gap: t.space[1] },
  buttons: { flexDirection: 'row', gap: t.space[2] },
  meta: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  thumb: { width: THUMB },
  side: { flex: 1, gap: t.space[1] },
  end: { alignItems: 'flex-end' },
  fit: { maxWidth: '100%' },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.layout.itemGap,
    marginTop: t.layout.groupGap,
    paddingHorizontal: t.layout.screenX,
  },
  tile: {
    flexBasis: '48%',
    flexGrow: 1,
    gap: t.space[1],
    padding: t.space[3],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
  tileThird: { flexBasis: 0, minWidth: 0 },
  band: { flexDirection: 'row', gap: t.space[1] },
  month: { flex: 1, alignItems: 'center', gap: t.space[1] },
  cell: { alignSelf: 'stretch', height: 28, borderRadius: t.radius.sm },
  tileLg: {
    gap: t.space[3],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[4],
    borderRadius: t.radius.xl,
  },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  figure: { flexDirection: 'row', alignItems: 'baseline' },
  unit: { marginLeft: t.space[1] / 2 },
  on: { backgroundColor: t.colors.primary },
  off: { backgroundColor: t.colors.muted },
}));

export type PanelProps = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Panel({
  children,
  onPress,
  accessibilityLabel,
  style,
}: PanelProps) {
  const s = useStyles();
  if (onPress) {
    return (
      <PressableBase
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        style={[s.panel, style]}
        feedback="row"
      >
        {children}
      </PressableBase>
    );
  }
  return <View style={[s.panel, style]}>{children}</View>;
}

export type SummaryHeaderProps = {
  title: string;
  image?: string | null;
  seed?: string;
  avatar?: string;
  badge?: string;
  subtitle?: string;
  people?: string;
  actions?: readonly { key: string; label: string; onPress: () => void }[];
  onPress?: () => void;
  children?: ReactNode;
  loading?: false;
};

export type SummaryHeaderLoadingProps = {
  loading: true;
  title?: string;
  image?: boolean;
  avatar?: boolean;
  badge?: boolean;
  subtitle?: boolean;
  people?: boolean;
  actions?: readonly { key: string; label: string; onPress?: () => void }[];
  children?: ReactNode;
};

export function SummaryHeader(
  props: SummaryHeaderProps | SummaryHeaderLoadingProps
) {
  if (props.loading) return <SummaryHeaderLoading {...props} />;
  return <SummaryHeaderView {...props} />;
}

function SummaryActions({
  actions,
}: {
  actions?: readonly { key: string; label: string; onPress?: () => void }[];
}) {
  const s = useStyles();
  if (!actions?.length) return null;
  return (
    <View style={s.buttons}>
      {actions.map((item) => (
        <RowAction
          key={item.key}
          label={item.label}
          style={s.side}
          onPress={item.onPress}
        />
      ))}
    </View>
  );
}

function SummaryHeaderLoading({
  title,
  image = false,
  avatar = false,
  badge = false,
  subtitle = false,
  people = false,
  actions,
  children,
}: SummaryHeaderLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <Panel>
      <View style={s.row}>
        {image ? (
          <Skeleton shape="media" width={THUMB} radius={t.radius.md} />
        ) : null}
        {avatar ? <Skeleton shape="circle" width={AVATAR} /> : null}
        <View style={s.grow}>
          {title ? (
            <Text variant="title" weight="medium" numberOfLines={1}>
              {title}
            </Text>
          ) : (
            <SkeletonText variant="title" span="long" style={s.fit} />
          )}
          {subtitle ? (
            <SkeletonText variant="label" span="mid" style={s.fit} />
          ) : null}
          {people ? (
            <View style={s.meta}>
              <UsersGlyph
                color={t.colors.mutedForeground}
                size={t.iconSize.sm}
              />
              <SkeletonText variant="label" span="mid" />
            </View>
          ) : null}
        </View>
        {badge ? <Skeleton shape="badge" /> : null}
      </View>
      <SummaryActions actions={actions} />
      {children}
    </Panel>
  );
}

function SummaryHeaderView({
  title,
  image,
  seed,
  avatar,
  badge,
  subtitle,
  people,
  actions,
  onPress,
  children,
}: SummaryHeaderProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <Panel onPress={onPress} accessibilityLabel={onPress ? title : undefined}>
      <View style={s.row}>
        {image !== undefined ? (
          <Photo
            source={{ uri: image ?? '' }}
            seed={seed ?? title}
            radius={t.radius.md}
            style={s.thumb}
          />
        ) : null}
        {avatar !== undefined ? <Avatar size="md" uri={avatar} /> : null}
        <View style={s.grow}>
          <Text variant="title" weight="medium" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="label" tone="muted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          {people ? (
            <View style={s.meta}>
              <UsersGlyph
                color={t.colors.mutedForeground}
                size={t.iconSize.sm}
              />
              <Text variant="label" tone="muted" numberOfLines={1}>
                {people}
              </Text>
            </View>
          ) : null}
        </View>
        {badge ? (
          <Text variant="label" tone="muted" numberOfLines={1}>
            {badge}
          </Text>
        ) : null}
      </View>
      <SummaryActions actions={actions} />
      {children}
    </Panel>
  );
}

export type ValueTile = {
  key: string;
  label: string;
  value: string;
  emphasis?: boolean;
  icon?: IconSlot;
  unit?: string;
  alert?: boolean;
  onPress?: () => void;
};

export type ValueTilesSize = 'md' | 'lg';

export type ValueTilesProps = {
  items: readonly ValueTile[];
  size?: ValueTilesSize;
  loading?: false;
};

export type ValueTilesLoadingProps = {
  loading: true;
  items: readonly Pick<ValueTile, 'key' | 'label' | 'icon'>[];
  size?: ValueTilesSize;
};

function TileHead({ label, icon }: Pick<ValueTile, 'label' | 'icon'>) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.tileHead}>
      {icon
        ? renderIcon(icon, { color: t.icon.default, size: t.iconSize.md })
        : null}
      <Text variant="label" tone="muted" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function ValueTiles(props: ValueTilesProps | ValueTilesLoadingProps) {
  if (props.loading) return <ValueTilesLoading {...props} />;
  return <ValueTilesView {...props} />;
}

function ValueTilesLoading({ items, size = 'md' }: ValueTilesLoadingProps) {
  const s = useStyles();
  const lg = size === 'lg';
  return (
    <View style={s.tiles}>
      {items.map((item) => (
        <View
          key={item.key}
          style={[s.tile, items.length === 3 && s.tileThird, lg && s.tileLg]}
        >
          <TileHead label={item.label} icon={item.icon} />
          <SkeletonText variant={lg ? 'display' : 'bodyLg'} span="short" />
        </View>
      ))}
    </View>
  );
}

function ValueTilesView({ items, size = 'md' }: ValueTilesProps) {
  const s = useStyles();
  const lg = size === 'lg';
  return (
    <View style={s.tiles}>
      {items.map((item) => {
        const tone = item.alert
          ? 'primary'
          : item.emphasis
            ? 'point'
            : item.value === '0'
              ? 'disabled'
              : lg
                ? 'title'
                : undefined;
        const body = (
          <>
            <TileHead label={item.label} icon={item.icon} />
            <View style={s.figure}>
              <Text
                variant={lg ? 'display' : 'bodyLg'}
                tone={tone}
                weight="regular"
                numberOfLines={1}
              >
                <Won>{item.value}</Won>
              </Text>
              {item.unit ? (
                <Text
                  variant="caption"
                  weight="regular"
                  tone={
                    tone === 'primary' || tone === 'disabled' ? tone : 'muted'
                  }
                  style={s.unit}
                >
                  {item.unit}
                </Text>
              ) : null}
            </View>
          </>
        );
        return item.onPress ? (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.label} ${item.value}${item.unit ?? ''}`}
            onPress={item.onPress}
            feedback="row"
            style={[s.tile, items.length === 3 && s.tileThird, lg && s.tileLg]}
          >
            {body}
          </PressableBase>
        ) : (
          <View
            key={item.key}
            style={[s.tile, items.length === 3 && s.tileThird, lg && s.tileLg]}
          >
            {body}
          </View>
        );
      })}
    </View>
  );
}

export type TimeSpanCardProps = {
  startLabel: string;
  start: string;
  endLabel: string;
  end: string;
  middle: string;
  onStartPress?: () => void;
  onEndPress?: () => void;
  onMiddlePress?: () => void;
  loading?: false;
};

export type TimeSpanCardLoadingProps = {
  loading: true;
  startLabel: string;
  endLabel: string;
};

export function TimeSpanCard(
  props: TimeSpanCardProps | TimeSpanCardLoadingProps
) {
  if (props.loading) return <TimeSpanCardLoading {...props} />;
  return <TimeSpanCardView {...props} />;
}

function TimeSpanCardLoading({
  startLabel,
  endLabel,
}: TimeSpanCardLoadingProps) {
  const s = useStyles();
  return (
    <Panel>
      <View style={s.row}>
        <View style={s.side}>
          <Text variant="label" tone="muted">
            {startLabel}
          </Text>
          <SkeletonText variant="title" span="short" />
        </View>
        <SkeletonText variant="label" span="short" />
        <View style={[s.side, s.end]}>
          <Text variant="label" tone="muted">
            {endLabel}
          </Text>
          <SkeletonText variant="title" span="short" />
        </View>
      </View>
    </Panel>
  );
}

function TimeSpanCardView({
  startLabel,
  start,
  endLabel,
  end,
  middle,
  onStartPress,
  onEndPress,
  onMiddlePress,
}: TimeSpanCardProps) {
  const s = useStyles();
  return (
    <Panel>
      <View style={s.row}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${startLabel} ${start}`}
          onPress={onStartPress}
          style={s.side}
        >
          <Text variant="label" tone="muted">
            {startLabel}
          </Text>
          <Text variant="title" weight="medium">
            {start}
          </Text>
        </PressableBase>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={middle}
          onPress={onMiddlePress}
        >
          <Text variant="label" tone="muted">
            {middle}
          </Text>
        </PressableBase>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={`${endLabel} ${end}`}
          onPress={onEndPress}
          style={[s.side, s.end]}
        >
          <Text variant="label" tone="muted">
            {endLabel}
          </Text>
          <Text variant="title" weight="medium">
            {end}
          </Text>
        </PressableBase>
      </View>
    </Panel>
  );
}

export type YearBandProps = {
  label: string;
  months: readonly boolean[];
};

export function YearBand({ label, months }: YearBandProps) {
  const s = useStyles();
  return (
    <Panel>
      <Text variant="label" tone="muted">
        {label}
      </Text>
      <View style={s.band}>
        {months.map((on, index) => (
          <View key={index} style={s.month}>
            <View style={[s.cell, on ? s.on : s.off]} />
            <Text variant="caption" tone="muted">
              {`${index + 1}`}
            </Text>
          </View>
        ))}
      </View>
    </Panel>
  );
}
