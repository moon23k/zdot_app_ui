import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GlobeGlyph } from '../../internal/glyphs';
import { Skeleton } from '../skeleton/skeleton';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type SiteThumbProps = {
  uri?: string | null;
  height?: number;
  width?: number;
  radius?: number;
  aspectRatio?: number;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type SiteThumbLoadingProps = {
  loading: true;
  height?: number;
  width?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

const SITE_ASPECT = 16 / 10;

const useStyles = makeStyles((t) => ({
  root: {
    overflow: 'hidden',
    backgroundColor: t.colors.recess,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.line,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%' },
}));

export function SiteThumb(props: SiteThumbProps | SiteThumbLoadingProps) {
  if (props.loading) return <SiteThumbLoading {...props} />;
  return <SiteThumbView {...props} />;
}

function SiteThumbLoading({
  height,
  width,
  radius,
  style,
}: SiteThumbLoadingProps) {
  const t = useTheme();
  return (
    <Skeleton
      shape="media"
      height={height}
      width={width}
      aspectRatio={height === undefined ? SITE_ASPECT : undefined}
      radius={radius ?? t.radius.lg}
      style={style}
    />
  );
}

function SiteThumbView({
  uri,
  height,
  width,
  radius,
  aspectRatio = SITE_ASPECT,
  style,
}: SiteThumbProps) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = uri && failed !== uri ? uri : null;
  return (
    <View
      style={[
        s.root,
        { height, width, borderRadius: radius ?? t.radius.lg },
        height === undefined && { aspectRatio },
        style,
      ]}
    >
      {shown ? (
        <Image
          source={{ uri: shown }}
          resizeMode="cover"
          style={[s.image, { aspectRatio }]}
          onError={() => setFailed(shown)}
        />
      ) : (
        <View style={s.center}>
          <GlobeGlyph color={t.icon.muted} size={t.iconSize.md} />
        </View>
      )}
    </View>
  );
}
