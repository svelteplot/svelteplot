import type { RawValue } from '../types/index.js';

type MonthFormatOption = 'numeric' | '2-digit' | 'narrow' | 'short' | 'long';

export function formatMonth(locale: string, format: MonthFormatOption = 'long') {
    return (month: number) =>
        new Intl.DateTimeFormat(locale, { month: format }).format(new Date(2000, month, 1));
}

const PRECISION_OPTIONS = [
    'minimumFractionDigits',
    'maximumFractionDigits',
    'minimumSignificantDigits',
    'maximumSignificantDigits'
] as const;

/**
 * Formats numeric axis ticks. Intl.NumberFormat rounds numbers, so that close
 * ticks such as 13.5 and 14 can end up with the same label. If that happens,
 * the precision is increased until all ticks have different labels. Labels
 * that are already distinct, and a precision set by the user, stay as they are.
 */
export function numericTickFormat(
    ticks: RawValue[],
    locale: string | undefined,
    options: Intl.NumberFormatOptions
): (d: number) => string {
    const defaultFormat = new Intl.NumberFormat(locale, options);
    const values = Array.from(
        new Set(
            ticks
                .filter((d): d is number | string => typeof d === 'number' || typeof d === 'string')
                .map(Number)
                .filter(Number.isFinite)
        )
    );
    const isDistinct = (format: Intl.NumberFormat) =>
        new Set(values.map((d) => format.format(d))).size === values.length;

    if (PRECISION_OPTIONS.some((key) => options[key] != null) || isDistinct(defaultFormat)) {
        return (d) => defaultFormat.format(d);
    }

    // compact numbers are rounded to significant digits, other numbers to fraction digits.
    // Limit this first pass to 12 digits to avoid exposing floating point errors.
    const key =
        options.notation === 'compact' ? 'maximumSignificantDigits' : 'maximumFractionDigits';
    for (let digits = options.notation === 'compact' ? 3 : 1; digits <= 12; digits++) {
        if (digits <= (defaultFormat.resolvedOptions()[key] ?? 0)) continue;
        const format = new Intl.NumberFormat(locale, { ...options, [key]: digits });
        if (isDistinct(format)) return (d) => format.format(d);
    }

    // Significant digits also work for values too small for 12 fractional digits.
    // Start with enough digits to keep the default precision of the largest value.
    const largest = Math.max(...values.map(Math.abs)) * (options.style === 'percent' ? 100 : 1);
    const fractionDigits = defaultFormat.resolvedOptions().maximumFractionDigits ?? 0;
    const minDigits = Math.floor(Math.log10(largest)) + 1 + fractionDigits;
    let format = defaultFormat;
    for (let digits = Math.min(21, Math.max(1, minDigits)); digits <= 21; digits++) {
        format = new Intl.NumberFormat(locale, { ...options, maximumSignificantDigits: digits });
        if (isDistinct(format)) break;
    }
    return (d) => format.format(d);
}
