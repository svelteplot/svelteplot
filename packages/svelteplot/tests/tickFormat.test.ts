import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { numericTickFormat } from '../src/helpers/formats.js';
import AxisXTest from './axisX.test.svelte';
import AxisYTest from './axisY.test.svelte';

const labels = (ticks: (number | string)[], options: Intl.NumberFormatOptions = {}) => {
    const format = numericTickFormat(ticks, 'en-US', options);
    return ticks.map((tick) => format(tick as number));
};

const compact = { notation: 'compact' } as const;

describe('numericTickFormat', () => {
    it('adds digits if compact labels would repeat', () => {
        expect(labels([9.5, 10, 10.5, 11], compact)).toEqual(['9.5', '10', '10.5', '11']);
        expect(labels([990_000, 1_000_000, 1_010_000], compact)).toEqual(['990K', '1M', '1.01M']);
    });

    it('adds digits if decimal labels would repeat', () => {
        expect(labels([1.0001, 1.0002, 1.0003])).toEqual(['1.0001', '1.0002', '1.0003']);
    });

    it('includes numeric strings when checking for repeated labels', () => {
        expect(labels(['1.0001', '1.0002', '1.0003'])).toEqual(['1.0001', '1.0002', '1.0003']);
        expect(labels([1, '1', '1.0001'])).toEqual(['1', '1', '1.0001']);
    });

    it('uses significant digits for values smaller than 12 fractional digits', () => {
        expect(labels([1e-13, 2e-13, 3e-13])).toEqual([
            '0.0000000000001',
            '0.0000000000002',
            '0.0000000000003'
        ]);
        expect(labels([1e-15, 2e-15], { style: 'percent' })).toEqual([
            '0.0000000000001%',
            '0.0000000000002%'
        ]);
    });

    it('keeps the precision of larger values next to tiny ones', () => {
        expect(labels([1e-13, 2e-13, 1.5])).toEqual(['0.0000000000001', '0.0000000000002', '1.5']);
        expect(labels([1e-13, 2e-13, 1234.567])[2]).toBe('1,234.567');
        expect(labels([1e-15, 2e-15, 0.25], { style: 'percent' })[2]).toBe('25%');
    });

    it('adds digits if percent labels would repeat', () => {
        expect(labels([0.01, 0.015, 0.02], { style: 'percent' })).toEqual(['1%', '1.5%', '2%']);
    });

    it('keeps labels that are already distinct', () => {
        expect(labels([0, 12.5, 25], compact)).toEqual(['0', '13', '25']);
        expect(labels([0, 500, 1000, 1500], compact)).toEqual(['0', '500', '1K', '1.5K']);
    });

    it('keeps a precision set by the user', () => {
        expect(labels([1, 1.2, 2], { maximumFractionDigits: 0 })).toEqual(['1', '1', '2']);
    });

    it('ignores repeated and invalid ticks', () => {
        expect(labels([1, 1, NaN, 2])).toEqual(['1', '1', 'NaN', '2']);
    });
});

describe('axis labels', () => {
    const texts = (container: HTMLElement, axis: string) =>
        Array.from(container.querySelectorAll(`g.axis-${axis} > g.tick text`)).map(
            (d) => d.textContent
        );

    it('does not repeat labels on the y axis', () => {
        const { container } = render(AxisYTest, {
            props: { plotArgs: { height: 400, y: { domain: [9.5, 14.2] } }, axisArgs: {} }
        });
        const result = texts(container, 'y');
        expect(result).toContain('13.5');
        expect(new Set(result).size).toBe(result.length);
    });

    it('does not drop labels on the x axis', () => {
        const { container } = render(AxisXTest, {
            props: { plotArgs: { width: 800, x: { domain: [9.5, 14.2] } }, axisArgs: {} }
        });
        const result = texts(container, 'x');
        expect(result).toContain('13.5');
        expect(result).not.toContain('');
    });

    it('labels custom numeric-string ticks on the x axis', () => {
        const { container } = render(AxisXTest, {
            props: {
                plotArgs: { width: 800, x: { domain: [1, 1.001] } },
                axisArgs: { data: ['1.0001', '1.0002', '1.0003'] }
            }
        });
        expect(texts(container, 'x')).toEqual(['1.0001', '1.0002', '1.0003']);
    });

    it('labels tiny ticks on the y axis', () => {
        const { container } = render(AxisYTest, {
            props: {
                plotArgs: { height: 400, y: { domain: [1e-13, 3e-13] } },
                axisArgs: { data: [1e-13, 2e-13, 3e-13] }
            }
        });
        expect(texts(container, 'y')).toEqual([
            '0.0000000000001',
            '0.0000000000002',
            '0.0000000000003'
        ]);
    });
});
