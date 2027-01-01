import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section } from '../../__stories__/helpers';
import { Phone } from '../../__stories__/phone';
import { ListSection, MenuTemplate } from '../../templates';
import { FormCard } from '../form-card/form-card';
import { ListRow } from '../list-row/list-row';
import { EmptyBody } from './empty-body';
import { ItemState, QueryState, type QuerySource } from './query-state';

type Row = { id: string; name: string };

const rows: Row[] = [
  { id: 'mug', name: '세라믹 머그' },
  { id: 'plate', name: '원형 접시' },
];

const source = (over: Partial<QuerySource<Row[]>>): QuerySource<Row[]> => ({
  data: undefined,
  isError: false,
  isPlaceholderData: false,
  error: null,
  refetch: () => {},
  ...over,
});

function Rows({ query }: { query: QuerySource<Row[]> }) {
  return (
    <FormCard>
      <QueryState query={query}>
        {(data) => data.map((row) => <ListRow key={row.id} title={row.name} />)}
      </QueryState>
    </FormCard>
  );
}

function Demo() {
  return (
    <>
      <Section title="content">
        <Column>
          <Rows query={source({ data: rows })} />
        </Column>
      </Section>
      <Section title="error">
        <Column>
          <Rows query={source({ isError: true })} />
        </Column>
      </Section>
      <Section title="item">
        <Column>
          <FormCard>
            <ItemState query={source({ data: rows })} id="plate">
              {(row) => <ListRow title={row?.name ?? ''} />}
            </ItemState>
          </FormCard>
        </Column>
      </Section>
    </>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/QueryState',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Empty: StoryObj<typeof meta> = {
  render: () => (
    <Section title="empty">
      <Column>
        <FormCard>
          <QueryState
            query={source({ data: [] })}
            empty={{ title: '카테고리가 없어요' }}
            skeleton={
              <>
                <ListRow loading image description />
                <ListRow loading image description />
                <ListRow loading image description />
              </>
            }
          >
            {(data) =>
              data.map((row) => <ListRow key={row.id} title={row.name} />)
            }
          </QueryState>
        </FormCard>
      </Column>
    </Section>
  ),
};

export const EmptyAdd: StoryObj<typeof meta> = {
  render: () => (
    <Section title="empty add">
      <Column>
        <EmptyBody
          add={{ label: '상품 추가', onAdd: () => {}, size: 'photo' }}
        />
      </Column>
    </Section>
  ),
};

export const EmptyScreen: StoryObj<typeof meta> = {
  render: () => (
    <Phone title="카테고리" leading="back">
      <MenuTemplate>
        <QueryState
          query={source({ data: [] })}
          empty={{ title: '카테고리가 없어요' }}
          skeleton={
            <ListSection>
              <FormCard>
                <ListRow loading image description />
                <ListRow loading image description />
                <ListRow loading image description />
              </FormCard>
            </ListSection>
          }
        >
          {(data) =>
            data.map((row) => <ListRow key={row.id} title={row.name} />)
          }
        </QueryState>
      </MenuTemplate>
    </Phone>
  ),
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Section title="loading">
      <Column>
        <Rows query={source({})} />
      </Column>
    </Section>
  ),
};
