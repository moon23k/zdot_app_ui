import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { LogoTile } from '../logo-tile/logo-tile';
import { Text } from '../text/text';

export type MiniSiteHeadProps = {
  name: string;
  cover?: string | null;
  logo?: string | null;
};

export type MiniSiteRow = {
  key: string;
  name: string;
  dong?: string | null;
  perk?: string | null;
  marked?: boolean;
};

export type MiniSiteRowsProps = {
  title: string;
  rows: readonly MiniSiteRow[];
};

const COVER = 92;
const TILE = 28;
const ROW = 32;
const DOT = 5;

const useStyles = makeStyles((t) => ({
  cover: {
    height: COVER,
    marginHorizontal: t.space[2],
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
  image: { width: '100%', height: '100%' },
  tile: {
    position: 'absolute',
    left: t.space[4],
    top: COVER - TILE + t.space[3],
  },
  name: {
    marginTop: t.space[4] + t.space[1] / 2,
    marginHorizontal: t.space[3],
  },
  title: {
    marginTop: t.space[3],
    marginBottom: t.space[1],
    marginHorizontal: t.space[3],
  },
  row: {
    height: ROW,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginHorizontal: t.space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.colors.line,
  },
  rowName: { flexShrink: 1 },
  perk: { flexShrink: 0, marginLeft: 'auto' },
  dot: {
    position: 'absolute',
    left: -t.space[2],
    top: (ROW - DOT) / 2,
    width: DOT,
    height: DOT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
}));

export function MiniSiteHead({ name, cover, logo }: MiniSiteHeadProps) {
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = cover && failed !== cover ? cover : null;
  return (
    <View>
      <View style={s.cover}>
        {shown ? (
          <Image
            source={{ uri: shown }}
            resizeMode="cover"
            style={s.image}
            onError={() => setFailed(shown)}
          />
        ) : null}
      </View>
      <LogoTile uri={logo} size={TILE} style={s.tile} />
      <Text
        variant="label"
        weight="strong"
        tone="title"
        numberOfLines={1}
        style={s.name}
      >
        {name}
      </Text>
    </View>
  );
}

export function MiniSiteRows({ title, rows }: MiniSiteRowsProps) {
  const s = useStyles();
  return (
    <View>
      <Text
        variant="caption"
        weight="strong"
        tone="title"
        numberOfLines={1}
        style={s.title}
      >
        {title}
      </Text>
      {rows.map((row) => (
        <View key={row.key} testID={`mini-site-row-${row.key}`} style={s.row}>
          {row.marked ? (
            <View testID={`mini-site-mark-${row.key}`} style={s.dot} />
          ) : null}
          <Text
            variant="micro"
            tone="title"
            numberOfLines={1}
            style={s.rowName}
          >
            {row.name}
          </Text>
          {row.dong ? (
            <Text variant="micro" tone="muted" numberOfLines={1}>
              {row.dong}
            </Text>
          ) : null}
          {row.perk ? (
            <Text
              variant="micro"
              tone="secondary"
              weight="medium"
              numberOfLines={1}
              style={s.perk}
            >
              {row.perk}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}
