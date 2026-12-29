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

    it('repeats marks with other data or facet="exclude" in every panel', () => {
        expect(perFacet({ data: [...data] })).toEqual([4, 4]);
        expect(perFacet({ facet: 'exclude' })).toEqual([4, 4]);
    });
});
