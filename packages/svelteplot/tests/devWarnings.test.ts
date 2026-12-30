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
function warnings(mark: 'dot' | 'line' | 'bar', markArgs: object, plotArgs: object = {}) {
    const { container } = render(DevWarningsTest, { props: { mark, markArgs, plotArgs } as any });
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
