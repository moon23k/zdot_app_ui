import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AlertGlyph, BoxGlyph, SearchGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { TextActionButton } from '../../internal/text-action';
import { Button } from '../button/button';
import { Text } from '../text/text';

export type EmptyFillArea = { bottom: number; end: number; slack: number };

export const EmptyFillBottom = createContext<EmptyFillArea | null>(null);

export type EmptyStateVariant =
  'default' | 'search' | 'error' | 'section' | 'inline';

export type EmptyStateProps = {
  title?: string;
  variant?: EmptyStateVariant;
  icon?: IconSlot;
  action?: { label: string; onPress: () => void; icon?: IconSlot };
  actions?: readonly {
    label: string;
    onPress: () => void;
    loading?: boolean;
  }[];
  style?: StyleProp<ViewStyle>;
};

const ICON = { screen: 40, section: 20 };

const useStyles = makeStyles((t) => ({
  screen: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[8],
    paddingTop: t.space[8],
    paddingBottom: t.space[8] + t.space[12] * 2,
  },
  title: { marginTop: t.space[4], textAlign: 'center' },
  bare: { textAlign: 'center' },
  button: {
    marginTop: t.space[5],
  },
  actions: {
    flexDirection: 'row',
    gap: t.space[2],
    marginTop: t.space[5],
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg,
    paddingLeft: t.space[4],
    paddingRight: t.space[1],
  },
  sectionTitle: { flex: 1 },
  sectionPlain: {
    alignItems: 'center',
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[6],
  },
  sectionPlainTitle: { textAlign: 'center' },
  inline: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: t.space[6],
  },
  link: {
    minHeight: t.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
  },
}));

export function EmptyState({
  title,
  variant = 'default',
  icon,
  action,
  actions,
  style,
}: EmptyStateProps) {
  const t = useTheme();
  const s = useStyles();
  const box = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState<number | null>(null);
  const area = useContext(EmptyFillBottom);
  const slot =
    icon ??
    (variant === 'error'
      ? AlertGlyph
      : title
        ? null
        : variant === 'search'
          ? SearchGlyph
          : BoxGlyph);
  const fit = () => {
    if (area === null) return;
    box.current?.measureInWindow((_x, y, _w, height) => {
      const last = area.end - (y + height) <= area.slack;
      setTop(last && y < area.bottom ? y : null);
    });
  };
  useEffect(fit, [area]);

  const controls = (
    <>
      {action ? (
        <Button
          variant="primary"
          size="md"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={s.button}
        >
          {action.label}
        </Button>
      ) : null}
      {actions?.length ? (
        <View style={s.actions}>
          {actions.map((item) => (
            <TextActionButton
              key={item.label}
              action={{
                label: item.label,
                onPress: item.onPress,
                disabled: item.loading,
              }}
            />
          ))}
        </View>
      ) : null}
    </>
  );

  const mark = icon ?? (title ? null : BoxGlyph);
  if (variant === 'section' && !action && (!mark || !title)) {
    return (
      <View style={[s.sectionPlain, style]}>
        {title ? (
          <Text variant="bodyLg" tone="muted" style={s.sectionPlainTitle}>
            {title}
          </Text>
        ) : (
          renderIcon(mark!, { color: t.icon.default, size: ICON.section })
        )}
      </View>
    );
  }

  if (variant === 'section') {
    return (
      <View style={[s.section, style]}>
        {mark
          ? renderIcon(mark, {
              color: t.icon.default,
              size: ICON.section,
            })
          : null}
        {title ? (
          <Text variant="label" tone="muted" style={s.sectionTitle}>
            {title}
          </Text>
        ) : (
          <View style={s.sectionTitle} />
        )}
        {action ? (
          <PressableBase
            accessibilityRole="link"
            onPress={action.onPress}
            style={s.link}
          >
            <Text variant="label" tone="title" weight="medium">
              {action.label}
            </Text>
          </PressableBase>
        ) : null}
      </View>
    );
  }

  const body = (
    <>
      {slot
        ? renderIcon(slot, { color: t.icon.default, size: ICON.screen })
        : null}
      {title ? (
        <Text
          accessibilityRole="header"
          variant="bodyLg"
          tone="title"
          weight="medium"
          style={slot ? s.title : s.bare}
        >
          {title}
        </Text>
      ) : null}
      {controls}
    </>
  );

  if (variant === 'inline') {
    return (
      <View accessibilityLiveRegion="polite" style={[s.inline, style]}>
        {body}
      </View>
    );
  }

  return (
    <View
      ref={box}
      onLayout={fit}
      accessibilityRole={variant === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={variant === 'default' ? 'none' : 'polite'}
      style={[
        s.screen,
        top === null || area === null ? null : { minHeight: area.bottom - top },
        style,
      ]}
    >
      {body}
    </View>
  );
}
