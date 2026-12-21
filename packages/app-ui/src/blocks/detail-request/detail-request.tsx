import { useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { ImageGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type PhotoMosaicProps = {
  images: readonly string[];
  onPress?: () => void;
  accessibilityLabel?: string;
};

export type FactRow = { label: string; value: string };

export type FactRowsProps = {
  rows: readonly FactRow[];
};

const SCRIM = 0.45;

const useStyles = makeStyles((t) => ({
  mosaic: { flexDirection: 'row', gap: t.space[2] },
  side: { gap: t.space[2] },
  more: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.md,
    backgroundColor: withAlpha(t.colors.foreground, SCRIM),
  },
  facts: { borderTopWidth: 1, borderTopColor: t.colors.line },
  fact: {
    flexDirection: 'row',
    gap: t.space[4],
    paddingVertical: t.space[3],
    borderBottomWidth: 1,
    borderBottomColor: t.colors.line,
  },
  factLabel: { width: t.space[16] },
  factValue: { flex: 1 },
}));

function Cell({
  uri,
  aspectRatio,
  style,
}: {
  uri?: string;
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <Photo
      source={{ uri: uri ?? '' }}
      aspectRatio={aspectRatio}
      radius={t.radius.md}
      fallback={<ImageGlyph color={t.icon.default} size={t.iconSize.md} />}
      style={style}
    />
  );
}

export function PhotoMosaic({
  images,
  onPress,
  accessibilityLabel = '사진',
}: PhotoMosaicProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const gap = t.space[2];
  const small = Math.max(0, (width - gap * 2) / 3);
  const big = small * 2 + gap;
  const extra = images.length - 3;
  return (
    <View
      onLayout={(event: LayoutChangeEvent) =>
        setWidth(event.nativeEvent.layout.width)
      }
    >
      {width > 0 && images.length < 3 ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
          feedback="small"
          style={s.mosaic}
        >
          {(images.length ? images : ['']).map((uri, i) => {
            const w = images.length === 2 ? (width - gap) / 2 : width;
            return (
              <Cell
                key={i}
                uri={uri || undefined}
                aspectRatio={w / big}
                style={{ width: w }}
              />
            );
          })}
        </PressableBase>
      ) : null}
      {width > 0 && images.length >= 3 ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
          feedback="small"
          style={s.mosaic}
        >
          <Cell uri={images[0]} style={{ width: big }} />
          <View style={[s.side, { width: small }]}>
            <Cell uri={images[1]} />
            <View>
              <Cell uri={images[2]} />
              {extra > 0 ? (
                <View pointerEvents="none" style={s.more}>
                  <Text variant="label" tone="onPrimary" weight="medium">
                    {`+${extra}`}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </PressableBase>
      ) : null}
    </View>
  );
}

export function FactRows({ rows }: FactRowsProps) {
  const s = useStyles();
  if (!rows.length) return null;
  return (
    <View style={s.facts}>
      {rows.map((row, index) => (
        <View key={`${row.label}-${index}`} style={s.fact}>
          <Text
            variant="label"
            tone="muted"
            numberOfLines={1}
            style={s.factLabel}
          >
            {row.label}
          </Text>
          <Text variant="label" numberOfLines={2} style={s.factValue}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
