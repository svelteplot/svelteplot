<!--
    @component
    Helper component for paths with markers and optional text along the path.
-->
<script lang="ts" generics="Datum extends Record<string | symbol, any>">
    import Marker, { type MarkerShape } from './Marker.svelte';
    import { isSnippet, randomId } from '../../helpers/index.js';
    import { resolveProp } from '../../helpers/resolve.js';
    import type {
        BaseMarkProps,
        ConstantAccessor,
        DataRecord,
        Mark,
        PlotScales
    } from 'svelteplot/types/index.js';
    import { addEventHandlers } from './events.js';
    import { usePlot } from 'svelteplot/hooks/usePlot.svelte.js';

    type MarkerPathProps = BaseMarkProps<Datum> & {
        /**
         * the datum associated with this path, usually the first
         * element of the data array group
         */
        datum: Datum;
        /**
         * the marker shape to use at the start of the path, defaults to
         * circle
         */
        markerStart?: boolean | MarkerShape;
        /**
         * the marker shape to use at the middle of the path, defaults to circle
         */
        markerMid?: boolean | MarkerShape;
        /**
         * the marker shape to use at the end of the path, defaults to circle
         */
        markerEnd?: boolean | MarkerShape;
        /**
         * shorthand for setting all markers
         */
        marker?: boolean | MarkerShape;
        /**
         * scale factor for marker size, relative to the line stroke width
         */
        markerScale?: ConstantAccessor<number>;
        /**
         * path string
         */
        d: string;
        dInv?: string;
        style: string;
        startOffset: string;
        textStyle: string;
        textStyleClass?: string | null;
        text: string;
        transform: string;
        color: string;
        strokeWidth: ConstantAccessor<number>;
        mark: Mark<BaseMarkProps<Datum>>;
        scales: PlotScales;
    };

    let {
        datum,
        markerStart,
        markerMid,
        markerEnd,
        marker,
        markerScale,
        d,
        dInv,
        style,
        class: className = '',
        textStyleClass = null,
        startOffset,
        textStyle,
        text,
        transform,
        color,
        strokeWidth,
        mark
    }: MarkerPathProps = $props();

    const id = randomId();

    const plot = usePlot();

    const points = $derived(text && d != null ? d.split(/[LMC]/).slice(1) : []);
    const hasPath = $derived(points.length > 0);
    const firstPt = $derived(text && hasPath ? (points.at(0)?.split(',').map(Number) ?? []) : []);
    const lastPt = $derived(text && hasPath ? (points.at(-1)?.split(',').map(Number) ?? []) : []);
    const leftToRight = $derived(text && hasPath ? firstPt[0] < (lastPt.at(-2) ?? 0) : true);

    // use reversed path if the path is not left to right
    const textPath = $derived(!text || leftToRight ? d : dInv);
    const strokeWidth_ = $derived(resolveProp(strokeWidth, datum, 1.4) ?? 1.4);
    const markerScale_ = $derived(resolveProp(markerScale, datum, 1) ?? 1);
</script>

<g
    {transform}
    class={className}
    stroke-width={strokeWidth_}
    {@attach addEventHandlers({
        plot,
        options: mark.options,
        datum: datum
    })}>
    {#each Object.entries( { start: markerStart, mid: markerMid, end: markerEnd, all: marker } ) as [key, markerValue] (key)}
        {@const markerId = `marker-${key === 'all' ? '' : `${key}-`}${id}`}
        {#if isSnippet(markerValue)}
            {@render (markerValue as any)(markerId, color)}
        {:else if markerValue}
            <Marker
                id={markerId}
                shape={markerValue === true
                    ? 'circle'
                    : ((resolveProp(markerValue, datum) ?? 'circle') as MarkerShape)}
                {color}
                markerScale={markerScale_} />
        {/if}
    {/each}
    {#if mark.options.onmouseenter || mark.options.onclick}
        <!-- add invisible path in bg for easier mouse access -->
        <path
            {d}
            style="fill:none;stroke-width: {(strokeWidth_ || 1) +
                10}; stroke: transparent; stroke-opacity:0" />
    {/if}
    <path
        marker-start={markerStart || marker
            ? `url(#marker-${markerStart ? 'start-' : ''}${id})`
            : null}
        marker-mid={markerMid || marker ? `url(#marker-${markerMid ? 'mid-' : ''}${id})` : null}
        marker-end={markerEnd || marker ? `url(#marker-${markerEnd ? 'end-' : ''}${id})` : null}
        {d}
        {style}
        filter={resolveProp(mark.options.svgFilter as any, datum, undefined) as string | undefined}
        {@attach addEventHandlers({
            plot,
            options: mark.options,
            datum: datum
        })} />
    {#if text}
        <!-- since textPath.side is not yet supported, we have to use an invisible
            path in order to keep the text from turning upside down -->
        <path d={textPath} {id} stroke="none" fill="none" />
        <text dy="-3" style={textStyle} class={textStyleClass}>
            <textPath {startOffset} href="#{id}">{text}</textPath>
        </text>
    {/if}
</g>

<style>
    text {
        font-size: 12px;
        paint-order: stroke fill;
    }
</style>
