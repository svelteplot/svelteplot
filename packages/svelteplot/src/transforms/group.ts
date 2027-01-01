import { groupFacetsAndZ } from '../helpers/group.js';
import { isValid, testFilter } from '../helpers/index.js';
import { reduceOutputs, type OutputReducers } from '../helpers/reduce.js';
import { resolveChannel } from '../helpers/resolve.js';
import type { DataRecord, TransformArg } from '../types/index.js';
import { groups as d3Groups, type ThresholdCountGenerator } from 'd3-array';
import { omit } from '../helpers/index.js';
import { maybeInterval } from '../helpers/autoTicks.js';

type NamedThresholdsGenerator = 'auto' | 'scott' | 'sturges' | 'freedman-diaconis';

type GroupBaseOptions<T = DataRecord> = {
    domain?: [number, number];
    thresholds?: NamedThresholdsGenerator | number | number[] | ThresholdCountGenerator;
    interval?: number | string;
    cumulative?: false | 1 | -1;
    reverse?: boolean;
    /**
     * copy properties from the first element of each group
     */
    copy?: (keyof T)[];
};

type AdditionalOutputChannels<T = DataRecord, Input = Record<string, unknown>> = OutputReducers<
    T,
    'fill' | 'stroke' | 'r' | 'opacity' | 'fillOpacity' | 'strokeOpacity',
    Input
>;

type GroupXOptions<T = DataRecord, Input = Record<string, unknown>> = GroupBaseOptions<T> &
    AdditionalOutputChannels<T, Input> &
    OutputReducers<T, 'y' | 'y1' | 'y2', Input> & { xPropName?: string };

type GroupYOptions<T = DataRecord, Input = Record<string, unknown>> = GroupBaseOptions<T> &
    AdditionalOutputChannels<T, Input> &
    OutputReducers<T, 'x' | 'x1' | 'x2', Input> & { yPropName?: string };

type GroupZOptions<T = DataRecord, Input = Record<string, unknown>> =
    | GroupXOptions<T, Input>
    | GroupYOptions<T, Input>;

/**
 * groups the dataset by x and y channel and optionally reduces the group items
 * to output channels fill, stroke, r, opacity, fillOpacity, or strokeOpacity
 */
export function group<T extends object = DataRecord, Input = Record<string, unknown>>(
    args: TransformArg<T> & Input,
    options: GroupXOptions<T, Input> = {}
): TransformArg<DataRecord> {
    const { data, ...channels } = args as unknown as TransformArg<DataRecord>;
    if (channels.x == null || channels.y == null)
        throw new Error('you must provide an x and y channel to group on');
    // group by x or y
    const groups = d3Groups(
        data.filter((d: DataRecord) => testFilter(d, channels)),
        (d: DataRecord) => resolveChannel('x', d, channels),
        (d: DataRecord) => resolveChannel('y', d, channels)
    );
    const newData: DataRecord[] = [];
    const xChannel = typeof channels.x === 'string' ? channels.x : '__x';
    const yChannel = typeof channels.y === 'string' ? channels.y : '__y';
    let newChannels = omit({ ...channels, x: xChannel, y: yChannel }, 'filter');

    const outputs = ['fill', 'stroke', 'r', 'opacity', 'fillOpacity', 'strokeOpacity'];

    groups.forEach(([xGroupKey, xGroups]) => {
        xGroups.forEach(([yGroupKey, items]) => {
            const baseRecord: DataRecord = { [xChannel]: xGroupKey, [yChannel]: yGroupKey }; // dim === 'z' ? {} : { [`__${dim}`]: groupKey };
            // copy properties from first item of each group
            options.copy?.forEach((prop) => {
                baseRecord[prop as string] = (items as DataRecord[])[0][prop as string];
            });
            const newGroupChannels = groupFacetsAndZ(
                items as DataRecord[],
                channels,
                (items, itemGroupProps) => {
                    const item = { ...baseRecord, ...itemGroupProps } as DataRecord;
                    reduceOutputs(
                        item,
                        items as DataRecord[],
                        options as any,
                        outputs as any,
                        channels as any,
                        newChannels as any
                    );
                    newData.push(item);
                }
            );
            newChannels = { ...newChannels, ...newGroupChannels };
        });
    });
    return { data: newData, ...newChannels };
}

/**
 * groups the dataset by the x channel and optionally reduces the group items
 * to output channels y, y1, y2, fill, stroke, r, opacity, fillOpacity, or strokeOpacity
 */
export function groupX<T extends object = DataRecord, Input = Record<string, unknown>>(
    input: TransformArg<T> & Input,
    options: GroupXOptions<T, Input> = {}
): TransformArg<DataRecord> {
    return groupXYZ('x', input as any, options as any);
}

/**
 * groups the dataset by the y channel and optionally reduces the group items
 * to output channels x, x1, x2, fill, stroke, r, opacity, fillOpacity, or strokeOpacity
 */
export function groupY<T extends object = DataRecord, Input = Record<string, unknown>>(
    input: TransformArg<T> & Input,
    options: GroupYOptions<T, Input> = {}
): TransformArg<DataRecord> {
    return groupXYZ('y', input as any, options as any);
}

/**
 * groups the dataset by the z channel and optionally reduces the group items
 * to output channels x, x1, x2, y, y1, y2, fill, stroke, r, opacity, fillOpacity,
 * or strokeOpacity
 */
export function groupZ<T extends object = DataRecord, Input = Record<string, unknown>>(
    input: TransformArg<T> & Input,
    options: GroupZOptions<T, Input> = {}
): TransformArg<DataRecord> {
    return groupXYZ('z', input as any, options as any);
}

const groupDimRaw = Symbol('groupDimRaw');

function groupXYZ(
    dim: 'x' | 'y' | 'z',
    { data, ...channels }: TransformArg<DataRecord>,
    options: GroupXOptions | GroupYOptions = {}
) {
    // console.log({ dim, data, channels, options });
    if (
        (dim === 'z'
            ? channels.z || channels.fill || channels.stroke || channels.fx || channels.fy
            : channels[dim]) == null
    )
        throw new Error('you must provide a channel to group on ' + dim);

    const propName =
        (options as any)[`${dim}PropName`] != null
            ? (options as any)[`${dim}PropName`]
            : typeof channels[dim] === 'string' && !options.interval
              ? channels[dim]
              : `__${dim}`;
    const interval = options.interval ? maybeInterval(options.interval) : null;

    // group by x or y
    const groups =
        dim === 'z'
            ? ([[null, data]] as [null, DataRecord[]][])
            : d3Groups(
                  data
                      .filter((d: DataRecord) => testFilter(d, channels))
                      .map((d: DataRecord) => ({
                          ...d,
                          [groupDimRaw]: resolveChannel(dim, d, channels)
                      }))
                      .filter((d) => isValid(d[groupDimRaw])),
                  (d) => {
                      return interval ? (interval as any).floor(d[groupDimRaw]) : d[groupDimRaw];
                  }
              );
    const newData: DataRecord[] = [];
    let newChannels = omit({ ...channels }, 'filter');
    if (dim !== 'z') newChannels[dim] = propName;

    const outputs = [
        ...(dim === 'x'
            ? ['y', 'y1', 'y2']
            : dim === 'y'
              ? ['x', 'x1', 'x2']
              : ['x', 'x1', 'x2', 'y', 'y1', 'y2']),
        'fill',
        'stroke',
        'r',
        'opacity',
        'fillOpacity',
        'strokeOpacity'
    ];

    groups.forEach(([groupKey, items]: [any, any]) => {
        const baseRecord: DataRecord = dim === 'z' ? {} : { [propName]: groupKey };
        const newGroupChannels = groupFacetsAndZ(
            items as DataRecord[],
            channels,
            (items, itemGroupProps) => {
                const copiedProps: DataRecord = {};
                // copy properties from first item of each group
                options.copy?.forEach((prop) => {
                    copiedProps[prop] = items[0][prop];
                });
                const item = { ...baseRecord, ...copiedProps, ...itemGroupProps } as DataRecord;
                reduceOutputs(
                    item,
                    items as DataRecord[],
                    options as any,
                    outputs as any,
                    channels as any,
                    newChannels as any
                );
                newData.push(item);
            }
        );
        newChannels = { ...newChannels, ...newGroupChannels };
    });
    return { data: newData, ...newChannels };
}
