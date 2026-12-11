import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { TintedLogo, type Recolor } from './tinted-logo';

export type RequestKind = 'create' | 'again' | 'swap' | 'similar';
export type RequestValue = 'form' | 'style' | 'color';

export type RequestStripProps = {
  kind: RequestKind;
  styles: readonly string[];
  forms: readonly string[];
  colors: readonly string[];
  fontFamily?: string;
  base?: string;
  recolor?: Recolor & { uri: string; tint?: string | null };
  changed?: RequestValue | null;
  size?: 'md' | 'lg';
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
};

const KIND_ICON = {
  create: 'sparkles',
  again: 'again',
  swap: 'swap',
  similar: 'similar',
} as const;
const KIND_LABEL: Record<RequestKind, string> = {
  create: '만들기',
  again: '다시',
  swap: '하나 바꾸기',
  similar: '비슷하게',
};
const THUMB = { md: 24, lg: 30 };
const WRAP_WIDTH = 158;

const useStyles = makeStyles((t) => ({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: t.space[2],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.float,
  },
  wrap: {
    width: WRAP_WIDTH,
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: t.space[1],
    paddingVertical: t.space[2],
    borderRadius: t.radius.xl,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: t.radius.lg,
  },
  changed: { borderWidth: t.lineWidth.selected, borderColor: t.colors.primary },
  thumb: { borderWidth: t.lineWidth.focus, borderColor: t.colors.surface },
}));

function Group({ on, children }: { on: boolean; children: React.ReactNode }) {
  const s = useStyles();
  return <View style={[s.group, on && s.changed]}>{children}</View>;
}

export function RequestStrip({
  kind,
  styles,
  forms,
  colors,
  fontFamily,
  base,
  recolor,
  changed,
  size = 'md',
  wrap = false,
  style,
}: RequestStripProps) {
  const t = useTheme();
  const s = useStyles();
  const side = THUMB[size];
  const height = side + t.space[4];
  const overlap = -side * 0.38;
  const swatch = side * 0.58;
  return (
    <View
      accessibilityLabel={KIND_LABEL[kind]}
      style={[s.strip, wrap ? s.wrap : { height }, style]}
    >
      <DeskGlyph
        icon={KIND_ICON[kind]}
        color={t.icon.strong}
        size={size === 'lg' ? t.iconSize.lg : t.iconSize.md}
      />
      {styles.length ? (
        <Group on={changed === 'style'}>
          {styles.slice(0, 3).map((uri, i) => (
            <Image
              key={`${uri}-${i}`}
              source={{ uri }}
              style={[
                s.thumb,
                {
                  width: side,
                  height: side,
                  borderRadius: side / 2,
                  marginLeft: i ? overlap : 0,
                },
              ]}
            />
          ))}
        </Group>
      ) : null}
      {forms.length ? (
        <Group on={changed === 'form'}>
          {forms.slice(0, 2).map((uri, i) => (
            <Image
              key={`${uri}-${i}`}
              source={{ uri }}
              style={[
                s.thumb,
                {
                  width: side,
                  height: side,
                  borderRadius: t.radius.md,
                  marginLeft: i ? overlap : 0,
                },
              ]}
            />
          ))}
        </Group>
      ) : null}
      {recolor ? (
        <Group on={changed === 'color'}>
          <TintedLogo
            uri={recolor.uri}
            mark={recolor.tint}
            ink={recolor.ink}
            ground={recolor.ground}
            style={{
              width: side * 1.6,
              height: side,
              borderRadius: t.radius.md,
              overflow: 'hidden',
            }}
          />
        </Group>
      ) : colors.length ? (
        <Group on={changed === 'color'}>
          {colors.slice(0, 4).map((color, i) => (
            <View
              key={`${color}-${i}`}
              style={[
                s.thumb,
                {
                  width: swatch,
                  height: side,
                  borderRadius: swatch / 2,
                  backgroundColor: color,
                  marginLeft: i ? -swatch * 0.36 : 0,
                },
              ]}
            />
          ))}
        </Group>
      ) : null}
      <Text
        variant={size === 'lg' ? 'title' : 'bodyLg'}
        tone="title"
        style={fontFamily ? { fontFamily } : null}
      >
        가
      </Text>
      {base ? (
        <Image
          source={{ uri: base }}
          resizeMode="contain"
          style={[
            s.thumb,
            s.changed,
            {
              width: side,
              height: side,
              borderRadius: t.radius.md,
              backgroundColor: t.colors.surface,
            },
          ]}
        />
      ) : null}
    </View>
  );
}
