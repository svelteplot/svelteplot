/** the rows' original array, and their positions in it if the order has changed */
type Source = { data: object; indices?: number[] };

/**
 * Marks often index or sort their data before passing it on, which creates a
 * new array. We remember which array the rows came from, so that automatic
 * faceting can still tell that a mark uses the same data as the plot's facet
 * option.
 */
const sources = new WeakMap<object, Source>();

/**
 * registers `derived` as holding the same rows as `source`, and returns it.
 * If the rows have been reordered, `indices` holds the position in `source`
 * for each row in `derived`.
 */
export function withSource<T extends object>(derived: T, source: object, indices?: number[]): T {
    if (derived !== source) {
        const parent = sources.get(source);
        sources.set(derived, {
            data: parent?.data ?? source,
            indices: parent?.indices
                ? (indices?.map((i) => parent.indices![i]) ?? parent.indices)
                : indices
        });
    }
    return derived;
}

/** returns the array that the rows in `data` originally came from */
export function getSource<T extends object>(data: T): object {
    return sources.get(data)?.data ?? data;
}

/** returns the original position of the row that is now at `index` in `data` */
export function getSourceIndex(data: object, index: number): number {
    return sources.get(data)?.indices?.[index] ?? index;
}
