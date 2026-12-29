<script lang="ts">
    import { Plot, Dot, Text } from 'svelteplot';
    import type { ComponentProps } from 'svelte';

    interface Props {
        data: { x: number; y: number; group: string }[] | number[];
        facet?: any;
        textArgs?: Partial<ComponentProps<typeof Text>>;
        dotArgs?: Partial<ComponentProps<typeof Dot>>;
    }

    let { data, facet = 'group', textArgs = {}, dotArgs = {} }: Props = $props();
</script>

<Plot axes={false} width={400} height={300} facet={{ data: data as any, x: facet }}>
    <Text {data} x="x" y="y" text="group" {...textArgs as any} />
    <Dot {data} x="x" y="y" {...dotArgs as any} />
</Plot>
