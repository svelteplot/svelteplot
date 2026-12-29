import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import GlobalFacetTest from './globalFacet.test.svelte';

const data = [
    { x: 1, y: 1, group: 'A' },
    { x: 2, y: 2, group: 'A' },
    { x: 3, y: 3, group: 'A' },
    { x: 4, y: 4, group: 'B' }
];

function perFacet(dotArgs = {}, selector = 'g.dot > path') {
    const { container } = render(GlobalFacetTest, { props: { data, dotArgs } });
    return Array.from(container.querySelectorAll('g.facet')).map(
        (facet) => facet.querySelectorAll(selector).length
    );
}

describe('global facet option', () => {
    it('facets marks that use the same data', () => {
        expect(perFacet()).toEqual([3, 1]);
    });

    it('facets marks that sort their data internally', () => {
        expect(perFacet({ r: 4 })).toEqual([3, 1]);
    });

    it('facets marks that index their data internally', () => {
        expect(perFacet({}, 'g.text text, text')).toEqual([3, 1]);
    });

    it('uses the original row index for facet accessors when a mark is sorted', () => {
        const { container } = render(GlobalFacetTest, {
            props: {
                data,
                facet: (_: any, i: number) => (i === 0 ? 'first' : 'rest'),
                textArgs: { text: 'x', sort: { channel: '-x' } },
                dotArgs: { sort: { channel: '-x' } }
            }
        });
        const texts = Array.from(container.querySelectorAll('g.facet')).map((facet) =>
            Array.from(facet.querySelectorAll('text'), (el) => el.textContent?.trim())
        );
        expect(texts).toEqual([['1'], ['4', '3', '2']]);
        const dots = Array.from(container.querySelectorAll('g.facet')).map(
            (facet) => facet.querySelectorAll('g.dot > path').length
        );
        expect(dots).toEqual([1, 3]);
    });

    it('facets marks that use an array of raw values', () => {
        const { container } = render(GlobalFacetTest, {
            props: {
                data: [1, 2, 3, 4],
                facet: (d: number) => (d < 4 ? 'A' : 'B'),
                textArgs: { x: (d: any) => d, y: 0, text: (d: any) => String(d) },
                dotArgs: { x: (d: any) => d, y: 0 }
            }
        });
        const counts = Array.from(container.querySelectorAll('g.facet')).map(
            (facet) => facet.querySelectorAll('text').length
        );
        expect(counts).toEqual([3, 1]);
    });

    it('repeats marks with other data or facet="exclude" in every panel', () => {
        expect(perFacet({ data: [...data] })).toEqual([4, 4]);
        expect(perFacet({ facet: 'exclude' })).toEqual([4, 4]);
    });
});
