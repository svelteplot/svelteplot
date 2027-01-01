// Type-level tests, checked by `pnpm check` and never executed. An unused
// `@ts-expect-error` is an error, so these fail when row types get lost again.
import type { ComponentProps } from 'svelte';
import type { DataRecord } from '../src/types/index.js';
import type AreaY from '../src/marks/AreaY.svelte';
import type Line from '../src/marks/Line.svelte';
import type Rect from '../src/marks/Rect.svelte';
import * as t from '../src/transforms/index.js';

type Equal<A, B> =
    (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false;
declare function expectType<Expected>(): <Actual>(
    value: Actual,
    ...mismatch: Equal<Actual, Expected> extends true ? [] : [never]
) => number;

// interfaces have no implicit index signature, unlike type aliases
interface Row {
    date: Date;
    price: number;
    kind: string;
}
type RowAlias = { date: Date; price: number; kind: string };

declare const data: Row[];
declare const aliasData: RowAlias[];
declare const anyData: any;
declare const tuples: [number, number][];

const isRow = expectType<Row>();
const isRows = expectType<Row[]>();
const isValues = expectType<import('../src/types/index.js').RawValue[]>();
const isRecords = expectType<DataRecord[]>();

// accessors receive the row type, and transforms that keep the rows return it
isRows(t.filter({ data, x: (d) => isRow(d) }).data);
isRows(t.sort({ data, x: (d) => isRow(d) }).data);
isRows(t.shuffle({ data, x: (d) => isRow(d) }).data);
isRows(t.reverse({ data, x: (d) => isRow(d) }).data);
isRows(t.select({ data, x: (d) => isRow(d) }, 'first').data);
isRows(t.selectLast({ data, x: (d) => isRow(d) }).data);
isRows(t.selectMaxY({ data, y: (d) => isRow(d) }).data);
isRows(t.shiftX({ data, x: (d) => isRow(d) }, '1 day').data);
isRows(t.shiftY({ data, y: (d) => isRow(d) }, 1).data);
isRows(t.windowX({ data, x: (d) => isRow(d) }, { k: 3 }).data);
isRows(t.windowY({ data, y: (d) => isRow(d) }, { k: 3 }).data);
isRows(t.mapY({ data, y: (d) => isRow(d) }, 'rank').data);
isRows(t.normalizeY({ data, y: (d) => isRow(d) }, 'first').data);
isRows(t.stackY({ data, y: (d) => isRow(d) }).data);
isRows(t.jitterX({ data, x: (d) => isRow(d) }, { type: 'uniform' }).data);
isRows(t.renameChannels({ data, x: (d) => isRow(d) }, { x: 'x1' }).data);
isRows(t.replaceChannels({ data, x: (d) => isRow(d) }, { x: ['x1', 'x2'] }).data);

// transforms that compute new rows return generic records
isRecords(t.bin({ data, x: (d) => isRow(d), y: 'price' }, { r: 'count' }).data);
isRecords(t.binX({ data, x: (d) => isRow(d) }, { y: 'count' }).data);
isRecords(t.binY({ data, y: (d) => isRow(d) }, { x: 'count' }).data);
isRecords(t.group({ data, x: (d) => isRow(d), y: 'kind' }, { r: 'count' }).data);
isRecords(t.groupX({ data, x: (d) => isRow(d) }, { y: 'count' }).data);
isRecords(t.groupY({ data, y: (d) => isRow(d) }, { x: 'count' }).data);
isRecords(t.groupZ({ data, z: (d) => isRow(d) }, { x: 'mean' }).data);
isRecords(t.densityX({ data, x: (d) => isRow(d) }, {}).data);
isRecords(t.mapX({ data: [1, 2, 3], x: (d) => d }, 'cumsum').data);
isRecords(t.shiftX({ data: [new Date()], x: (d) => d }, '1 day').data);
isRecords(t.selectMaxX({ data: tuples, x: (d) => d[0] }).data);
expectType<[number, number][]>()(t.selectLast({ data: tuples, x: (d) => d[0] }).data);
isRecords(t.shiftX({ data: tuples, x: (d) => d[0] }, 1).data);
isRecords(t.windowY({ data: tuples, y: (d) => d[1] }, { k: 3 }).data);
isRecords(t.bollingerY({ data, y: (d) => isRow(d) }).data);

// `sort` takes accessors and comparators
t.sort({ data, sort: (d) => isRow(d) });
t.sort({ data, sort: (a, b) => isRow(a) - isRow(b) });
t.sort({ data, sort: { channel: 'x', order: 'descending' } });

// reducers receive rows, or the channel's values if the channel is mapped in the input
t.groupX({ data, x: 'kind' }, { y: (g) => isRows(g) });
t.groupX({ data, x: 'kind', y: 'price' }, { y: (g) => isValues(g), r: (g) => isRows(g) });
t.binX({ data, x: (d) => d.price, y: 'price' }, { y: (g) => isValues(g), r: (g) => isRows(g) });
t.groupZ({ data, z: 'kind', x: 'price' }, { x: (g) => isValues(g) });
t.groupX({ data, x: 'kind', y: undefined }, { y: (g) => isRows(g) });
t.groupX({ data, x: 'kind', y: null }, { y: (g) => isRows(g) });
// ...or `any[]` if that isn't known statically
declare const maybeField: 'price' | undefined;
const isUnknown = expectType<any[]>();
t.groupX({ data, x: 'kind', y: maybeField }, { y: (g) => isUnknown(g) });
t.binX<Row>({ data, x: 'price', y: 'price' }, { y: (g) => isUnknown(g) });
t.binX(t.filter({ data, x: 'price' }), { y: (g) => isUnknown(g) });

// type aliases, untyped data and chaining
t.binX({ data: aliasData, x: (d) => d.price }, { y: 'count' });
t.binX({ data: anyData, x: (d) => d.anything }, { y: 'count' });
t.stackY(t.binX({ data, x: 'price', fill: 'kind' }, { y: 'count' }));
t.selectLast(t.windowY(t.filter({ data, x: 'date', y: 'price' }), { k: 3 }));
t.groupX({ data, x: 'kind' }, { copy: ['price'], y: 'count' });

// mark props pass through transforms, and the row type is inferred from `data` only
isRows(t.windowY({ data, y: 'price', onclick: (_event: Event) => {} }, { k: 3 }).data);
isRows(t.filter({ data, onclick: (_event, d) => void isRow(d) }).data);
isRows(t.reverse({ data, sort: (a: Row, b: Row) => a.price - b.price }).data);

// @ts-expect-error unknown field in an accessor
t.binX({ data, x: (d) => d.pricee }, { y: 'count' });
// @ts-expect-error unknown field in a sort accessor
t.sort({ data, sort: (d) => d.pricee });
// @ts-expect-error unknown field in copy
t.groupX({ data, x: 'kind' }, { copy: ['pricee'] });
// @ts-expect-error unknown reducer name
t.binX({ data, x: 'price' }, { y: 'cuont' });

// marks accept rows typed with an interface
type Accepts<Props, D> = D extends NonNullable<Props[keyof Props & 'data']> ? true : false;
type AssertTrue<T extends true> = T;
type _Line = AssertTrue<Accepts<ComponentProps<typeof Line>, Row[]>>;
type _Rect = AssertTrue<Accepts<ComponentProps<typeof Rect>, Row[]>>;
type _AreaY = AssertTrue<Accepts<ComponentProps<typeof AreaY>, Row[]>>;

// areas resolve `sort` once per group, so they take accessors but not comparators
type AreaYSort = ComponentProps<typeof AreaY>['sort'];
const _areaAccessor: AreaYSort = (d) => d;
// @ts-expect-error the second parameter is an index, not a row
const _areaComparator: AreaYSort = (a, b) => b.price;
