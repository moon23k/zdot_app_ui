import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { IconButton } from '../icon-button/icon-button';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';
import { SiteThumb } from './site-thumb';
import { StepRing, StepRingTrack } from './step-ring';

export type SiteCardAction = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
};

export type SiteCardProps = {
  image?: string | null;
  preview?: ReactNode;
  title: string;
  caption?: string;
  status?: ReactNode;
  size?: 'md' | 'lg';
  progress?: { done: number; total: number } | null;
  actions?: readonly SiteCardAction[];
  onPress?: () => void;
  accessibilityLabel?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type SiteCardLoadingProps = {
  loading: true;
  title?: string;
  status?: boolean;
  size?: 'md' | 'lg';
  progress?: boolean;
  actions?: readonly Omit<SiteCardAction, 'onPress'>[];
  style?: StyleProp<ViewStyle>;
};

const THUMB = { md: 84, lg: undefined } as const;
const INSET = 10;
const THUMB_RADIUS = { md: 14, lg: 12 } as const;
const WIDE = 16 / 10;
const BODY_X = 6;
const BODY_TOP = 10;
const BODY_BOTTOM = 2;

const useStyles = makeStyles((t) => ({
  root: {
    padding: INSET,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUp,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: BODY_X,
    paddingTop: BODY_TOP,
    paddingBottom: BODY_BOTTOM,
  },
  text: { flex: 1, minWidth: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  shrink: { flexShrink: 1 },
  actions: { flexDirection: 'row', gap: t.space[2] },
  frame: {
    overflow: 'hidden',
    aspectRatio: WIDE,
    backgroundColor: t.colors.recess,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.line,
  },
}));

export function SiteCard(props: SiteCardProps | SiteCardLoadingProps) {
  if (props.loading) return <SiteCardLoading {...props} />;
  return <SiteCardView {...props} />;
}

function SiteCardLoading({
  title,
  status,
  size = 'md',
  progress,
  actions,
  style,
}: SiteCardLoadingProps) {
  const s = useStyles();
  const name = title ? (
    <Text numberOfLines={1} tone="title" weight="medium" style={s.shrink}>
      {title}
    </Text>
  ) : (
    <SkeletonText variant="body" span="long" />
  );
  return (
    <View style={[s.root, style]}>
      <SiteThumb loading height={THUMB[size]} radius={THUMB_RADIUS[size]} />
      <View style={s.body}>
        <View style={s.text}>
          {status ? (
            <View style={s.line}>
              {name}
              <Skeleton shape="badge" />
            </View>
          ) : (
            name
          )}
          <SkeletonText variant="eyebrow" span="mid" />
        </View>
        {progress ? <StepRingTrack /> : null}
        {actions?.length ? (
          <View style={s.actions}>
            {actions.map((action) => (
              <IconButton
                key={action.key}
                icon={action.icon}
                accessibilityLabel={action.label}
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function SiteCardView({
  image,
  preview,
  title,
  caption,
  status,
  size = 'md',
  progress,
  actions,
  onPress,
  accessibilityLabel,
  style,
}: SiteCardProps) {
  const s = useStyles();
  const content = (
    <>
      {preview ? (
        <View style={[s.frame, { borderRadius: THUMB_RADIUS[size] }]}>
          {preview}
        </View>
      ) : (
        <SiteThumb
          uri={image}
          height={THUMB[size]}
          radius={THUMB_RADIUS[size]}
        />
      )}
      <View style={s.body}>
        <View style={s.text}>
          {status ? (
            <View style={s.line}>
              <Text
                numberOfLines={1}
                tone="title"
                weight="medium"
                style={s.shrink}
              >
                {title}
              </Text>
              <View>{status}</View>
            </View>
          ) : (
            <Text numberOfLines={1} tone="title" weight="medium">
              {title}
            </Text>
          )}
          {caption ? (
            <Text
              numberOfLines={1}
              variant="eyebrow"
              tone="muted"
              weight="regular"
            >
              {caption}
            </Text>
          ) : null}
        </View>
        {progress ? (
          <StepRing done={progress.done} total={progress.total} />
        ) : null}
        {actions?.length ? (
          <View style={s.actions}>
            {actions.map((action) => (
              <IconButton
                key={action.key}
                icon={action.icon}
                accessibilityLabel={action.label}
                onPress={action.onPress}
              />
            ))}
          </View>
        ) : null}
      </View>
    </>
  );
  if (!onPress) return <View style={[s.root, style]}>{content}</View>;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      feedback="surface"
      onPress={onPress}
      style={[s.root, style]}
    >
      {content}
    </PressableBase>
  );
}
