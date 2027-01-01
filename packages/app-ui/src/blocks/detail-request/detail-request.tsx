import { useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { PhotoCount } from '../../components/photo/photo-pieces';
import { ImageGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoMosaicProps = {
  images: readonly string[];
  onPress?: () => void;
  accessibilityLabel?: string;
};

const useStyles = makeStyles((t) => ({
  mosaic: { flexDirection: 'row', gap: t.space[2] },
  side: { gap: t.space[2] },
}));

function Cell({
  uri,
  aspectRatio,
  more = 0,
  style,
}: {
  uri?: string;
  aspectRatio?: number;
  more?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <Photo
      source={{ uri: uri ?? '' }}
      aspectRatio={aspectRatio}
      radius={t.radius.md}
      fallback={<ImageGlyph color={t.icon.default} size={t.iconSize.md} />}
      bottomEnd={more > 0 ? <PhotoCount more={more} /> : undefined}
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
            <Cell uri={images[2]} more={images.length - 3} />
          </View>
        </PressableBase>
      ) : null}
    </View>
  );
}
