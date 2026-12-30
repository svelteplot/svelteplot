import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import DevWarningsTest from './devWarnings.test.svelte';
import { findSimilar } from '../src/helpers/devWarnings.js';
import { binX, groupX } from '../src/index.js';

const data = [
    { year: 2020, sales: 10, region: 'North', stock: 0 },
    { year: 2020, sales: 30, region: 'South', stock: 10 },
    { year: 2021, sales: 20, region: 'North', stock: 100 },
    { year: 2021, sales: 15, region: 'South', stock: 1000 }
];

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    warn.mockRestore();
});

/** renders a chart and returns the warnings of svelteplot */
function warnings(
    mark: 'dot' | 'line' | 'bar',
    markArgs: object,
    plotArgs: object = {},
    ruleArgs?: object
) {
    const { container } = render(DevWarningsTest, {
        props: { mark, markArgs, plotArgs, ruleArgs } as any
    });
    const messages = warn.mock.calls
        .map((args: unknown[]) => String(args[0]))
        .filter((m: string) => m.startsWith('[svelteplot]'));
    return { container, messages };
}

describe('missing column warnings', () => {
    it('suggests the column that was probably meant', () => {
        const { messages } = warnings('dot', { data, x: 'yaer', y: 'sales' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('no column "yaer"');
        expect(messages[0]).toContain('Did you mean "year"?');
    });

    it('lists the columns if none is similar', () => {
        const { messages } = warnings('line', { data, x: 'year', y: 'revenue' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('Available columns: year, sales, region, stock.');
    });

    it('checks the stacked channel of bars', () => {
        const { messages } = warnings('bar', { data, x: 'year', y: 'slaes' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('y="slaes"');
        expect(messages[0]).toContain('Did you mean "sales"?');
    });

    it('checks channels with options', () => {
        const { messages } = warnings('dot', {
            data,
            x: 'year',
            y: 'sales',
            r: { value: 'stcok', scale: null }
        });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('Did you mean "stock"?');
    });

    it('warns once in faceted plots', () => {
        const { messages } = warnings('dot', { data, x: 'yaer', y: 'sales', fx: 'region' });
        expect(messages).toHaveLength(1);
    });

    it('warns about color names only if a column is similar', () => {
        expect(warnings('dot', { data, x: 'year', y: 'sales', fill: 'Apple' }).messages).toEqual(
            []
        );
        const { messages } = warnings('dot', { data, x: 'year', y: 'sales', fill: 'regoin' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('Did you mean "region"?');
    });

    it.each([
        ['existing columns', { data, x: 'year', y: 'sales', fill: 'region' }],
        ['CSS colors', { data, x: 'year', y: 'sales', fill: 'red', stroke: 'none' }],
        ['constant accessors', { data, x: () => 'yaer', y: 'sales' }],
        [
            'columns of later rows',
            { data: [{ year: 1 }, { year: 2, sales: 3 }], x: 'year', y: 'sales' }
        ],
        ['symbols', { data, x: 'year', y: 'sales', symbol: 'star' }],
        ['marks without data', { x: 'yaer', y: 1 }],
        ['empty data', { data: [], x: 'yaer', y: 'sales' }],
        [
            'arrays',
            {
                data: [
                    [1, 2],
                    [3, 4]
                ]
            }
        ]
    ])('does not warn about %s', (_, markArgs) => {
        expect(warnings('dot', markArgs).messages).toEqual([]);
    });

    it('does not warn about transformed data', () => {
        expect(
            warnings('bar', groupX({ data, x: 'region' } as any, { y: 'count' })).messages
        ).toEqual([]);
        expect(warnings('dot', binX({ data, x: 'sales' } as any, { y: 'count' })).messages).toEqual(
            []
        );
    });
});

describe('logarithmic scales', () => {
    const y = { type: 'log' };
    const dots = (container: HTMLElement) => container.querySelectorAll('g.dot > path');

    it('leaves out zeros and draws the other values', () => {
        const { container, messages } = warnings('dot', { data, x: 'year', y: 'stock' }, { y });
        expect(dots(container)).toHaveLength(3);
        expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('The y scale is logarithmic');
    });

    it('supports negative values', () => {
        const negative = data.map((d) => ({ ...d, sales: -d.sales }));
        const { container, messages } = warnings(
            'dot',
            { data: negative, x: 'year', y: 'sales' },
            { y }
        );
        expect(dots(container)).toHaveLength(4);
        expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
        expect(messages).toEqual([]);
    });

    it('does not break if all values are zero', () => {
        const zeros = data.map((d) => ({ ...d, stock: 0 }));
        const { container } = warnings('dot', { data: zeros, x: 'year', y: 'stock' }, { y });
        expect(dots(container)).toHaveLength(0);
        expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
    });

    it('warns about domains that include zero', () => {
        const { messages } = warnings(
            'dot',
            { data, x: 'year', y: 'sales' },
            { y: { type: 'log', domain: [0, 100] } }
        );
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('[0, 100]');
    });

    it('does not warn about positive values', () => {
        const { messages } = warnings('dot', { data, x: 'year', y: 'sales' }, { y });
        expect(messages).toEqual([]);
    });

    it('warns about bars, which start at zero', () => {
        const { messages } = warnings('bar', { data, x: 'region', y: 'sales' }, { y });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('Bars and areas start at zero');
    });
});

describe('mixed types', () => {
    const day = (year: number) => new Date(Date.UTC(year, 0, 1));
    const rows = [2014, 2015, 2016, 2017].map((year, i) => ({
        year,
        date: day(year),
        iso: `${year}-01-01`,
        value: i * 5,
        text: String(i * 5),
        mixed: i === 2 ? 'n/a' : i
    }));
    const dates = { data: rows, x: 'date', y: 'value' };

    it.each([
        ['a year', { x: 2016 }, 'the number 2016', 'new Date("2016-01-01")'],
        ['a year in data', { data: [2016] }, 'the number 2016', 'new Date("2016-01-01")'],
        ['a date string', { x: '2016-01-01' }, 'the text "2016-01-01"', 'new Date("2016-01-01")'],
        ['a timestamp', { x: +day(2016) }, 'the number 1451606400000', 'new Date(1451606400000)']
    ])('warns about %s in a plot with dates', (_, ruleArgs, value, suggestion) => {
        const { messages } = warnings('line', dates, {}, ruleArgs);
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain(`uses dates (line mark), but the ruleX mark has ${value}`);
        expect(messages[0]).toContain(suggestion);
    });

    it('warns about domains of another type', () => {
        const { messages } = warnings('line', dates, { x: { domain: [2014, 2017] } });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('the x domain has the number 2014');
    });

    it('warns about numbers in a bar chart with dates', () => {
        const { messages } = warnings('bar', dates, {}, { x: 2016 });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('uses dates (barY mark)');
    });

    it('warns about text on time scales', () => {
        const { messages } = warnings('line', { ...dates, x: 'iso' }, { x: { type: 'time' } });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('new Date("2014-01-01")');
    });

    it('warns about numbers stored as text', () => {
        const { messages } = warnings('dot', { data: rows, x: 'year', y: 'text' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('numbers stored as text on the y scale');
    });

    it('warns about text between numbers', () => {
        const { messages } = warnings('dot', { data: rows, x: 'year', y: 'mixed' });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('the text "n/a"');
    });

    it('warns if a category is used as number and as text', () => {
        const { messages } = warnings(
            'bar',
            { data: rows, x: 'year', y: 'value' },
            {},
            { x: '2016' }
        );
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain(
            'the number 2016 (barY mark) and the text "2016" (ruleX mark)'
        );
    });

    it('warns only once about a misspelled column', () => {
        const { messages } = warnings('dot', { ...dates, x: 'dtae' }, {}, { x: day(2016) });
        expect(messages).toHaveLength(1);
        expect(messages[0]).toContain('Did you mean "date"?');
    });

    it.each([
        ['matching dates', dates, {}, { x: day(2016) }],
        ['matching numbers', { ...dates, x: 'year' }, {}, { x: 2016 }],
        ['numbers in quotes', { ...dates, x: 'year' }, {}, { x: '2016' }],
        [
            'projections',
            { data: rows, x: 'text', y: 'mixed' },
            { projection: 'equirectangular' },
            undefined
        ],
        ['date strings as categories', { ...dates, x: 'iso' }, {}, { x: '2016-01-01' }],
        [
            'timestamps on time scales',
            { ...dates, x: (d: any) => +d.date },
            { x: { type: 'time' } },
            undefined
        ],
        ['missing values', { ...dates, y: (d: any) => (d.value ? d.value : null) }, {}, undefined]
    ])('does not warn about %s', (_, markArgs, plotArgs, ruleArgs) => {
        expect(warnings('line', markArgs, plotArgs, ruleArgs).messages).toEqual([]);
    });
});

describe('findSimilar', () => {
    it.each([
        ['Bill Length', ['bill_length', 'bill_depth'], 'bill_length'],
        ['yaer', ['month', 'year'], 'year'],
        ['a', ['b'], null],
        ['revenue', ['sales'], null]
    ])('%s', (name, columns, expected) => {
        expect(findSimilar(name, columns)).toBe(expected);
    });
});
