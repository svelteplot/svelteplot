/**
 * Marks often index or sort their data before passing it on, which creates a
 * new array. We remember which array the rows came from, so that automatic
 * faceting can still tell that a mark uses the same data as the plot's facet
 * option.
 */
const sources = new WeakMap<object, object>();

/** registers `derived` as holding the same rows as `source`, and returns it */
export function withSource<T extends object>(derived: T, source: object): T {
    if (derived !== source) sources.set(derived, getSource(source));
    return derived;
}

/** returns the array that the rows in `data` originally came from */
export function getSource<T extends object>(data: T): object {
    return sources.get(data) ?? data;
}
