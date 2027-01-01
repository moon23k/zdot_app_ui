import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { sample } from '../../__stories__/helpers';
import {
  FolderInputGlyph,
  ShareGlyph,
  TrashGlyph,
} from '../../internal/glyphs';
import { makeStyles } from '../../utils/styles';
import { SelectionBar } from '../selection-bar/selection-bar';
import { ArchiveFolders, type ArchiveFolder } from './archive-folders';
import {
  ArchiveGrid,
  type ArchiveGridItem,
  type ArchiveGridLead,
} from './archive-grid';

const useStyles = makeStyles((t) => ({
  root: { width: 390, backgroundColor: t.colors.surface },
}));

const items: ArchiveGridItem[] = [
  { key: 'g1', uri: sample(1060).uri, ratio: 1.5, mark: 'generate' },
  { key: 'u1', uri: sample(1080).uri, ratio: 0.67 },
  { key: 'l1', uri: sample(42).uri, logo: true, locked: true },
  { key: 'e1', uri: sample(30).uri, ratio: 0.8, mark: 'edit' },
  { key: 'u2', uri: sample(225).uri, ratio: 1 },
  { key: 'u3', uri: sample(63).uri, ratio: 1.33 },
  { key: 'u4', uri: sample(102).uri, ratio: 0.75 },
  { key: 'u5', uri: sample(292).uri, ratio: 1.5 },
];

const folders: ArchiveFolder[] = [
  {
    key: 'upload',
    name: '업로드',
    count: '64장',
    covers: [sample(1080).uri, sample(225).uri, sample(63).uri],
  },
  {
    key: 'generate',
    name: 'AI 생성',
    count: '32장',
    covers: [sample(1060).uri, sample(431).uri],
  },
  {
    key: 'logo',
    name: '로고',
    count: '2장',
    covers: [sample(42).uri],
    logo: true,
  },
  { key: 'fall', name: '가을 메뉴', count: '0장', covers: [] },
];

function Demo({
  selecting,
  ordered,
  lead,
}: {
  selecting?: boolean;
  ordered?: boolean;
  lead?: ArchiveGridLead;
}) {
  const s = useStyles();
  const [selected, setSelected] = useState<string[]>(['u1', 'e1']);
  const toggle = (key: string) =>
    setSelected((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
    );
  return (
    <View style={s.root}>
      <ArchiveGrid
        items={items}
        onPress={selecting ? toggle : () => {}}
        selecting={selecting}
        selected={selected}
        ordered={ordered}
        lead={lead}
      />
      {selecting ? (
        <SelectionBar
          count={selected.length}
          onClear={() => setSelected([])}
          actions={[
            { label: '공유', icon: ShareGlyph, onPress: () => {} },
            { label: '이동', icon: FolderInputGlyph, onPress: () => {} },
            {
              label: '삭제',
              icon: TrashGlyph,
              tone: 'danger',
              onPress: () => {},
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const meta = {
  title: 'Blocks/ArchiveGrid',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Selecting: StoryObj<typeof meta> = { args: { selecting: true } };

export const Picking: StoryObj<typeof meta> = {
  args: {
    selecting: true,
    ordered: true,
    lead: { label: '사진첩', onPress: () => {} },
  },
};

function FoldersDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <ArchiveFolders
        folders={folders}
        onPress={() => {}}
        onCreate={() => {}}
      />
    </View>
  );
}

export const Folders: StoryObj<typeof meta> = { render: () => <FoldersDemo /> };

function LoadingDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <ArchiveGrid loading />
      <ArchiveFolders loading />
    </View>
  );
}

export const Loading: StoryObj<typeof meta> = { render: () => <LoadingDemo /> };

function EmptyDemo() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <ArchiveGrid
        items={[]}
        onPress={() => {}}
        empty={{ title: '사진이 없어요' }}
      />
    </View>
  );
}

export const Empty: StoryObj<typeof meta> = { render: () => <EmptyDemo /> };
