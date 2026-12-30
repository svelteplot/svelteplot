<script lang="ts">
    import { Dot, Line, BarY, Plot } from 'svelteplot';
    import type { ComponentProps } from 'svelte';

    interface Props {
        mark: 'dot' | 'line' | 'bar';
        plotArgs?: ComponentProps<typeof Plot>;
        markArgs: Record<string, any>;
    }

    let { mark, plotArgs = {}, markArgs }: Props = $props();

    const Mark = $derived({ dot: Dot, line: Line, bar: BarY }[mark] as any);
</script>

<Plot width={200} height={200} {...plotArgs}>
    <Mark {...markArgs} />
</Plot>
