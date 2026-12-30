import { CHANNEL_SCALE, STACKED_CHANNELS } from '../constants.js';
import isDataRecord from './isDataRecord.js';
import { resolveProp } from './resolve.js';
import { channelAccessorForScale, isOrdinalScale, looksLikeANumber } from './scales.js';
import { isColorOrNull, isDate, isSymbolOrNull, isTemporalScale } from './typeChecks.js';
import type {
    GenericMarkOptions,
    Mark,
    PlotScales,
    RawValue,
    ResolvedPlotOptions,
    ScaledChannelName,
    ScaleName
} from '../types/index.js';

const shown = new WeakMap<object, Set<string>>();

/**
 * Logs a warning, but only once per plot. Marks are rendered once per facet and
 * scales are recomputed often, so the same problem is usually found many times.
 */
function warnOnce(plot: object, message: string) {
    let messages = shown.get(plot);
    if (!messages) shown.set(plot, (messages = new Set()));
    if (messages.has(message)) return;
    messages.add(message);
    console.warn(`[svelteplot] ${message}`);
}

// Constant strings are common in these channels, e.g. stroke="Apple" to add a line
// to the color legend, so we only warn if the name is similar to an existing column.
const OFTEN_CONSTANT = new Set<ScaleName>(['color', 'symbol', 'fx', 'fy']);

const CSS_KEYWORDS = new Set(['none', 'inherit', 'initial', 'unset', 'revert', 'revert-layer']);

/**
 * Warns about channels that name a column which none of the rows has. Such names
 * are treated as constants, so without a warning the chart is just wrong.
 */
export function warnMissingColumns(
    plot: object,
    markType: string,
    channels: ScaledChannelName[],
    options: Record<string | symbol, any>,
    data: unknown[]
) {
    // the stack transforms replace the original channel, but remember its column
    const accessors = { ...options, ...options[STACKED_CHANNELS] };
    for (const channel of new Set([...channels, ...Object.keys(options[STACKED_CHANNELS] ?? {})])) {
        const option = accessors[channel];
        const name = isDataRecord(option) ? (option as any).value : option;
        const scale = CHANNEL_SCALE[channel as ScaledChannelName];
        if (typeof name !== 'string' || looksLikeANumber(name) || name.startsWith('__')) continue;
        if (scale === 'color' && (isColorOrNull(name) || CSS_KEYWORDS.has(name))) continue;
        if (scale === 'symbol' && isSymbolOrNull(name)) continue;
        if (data.some((row) => isDataRecord(row) && name in row)) continue;

        const columns = getColumns(data);
        if (!columns.length) continue;
        const suggestion = findSimilar(name, columns);
        if (!suggestion && OFTEN_CONSTANT.has(scale)) continue;

        warnOnce(
            plot,
            `The data of the ${markType} mark has no column "${name}", so ${channel}="${name}" is used as a constant. ` +
                (suggestion
                    ? `Did you mean "${suggestion}"?`
                    : `Available columns: ${columns.slice(0, 20).join(', ')}${columns.length > 20 ? ', …' : ''}.`) +
                ` If the constant is intended, use ${channel}={() => ${JSON.stringify(name)}} instead.`
        );
    }
}

/** Warns about values which a logarithmic scale can't show. */
export function warnLogScales(plot: object, scales: PlotScales) {
    for (const [name, scale] of Object.entries(scales)) {
        if (scale?.type !== 'log' && scale?.type !== 'diverging-log') continue;
        const [min, max] = [Math.min, Math.max].map((f) => f(...scale.domain.map(Number)));
        if (min <= 0 && max >= 0) {
            warnOnce(
                plot,
                `The domain [${scale.domain.join(', ')}] of the logarithmic ${name} scale includes zero, so nothing can be drawn. ` +
                    `Use a domain that is entirely positive or entirely negative, or type: 'symlog'.`
            );
        } else if (scale.hasInvalidLogValues) {
            warnOnce(
                plot,
                `The ${name} scale is logarithmic and can't show zero or a mix of positive and negative values. ` +
                    `${max > 0 ? 'Zero and negative' : 'Zero and positive'} values are left out. ` +
                    `Use type: 'symlog' to show them. Bars and areas start at zero by default, so they need an explicit start value.`
            );
        }
    }
}

const CONTINUOUS = new Set(['linear', 'log', 'symlog', 'sqrt', 'pow', 'time', 'utc']);

// enough to notice a wrong type without slowing down plots with a lot of data
const MAX_ROWS = 1000;

type Kind = 'date' | 'number' | 'text';
type Example = { value: RawValue; source: string };

/**
 * Warns if the values on a position scale have different types, for instance
 * <RuleX x={2016} /> in a plot with dates, or if numbers are stored as text.
 */
export function warnMixedTypes(
    plot: object,
    scales: PlotScales,
    marks: Mark<GenericMarkOptions>[],
    plotOptions: ResolvedPlotOptions
) {
    // projections don't use the x and y scales
    if (scales.projection) return;
    for (const name of ['x', 'y'] as const) {
        const { type } = scales[name];
        const isOrdinal = isOrdinalScale(type);
        if (!isOrdinal && !CONTINUOUS.has(type)) continue;

        // the first value of each type, and the first type of each ordinal value
        const examples = new Map<Kind, Example>();
        const ordinals = new Map<string, Example>();
        let duplicate: [Example, Example] | null = null;

        const add = (value: RawValue, source: string) => {
            const kind = getKind(value);
            if (!kind) return;
            const example = { value, source };
            if (!examples.has(kind)) examples.set(kind, example);
            if (isOrdinal && kind !== 'date') {
                const other = ordinals.get(String(value));
                if (!other) ordinals.set(String(value), example);
                else if (typeof other.value !== typeof value) duplicate ??= [other, example];
            }
        };

        const scaleOptions = plotOptions[name] as any;
        for (const mark of marks) {
            // axes and grids get their values from the scale
            if (/^(?:axis|grid)/.test(mark.type)) continue;
            for (const channel of mark.channels) {
                const accessor = channelAccessorForScale(
                    channel,
                    mark,
                    name,
                    plotOptions,
                    scaleOptions
                );
                if (accessor === null) continue;
                const hasColumns = getColumns(mark.data.slice(0, 1)).length > 0;
                for (const datum of mark.data.slice(0, MAX_ROWS)) {
                    const value = resolveProp(accessor as any, datum) as RawValue;
                    // missing columns have their own warning
                    if (hasColumns && typeof value === 'string' && value === accessor) continue;
                    // y="0" is a common way to write y={0}, and works on continuous scales
                    const isNumericProp =
                        !isOrdinal && value === accessor && looksLikeANumber(value as string);
                    add(isNumericProp ? Number(value) : value, `${mark.type} mark`);
                }
            }
        }
        for (const value of scaleOptions?.domain ?? []) add(value, `${name} domain`);

        const { date, number, text } = Object.fromEntries(examples) as Partial<
            Record<Kind, Example>
        >;
        const wrong = date || isTemporalScale(type) ? (text ?? (date && number)) : null;
        if (wrong) {
            const suggestion = suggestDate(wrong.value);
            warnOnce(
                plot,
                `The ${name} scale uses dates${date ? ` (${date.source})` : ''}, but the ${wrong.source} has ${describe(wrong.value)}. ` +
                    `Use the same type everywhere${suggestion ? `, for example ${suggestion}` : ''}.`
            );
        } else if (duplicate) {
            const [a, b] = duplicate as [Example, Example];
            warnOnce(
                plot,
                `The ${name} scale treats ${describe(a.value)} (${a.source}) and ${describe(b.value)} (${b.source}) as different values. ` +
                    `Use the same type everywhere.`
            );
        } else if (text && !isOrdinal) {
            warnOnce(
                plot,
                looksLikeANumber(text.value as string)
                    ? `The ${text.source} has numbers stored as text on the ${name} scale, for example ${JSON.stringify(text.value)}. ` +
                          `They can end up in the wrong place. Convert them to numbers first.`
                    : `The ${name} scale is ${type}, but the ${text.source} has ${describe(text.value)}. ` +
                          `Convert the values to numbers, or use type: 'point' to show them as categories.`
            );
        }
    }
}

function getKind(value: RawValue): Kind | null {
    if (isDate(value)) return 'date';
    if (typeof value === 'number') return Number.isFinite(value) ? 'number' : null;
    return typeof value === 'string' && value !== '' ? 'text' : null;
}

function describe(value: RawValue) {
    return typeof value === 'number' ? `the number ${value}` : `the text ${JSON.stringify(value)}`;
}

/** Code for the date that a number or text probably stands for. */
function suggestDate(value: RawValue): string | null {
    const isYear = /^[12]\d{3}$/.test(String(value));
    if (isYear) return `new Date("${value as number}-01-01")`;
    if (Number.isNaN(new Date(value as string).getTime())) return null;
    return `new Date(${JSON.stringify(value)})`;
}

function getColumns(data: unknown[]): string[] {
    const columns = new Set<string>();
    for (const row of data.slice(0, 100)) {
        if (isDataRecord(row)) for (const key of Object.keys(row)) columns.add(key);
    }
    return [...columns];
}

/** Finds the column that a misspelled name most likely refers to. */
export function findSimilar(name: string, columns: string[]): string | null {
    const normalize = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');
    const target = normalize(name);
    let best: string | null = null;
    let bestDistance = target.length < 3 ? 1 : target.length < 6 ? 2 : 3;
    for (const column of columns) {
        const distance = editDistance(target, normalize(column));
        if (distance < bestDistance) {
            best = column;
            bestDistance = distance;
        }
    }
    return best;
}

/** Number of insertions, deletions, substitutions and swaps of adjacent letters. */
function editDistance(a: string, b: string): number {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            d[i][j] = Math.min(
                d[i - 1][j] + 1,
                d[i][j - 1] + 1,
                d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
    }
    return d[a.length][b.length];
}
