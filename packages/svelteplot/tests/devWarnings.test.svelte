<script lang="ts">
    import { Dot, Line, BarY, Plot, RuleX } from 'svelteplot';
    import type { ComponentProps } from 'svelte';

    interface Props {
        mark: 'dot' | 'line' | 'bar';
        plotArgs?: ComponentProps<typeof Plot>;
        markArgs: Record<string, any>;
        ruleArgs?: Record<string, any>;
    }

    let { mark, plotArgs = {}, markArgs, ruleArgs }: Props = $props();

    const Mark = $derived({ dot: Dot, line: Line, bar: BarY }[mark] as any);
</script>

<Plot width={200} height={200} {...plotArgs}>
    <Mark {...markArgs} />
    {#if ruleArgs}<RuleX {...ruleArgs} />{/if}
</Plot>
