import type { ReactNode } from 'react';
import { View, type ImageSourcePropType } from 'react-native';
import { PlayGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { touch } from '../../theme/base';
import { ThemeProvider, useTheme } from '../../theme/theme-provider';
import { colors } from '../../theme/tokens';
import type { Theme, Themes } from '../../types';
import { gradientStyle, makeStyles } from '../../utils/styles';
import { Avatar } from '../avatar/avatar';
import { Text } from '../text/text';
import { Photo } from './photo';

export type PhotoBadgeProps = { children: string };

export type PhotoCountProps =
  | { current: number; total: number; more?: never }
  | { more: number; current?: never; total?: never };

export type PhotoDurationProps = { children: string };

export type PhotoSourceProps = { name: string; uri?: string | null };

export type PhotoActionProps = {
  icon: IconSlot;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

export type PhotoCaptionProps = {
  text: string;
  tone?: 'photo' | 'plain';
  children?: ReactNode;
};

export type PhotoThumbProps = {
  source: ImageSourcePropType;
  accessibilityLabel?: string;
};

const WHITE = colors.light.primaryForeground;

const inkThemes = new WeakMap<Theme, Themes>();

function inkOf(theme: Theme): Themes {
  let themes = inkThemes.get(theme);
  if (!themes) {
    const ink: Theme = {
      ...theme,
      colors: { ...theme.colors, foreground: WHITE, title: WHITE },
    };
    themes = { light: ink, dark: ink };
    inkThemes.set(theme, themes);
  }
  return themes;
}

function Ink({ children }: { children: ReactNode }) {
  return <ThemeProvider themes={inkOf(useTheme())}>{children}</ThemeProvider>;
}

const useStyles = makeStyles((t) => {
  const action = t.iconSize.sm + t.space[3];
  return {
    badge: {
      minHeight: t.badge.height,
      paddingHorizontal: t.badge.padX,
      justifyContent: 'center',
      borderRadius: t.radius.sm,
      backgroundColor: t.colors.veil,
    },
    badgeText: { lineHeight: t.typography.caption.lineHeight },
    number: { fontVariant: ['tabular-nums'] },
    play: {
      width: t.controlSize.md,
      height: t.controlSize.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: t.radius.full,
      backgroundColor: t.colors.veil,
    },
    source: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
    name: { flexShrink: 1 },
    action: {
      width: action,
      height: action,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: t.radius.full,
      backgroundColor: t.colors.veil,
    },
    caption: {
      gap: t.space[1],
      paddingTop: t.space[6],
      paddingHorizontal: t.space[2],
      paddingBottom: t.space[2],
    },
    thumb: {
      width: t.controlSize.sm,
      borderWidth: t.lineWidth.hairline,
      borderColor: WHITE,
    },
  };
});

function Label({ children, number }: { children: string; number?: boolean }) {
  const s = useStyles();
  return (
    <View style={s.badge}>
      <Ink>
        <Text
          variant="eyebrow"
          numberOfLines={1}
          style={[s.badgeText, number && s.number]}
        >
          {children}
        </Text>
      </Ink>
    </View>
  );
}

export function PhotoBadge({ children }: PhotoBadgeProps) {
  return <Label>{children}</Label>;
}

export function PhotoCount({ current, total, more }: PhotoCountProps) {
  return (
    <Label number>
      {more === undefined ? `${current}/${total}` : `+${more}`}
    </Label>
  );
}

export function PhotoPlay() {
  const t = useTheme();
  const s = useStyles();
  return (
    <View pointerEvents="none" style={s.play}>
      <PlayGlyph color={WHITE} size={t.iconSize.md} />
    </View>
  );
}

export function PhotoDuration({ children }: PhotoDurationProps) {
  return <Label number>{children}</Label>;
}

export function PhotoSource({ name, uri }: PhotoSourceProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.source}>
      <Avatar uri={uri} size={t.space[5]} />
      <Ink>
        <Text variant="caption" numberOfLines={1} style={s.name}>
          {name}
        </Text>
      </Ink>
    </View>
  );
}

export function PhotoAction({
  icon,
  accessibilityLabel,
  onPress,
  disabled,
}: PhotoActionProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      feedback="small"
      hitSlop={touch.android - s.action.width - t.space[2]}
      style={s.action}
    >
      {renderIcon(icon, { color: WHITE, size: t.iconSize.sm })}
    </PressableBase>
  );
}

export function PhotoCaption({
  text,
  tone = 'photo',
  children,
}: PhotoCaptionProps) {
  const t = useTheme();
  const s = useStyles();
  const body = (
    <>
      <Text variant="label" numberOfLines={2}>
        {text}
      </Text>
      {children}
    </>
  );
  if (tone === 'plain') {
    return (
      <View pointerEvents="box-none" style={s.caption}>
        {body}
      </View>
    );
  }
  return (
    <View
      pointerEvents="box-none"
      style={[
        s.caption,
        gradientStyle(
          `linear-gradient(to bottom, transparent, ${t.colors.veil})`
        ),
      ]}
    >
      <Ink>{body}</Ink>
    </View>
  );
}

export function PhotoThumb({ source, accessibilityLabel }: PhotoThumbProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <Photo
      source={source}
      accessibilityLabel={accessibilityLabel}
      radius={t.radius.sm}
      style={s.thumb}
    />
  );
}
