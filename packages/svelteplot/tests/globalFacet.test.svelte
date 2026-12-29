<script lang="ts">
    import { Plot, Dot, Text } from 'svelteplot';
    import type { ComponentProps } from 'svelte';

    interface Props {
        data: { x: number; y: number; group: string }[];
        dotArgs?: Partial<ComponentProps<typeof Dot>>;
    }

    let { data, dotArgs = {} }: Props = $props();
</script>

<Plot axes={false} width={400} height={300} facet={{ data, x: 'group' }}>
    <Text {data} x="x" y="y" text="group" />
    <Dot {data} x="x" y="y" {...dotArgs as any} />
</Plot>
