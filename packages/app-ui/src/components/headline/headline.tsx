import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import type { DotLabelTone } from '../dot-label/dot-label';
import { SkeletonText } from '../skeleton/skeleton';
import { Won } from '../text/figures';
import { Text } from '../text/text';

export type FigureHeadProps = {
  label?: string;
  value: string;
  size?: 'lg' | 'xl';
  trailing?: ReactNode;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type FigureHeadLoadingProps = {
  loading: true;
  label?: string;
  size?: 'lg' | 'xl';
  trailing?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type StatusHeadProps = {
  eyebrow?: string;
  eyebrowTone?: DotLabelTone;
  title: string;
  caption?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type StatusHeadLoadingProps = {
  loading: true;
  eyebrow?: boolean;
  caption?: boolean;
  style?: StyleProp<ViewStyle>;
};

const EYEBROW_GAP = 10;

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[3],
  },
  title: { marginTop: EYEBROW_GAP },
  bare: { marginTop: 0 },
  caption: { marginTop: t.space[1] },
}));

export function FigureHead(props: FigureHeadProps | FigureHeadLoadingProps) {
  if (props.loading) return <FigureHeadLoading {...props} />;
  return <FigureHeadView {...props} />;
}

function FigureHeadLoading({
  label,
  size = 'xl',
  trailing,
  style,
}: FigureHeadLoadingProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {label || trailing ? (
        <View style={s.head}>
          {label ? (
            <Text numberOfLines={1} variant="label" tone="muted">
              {label}
            </Text>
          ) : (
            <View />
          )}
          {trailing ? <SkeletonText variant="label" span="short" /> : null}
        </View>
      ) : null}
      <SkeletonText variant={size === 'xl' ? 'hero' : 'display'} span="short" />
    </View>
  );
}

function FigureHeadView({
  label,
  value,
  size = 'xl',
  trailing,
  style,
}: FigureHeadProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {label || trailing ? (
        <View style={s.head}>
          {label ? (
            <Text numberOfLines={1} variant="label" tone="muted">
              {label}
            </Text>
          ) : (
            <View />
          )}
          {trailing}
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        variant={size === 'xl' ? 'hero' : 'display'}
      >
        <Won>{value}</Won>
      </Text>
    </View>
  );
}

export function StatusHead(props: StatusHeadProps | StatusHeadLoadingProps) {
  if (props.loading) return <StatusHeadLoading {...props} />;
  return <StatusHeadView {...props} />;
}

function StatusHeadLoading({
  eyebrow = true,
  caption = true,
  style,
}: StatusHeadLoadingProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {eyebrow ? <SkeletonText variant="label" span="mid" /> : null}
      <SkeletonText
        variant="display"
        span="long"
        style={[s.title, !eyebrow && s.bare]}
      />
      {caption ? (
        <SkeletonText variant="label" span="mid" style={s.caption} />
      ) : null}
    </View>
  );
}

function StatusHeadView({
  eyebrow,
  eyebrowTone = 'muted',
  title,
  caption,
  style,
}: StatusHeadProps) {
  const s = useStyles();
  return (
    <View style={style}>
      {eyebrow ? (
        <Text
          numberOfLines={1}
          variant="label"
          tone={eyebrowTone === 'warning' ? 'danger' : 'muted'}
        >
          {eyebrow}
        </Text>
      ) : null}
      <Text
        accessibilityRole="header"
        variant="display"
        style={[s.title, !eyebrow && s.bare]}
      >
        {title}
      </Text>
      {caption ? (
        <Text variant="label" tone="muted" style={s.caption}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
