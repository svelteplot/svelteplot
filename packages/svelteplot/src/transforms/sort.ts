import type {
    BaseMarkProps,
    ChannelAccessor,
    ScaledChannelName,
    TransformArg
} from '../types/index.js';
import isDataRecord from '../helpers/isDataRecord.js';
import { resolveChannel } from '../helpers/resolve.js';
import { withSource } from '../helpers/sourceData.js';
import { shuffler } from 'd3-array';
import { randomLcg } from 'd3-random';

export const SORT_KEY = Symbol('sortKey');
export const IS_SORTED = Symbol('isSorted');
type TransformLike<T = Record<string | symbol, any>> = { data: T[] } & Record<string | symbol, any>;

/**
 * input with literal channel names. TransformArg also allows arbitrary channel names, which
 * would keep TypeScript from inferring the parameter types of `sort` functions.
 */
type SortArg<T> = BaseMarkProps<T> & { data: T[] } & Partial<
        Record<ScaledChannelName | 'z', ChannelAccessor<T>>
    >;

/**
 * sorts the data according to the sort channel option; supports channel
 * accessors, comparator functions, and `{channel, order}` objects
 */
export function sort<T>(args: SortArg<T>, options?: { reverse?: boolean }): TransformArg<T>;
export function sort<T, C extends TransformLike<T> = TransformLike<T>>(
    args: C,
    options?: { reverse?: boolean }
): C;
export function sort<T, C extends TransformLike<T> = TransformLike<T>>(
    { data, ...channels }: C,
    options: { reverse?: boolean } = {}
): C {
    if (channels.sort) {
        const { sort } = channels;
        if (
            isDataRecord(sort) &&
            typeof sort.channel === 'string' &&
            sort.channel.charAt(0) === '-'
        ) {
            sort.channel = sort.channel.substring(1);
            sort.order = 'descending';
        }
        // if sort is a function that does not take exactly one argument, we treat it
        // as comparator function, as you would pass to array.sort
        const isComparator = typeof channels.sort === 'function' && channels.sort.length !== 1;
        const compare = sort as (a: T, b: T) => number;
        const direction =
            options.reverse || (isDataRecord(sort) && sort?.order === 'descending') ? -1 : 1;
        // sort data
        const sorted = isComparator
            ? data
                  .map((datum, index) => ({ datum, index }))
                  .toSorted((a, b) => compare(a.datum, b.datum))
            : data
                  .map((datum, index) => ({
                      datum,
                      index,
                      [SORT_KEY]: resolveChannel(
                          'sort',
                          datum as any,
                          { ...channels, sort } as any
                      ) as number | Date | string
                  }))
                  .map((entry) => ({
                      ...entry,
                      [SORT_KEY]:
                          typeof entry[SORT_KEY] === 'number' && !Number.isFinite(entry[SORT_KEY])
                              ? Number.POSITIVE_INFINITY
                              : entry[SORT_KEY]
                  }))
                  .toSorted(
                      (a, b) =>
                          (typeof a[SORT_KEY] === 'string' && typeof b[SORT_KEY] === 'string'
                              ? a[SORT_KEY].localeCompare(b[SORT_KEY])
                              : a[SORT_KEY] > b[SORT_KEY]
                                ? 1
                                : a[SORT_KEY] < b[SORT_KEY]
                                  ? -1
                                  : 0) * direction
                  );
        return {
            data: withSource(
                sorted.map((entry) => entry.datum),
                data,
                sorted.map((entry) => entry.index)
            ),
            ...channels,
            [IS_SORTED]: sort,
            // set the sort channel to null to disable the implicit alphabetical
            // ordering of ordinal domains, and also to avoid double sorting in case
            // this transform is used "outside" a mark
            sort: null
        } as unknown as C;
    }
    return {
        data,
        ...channels
    } as unknown as C;
}

/**
 * shuffles the data row order
 */
export function shuffle<T>(
    { data, ...channels }: TransformArg<T>,
    options: { seed?: number } = {}
): TransformArg<T> {
    const random = randomLcg(options.seed);
    const shuffle = shuffler(random);
    return {
        data: shuffle([...data]),
        ...channels,
        // set the sort channel to null to disable the implicit
        // alphabetical ordering of ordinal domains
        sort: null,
        [IS_SORTED]: true
    } as unknown as TransformArg<T>;
}

/**
 * reverses the data row order
 */
export function reverse<T>({ data, ...channels }: TransformArg<T>): TransformArg<T> {
    return {
        data: data.toReversed(),
        ...channels,
        // set the sort channel to null to disable the implicit
        // alphabetical ordering of ordinal domains
        sort: null,
        [IS_SORTED]: true
    } as unknown as TransformArg<T>;
}
