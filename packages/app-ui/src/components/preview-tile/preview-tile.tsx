import { useContext, type ReactNode } from 'react';
import { Image, View } from 'react-native';
import { Skeleton } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Checker } from '../../internal/checker';
import { PlusGlyph, WandGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { StageDimContext } from '../../internal/stage-dim';

export type PreviewTileKind =
  'image' | 'auto' | 'checker' | 'text' | 'add' | 'wait';

export type PreviewTileProps = {
  kind: PreviewTileKind;
  label?: string;
  showLabel?: boolean;
  uri?: string | null;
  cutout?: string | null;
  on?: boolean;
  role?: 'radio' | 'button';
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

const TALL = 5 / 4;
const PIECE = '70%';
const PIECE_LIFT = '12%';

export function usePreviewSize() {
  const t = useTheme();
  const width = t.space[12] + t.space[2];
  return { width, height: Math.round(width * TALL) };
}

const useStyles = makeStyles((t) => ({
  cell: { alignItems: 'center', gap: t.space[1] },
  ring: {
    padding: t.lineWidth.selected,
    borderWidth: t.lineWidth.selected,
    borderColor: 'transparent',
    borderRadius: t.radius.lg + t.lineWidth.selected * 2,
  },
  on: { borderColor: t.colors.primary },
  tile: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  auto: { backgroundColor: t.colors.primaryTint },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  photo: { width: '100%', height: '100%' },
  piece: {
    position: 'absolute',
    left: '15%',
    width: PIECE,
    height: PIECE,
    bottom: PIECE_LIFT,
  },
  mark: { position: 'absolute', top: t.space[1], right: t.space[1] },
  text: { textAlign: 'center', paddingHorizontal: t.space[1] },
  label: { textAlign: 'center' },
}));

export function PreviewTile({
  kind,
  label,
  showLabel = true,
  uri,
  cutout,
  on = false,
  role = 'radio',
  onPress,
  disabled = false,
  accessibilityLabel,
}: PreviewTileProps) {
  const t = useTheme();
  const s = useStyles();
  const dim = useContext(StageDimContext);
  const size = usePreviewSize();
  const piece = cutout ? (
    <Image source={{ uri: cutout }} resizeMode="contain" style={s.piece} />
  ) : null;
  let body: ReactNode = null;
  if (kind === 'wait') {
    body = <Skeleton width="100%" height="100%" radius={t.radius.lg} sheen />;
  } else if (kind === 'auto') {
    body = (
      <>
        {piece}
        <View style={cutout ? s.mark : null}>
          <WandGlyph
            color={on ? t.icon.accent : t.icon.default}
            size={cutout ? t.iconSize.sm : t.iconSize.md}
          />
        </View>
      </>
    );
  } else if (kind === 'checker') {
    body = (
      <>
        <View style={s.fill}>
          <Checker width={size.width} height={size.height} />
        </View>
        {uri ? (
          <Image source={{ uri }} resizeMode="contain" style={s.photo} />
        ) : null}
      </>
    );
  } else if (kind === 'text') {
    body = (
      <Text variant="caption" tone="title" numberOfLines={2} style={s.text}>
        {label}
      </Text>
    );
  } else if (kind === 'add') {
    body = <PlusGlyph color={t.icon.default} size={t.iconSize.md} />;
  } else {
    body = (
      <>
        {uri ? (
          <Image source={{ uri }} resizeMode="cover" style={s.photo} />
        ) : null}
        {piece}
      </>
    );
  }
  const tile = (
    <View style={[s.ring, on && s.on]}>
      <View style={[s.tile, size, kind === 'auto' && s.auto]}>{body}</View>
    </View>
  );
  const caption =
    showLabel && label && kind !== 'text' && kind !== 'add' ? (
      <Text
        variant="caption"
        tone={on ? 'primary' : dim ? 'inverse' : 'muted'}
        numberOfLines={1}
        importantForAccessibility="no"
        style={[s.label, { width: size.width + t.space[3] }]}
      >
        {label}
      </Text>
    ) : null;
  if (!onPress) {
    return (
      <View style={s.cell} accessibilityLabel={accessibilityLabel ?? label}>
        {tile}
        {caption}
      </View>
    );
  }
  return (
    <PressableBase
      onPress={onPress}
      disabled={disabled}
      feedback="small"
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={
        role === 'radio' ? { checked: on, disabled } : { disabled }
      }
      style={s.cell}
    >
      {tile}
      {caption}
    </PressableBase>
  );
}
