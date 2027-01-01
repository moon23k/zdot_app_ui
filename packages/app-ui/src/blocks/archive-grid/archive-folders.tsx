import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { PhotoCaption } from '../../components/photo/photo-pieces';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { FolderGlyph, FolderPlusGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ArchiveFolder = {
  key: string;
  name: string;
  count: string;
  covers: readonly string[];
  logo?: boolean;
};

export type ArchiveFoldersProps = {
  folders: readonly ArchiveFolder[];
  onPress: (key: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export type ArchiveFoldersLoadingProps = {
  loading: true;
  count?: number;
  style?: StyleProp<ViewStyle>;
};

const COLUMNS = 2;
const COVER = 4 / 3;
const LOADING = 4;
const LOGO = '64%';
const PART = (2 / 3) * COVER;

const useStyles = makeStyles((t) => ({
  grid: {
    gap: t.space[4],
    paddingHorizontal: t.space[3],
    paddingTop: t.space[3],
    paddingBottom: t.space[5],
  },
  row: { flexDirection: 'row', gap: t.space[2] },
  folder: { flex: 1, gap: t.space[2] },
  cover: {
    width: '100%',
    aspectRatio: COVER,
    flexDirection: 'row',
    gap: t.lineWidth.selected,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
  },
  big: { flex: 2 },
  side: { flex: 1, gap: t.lineWidth.selected },
  cell: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  logoCell: { backgroundColor: t.colors.background },
  logoLead: { paddingBottom: t.space[12] },
  plain: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  fill: { width: '100%', height: '100%' },
  logoMark: { width: LOGO, height: LOGO },
  empty: {
    width: '100%',
    aspectRatio: COVER,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  create: {
    width: '100%',
    aspectRatio: COVER,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.focus,
    borderStyle: 'dashed',
    borderColor: t.colors.line,
  },
  count: { fontVariant: ['tabular-nums'] },
}));

function isLoading(
  props: ArchiveFoldersProps | ArchiveFoldersLoadingProps
): props is ArchiveFoldersLoadingProps {
  return 'loading' in props && props.loading === true;
}

function rows(cells: readonly ReactNode[]): ReactNode[][] {
  const out: ReactNode[][] = [];
  for (let i = 0; i < cells.length; i += COLUMNS) {
    out.push(cells.slice(i, i + COLUMNS));
  }
  return out;
}

function Cover({ folder }: { folder: ArchiveFolder }) {
  const t = useTheme();
  const s = useStyles();
  const [first, ...rest] = folder.covers;
  const plain = !first || !!folder.logo;
  const caption = (
    <PhotoCaption text={folder.name} tone={plain ? 'plain' : 'photo'}>
      <Text
        variant="caption"
        tone={plain ? 'muted' : 'default'}
        numberOfLines={1}
        style={s.count}
      >
        {folder.count}
      </Text>
    </PhotoCaption>
  );
  if (!first) {
    return (
      <View style={s.empty}>
        <FolderGlyph color={t.icon.muted} size={t.iconSize.lg} />
        <View style={s.plain}>{caption}</View>
      </View>
    );
  }
  const ratio = rest.length ? PART : COVER;
  const cell = (uri: string | undefined, key: string) => (
    <View
      key={key}
      style={[
        s.cell,
        folder.logo && s.logoCell,
        folder.logo && key === 'a' && s.logoLead,
      ]}
    >
      {uri ? (
        <Photo
          source={{ uri }}
          seed={`${folder.key}-${key}`}
          radius={0}
          resizeMode={folder.logo ? 'contain' : 'cover'}
          aspectRatio={folder.logo ? 1 : ratio}
          bottomBar={key === 'a' && !plain ? caption : undefined}
          style={folder.logo ? s.logoMark : s.fill}
        />
      ) : null}
      {key === 'a' && plain ? <View style={s.plain}>{caption}</View> : null}
    </View>
  );
  return (
    <View style={s.cover}>
      <View style={s.big}>{cell(first, 'a')}</View>
      {rest.length ? (
        <View style={s.side}>
          {cell(rest[0], 'b')}
          {cell(rest[1], 'c')}
        </View>
      ) : null}
    </View>
  );
}

export function ArchiveFolders(
  props: ArchiveFoldersProps | ArchiveFoldersLoadingProps
) {
  const t = useTheme();
  const s = useStyles();

  const grid = (
    cells: ReactNode[],
    testID?: string,
    style?: StyleProp<ViewStyle>
  ) => (
    <View testID={testID} style={[s.grid, style]}>
      {rows(cells).map((row, i) => (
        <View key={i} style={s.row}>
          {row}
          {row.length < COLUMNS ? <View style={s.folder} /> : null}
        </View>
      ))}
    </View>
  );

  if (isLoading(props)) {
    return grid(
      Array.from({ length: props.count ?? LOADING }, (_, i) => (
        <View key={i} style={s.folder}>
          <Skeleton width="100%" aspectRatio={COVER} radius={t.radius.lg} />
        </View>
      )),
      undefined,
      props.style
    );
  }

  const { folders, onPress, onCreate, createLabel = '새 앨범', style } = props;
  const cells: ReactNode[] = folders.map((folder) => (
    <PressableBase
      key={folder.key}
      onPress={() => onPress(folder.key)}
      feedback="small"
      accessibilityRole="button"
      accessibilityLabel={`${folder.name} ${folder.count}`}
      style={s.folder}
    >
      <Cover folder={folder} />
    </PressableBase>
  ));
  if (onCreate) {
    cells.push(
      <PressableBase
        key="create"
        onPress={onCreate}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={createLabel}
        style={s.folder}
      >
        <View style={s.create}>
          <FolderPlusGlyph color={t.icon.muted} size={t.iconSize.lg} />
        </View>
      </PressableBase>
    );
  }
  return grid(cells, 'archive-folders', style);
}
