<script module>
    export const title = 'Faceted barcode';
    export const description =
        'Each vertical tick shows the body mass of one penguin, with a separate panel for each species.';
    export const data = { penguins: '/data/penguins.csv' };
</script>

<script lang="ts">
    import { Plot, RuleX, TickX } from 'svelteplot';
    import type { PenguinsRow } from '../types';

    let { penguins }: { penguins: PenguinsRow[] } =
        $props();
</script>

<Plot y={{ grid: true }} fy={{ axis: 'left' }}>
    <TickX
        data={penguins}
        x="body_mass_g"
        stroke="species"
        fy="species" />
</Plot>
