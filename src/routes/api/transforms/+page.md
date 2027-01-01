---
title: Transforms API reference
---

<div class="inline-toc">

Jump to transforms: [bin](/api/transforms#bin), [binX](/api/transforms#binX), [binY](/api/transforms#binY), [bollingerX](/api/transforms#bollingerX), [bollingerY](/api/transforms#bollingerY), [geoCentroid](/api/transforms#geoCentroid), [densityX](/api/transforms#densityX), [densityY](/api/transforms#densityY), [filter](/api/transforms#filter), [map](/api/transforms#map), [mapX](/api/transforms#mapX), [mapY](/api/transforms#mapY), [normalizeX](/api/transforms#normalizeX), [normalizeY](/api/transforms#normalizeY), [normalizeParallelX](/api/transforms#normalizeParallelX), [normalizeParallelY](/api/transforms#normalizeParallelY), [group](/api/transforms#group), [groupX](/api/transforms#groupX), [groupY](/api/transforms#groupY), [groupZ](/api/transforms#groupZ), [intervalX](/api/transforms#intervalX), [intervalY](/api/transforms#intervalY), [jitter](/api/transforms#jitter), [jitterX](/api/transforms#jitterX), [jitterY](/api/transforms#jitterY), [recordizeX](/api/transforms#recordizeX), [recordizeY](/api/transforms#recordizeY), [renameChannels](/api/transforms#renameChannels), [replaceChannels](/api/transforms#replaceChannels), [select](/api/transforms#select), [selectFirst](/api/transforms#selectFirst), [selectLast](/api/transforms#selectLast), [selectMaxX](/api/transforms#selectMaxX), [selectMaxY](/api/transforms#selectMaxY), [selectMinX](/api/transforms#selectMinX), [selectMinY](/api/transforms#selectMinY), [shiftX](/api/transforms#shiftX), [shiftY](/api/transforms#shiftY), [sort](/api/transforms#sort), [shuffle](/api/transforms#shuffle), [reverse](/api/transforms#reverse), [stackX](/api/transforms#stackX), [stackY](/api/transforms#stackY), [stackMosaicX](/api/transforms#stackMosaicX), [stackMosaicY](/api/transforms#stackMosaicY), [windowX](/api/transforms#windowX), [windowY](/api/transforms#windowY)

</div>

## bin

for binning in x and y dimension simultaneously

```ts
bin<T extends object = DataRecord, K extends string = never>(args: TransformArg<T> & {
    [Key in K]: unknown;
}, options: BinOptions<T, K>): TransformArg<DataRecord>
```

### BinOptions

```ts
type BinOptions<
  T = DataRecord,
  K extends string = never
> = BinBaseOptions & AdditionalOutputChannels<T, K>;
```

### BinBaseOptions

| Prop          | Type                                                                      | Description |
| ------------- | ------------------------------------------------------------------------- | ----------- |
| `domain?`     | [ number, number ]                                                        |             |
| `thresholds?` | NamedThresholdsGenerator \| number \| number[] \| ThresholdCountGenerator |             |
| `interval?`   | number \| string                                                          |             |
| `cumulative?` | false \| 1 \| -1                                                          |             |
| `reverse?`    | boolean                                                                   |             |

### NamedThresholdsGenerator

- `auto`
- `scott`
- `sturges`
- `freedman-diaconis`

### AdditionalOutputChannels

```ts
type AdditionalOutputChannels<
  T = DataRecord,
  K extends string = never
> = OutputReducers<
  T,
  | 'fill'
  | 'stroke'
  | 'r'
  | 'opacity'
  | 'fillOpacity'
  | 'strokeOpacity',
  K
>;
```

### OutputReducers

maps output channel names to their reducers

```ts
export type OutputReducers<
  T,
  O extends string,
  K extends string = never
> = {
  [Channel in O]?: OutputReducer<T, Channel, K>;
};
```

### OutputReducer

a reducer for an output channel `O` of a grouping transform: a reducer name or a
function. The function receives the grouped rows, or the resolved channel values
if the channel is also mapped in the transform input (`K` holds the input's keys).
If the input's keys aren't known statically, either is possible.

```ts
export type OutputReducer<
  T,
  O extends string,
  K extends string = never
> =
  | ReducerName
  | ((
      group: string extends K
        ? any[]
        : O extends K
          ? RawValue[]
          : T[]
    ) => RawValue);
```

### ReducerName

```ts
export type ReducerName =
  | 'count'
  | 'deviation'
  | 'difference'
  | 'first'
  | 'last'
  | 'max'
  | 'mean'
  | 'median'
  | 'min'
  | 'mode'
  | 'ratio'
  | 'sum'
  | 'variance'
  | ReducerPercentile;
```

### ReducerPercentile

```ts
export type ReducerPercentile =
  | (`p${Digit}${Digit}` & Record<never, never>)
  | 'p25'
  | 'p50'
  | 'p75';
```

## binX

Bins on x. Also groups on y and the first channel of z, fill, or stroke, if any.

```ts
binX<T extends object = DataRecord, K extends string = never>(args: TransformArg<T> & {
    [Key in K]: unknown;
}, options: BinXOptions<T, K>): TransformArg<DataRecord>
```

### BinXOptions

```ts
export type BinXOptions<
  T = DataRecord,
  K extends string = never
> = BinBaseOptions &
  AdditionalOutputChannels<T, K> &
  OutputReducers<T, 'y' | 'y1' | 'y2', K>;
```

Uses: [BinBaseOptions](/api/transforms#BinBaseOptions), [AdditionalOutputChannels](/api/transforms#AdditionalOutputChannels), [OutputReducers](/api/transforms#OutputReducers)

## binY

Bins on y. Also groups on y and the first channel of z, fill, or stroke, if any.

```ts
binY<T extends object = DataRecord, K extends string = never>(args: TransformArg<T> & {
    [Key in K]: unknown;
}, options: BinYOptions<T, K>): TransformArg<DataRecord>
```

### BinYOptions

```ts
export type BinYOptions<
  T = DataRecord,
  K extends string = never
> = BinBaseOptions &
  AdditionalOutputChannels<T, K> &
  OutputReducers<T, 'x' | 'x1' | 'x2', K>;
```

Uses: [BinBaseOptions](/api/transforms#BinBaseOptions), [AdditionalOutputChannels](/api/transforms#AdditionalOutputChannels), [OutputReducers](/api/transforms#OutputReducers)

## bollingerX

computes Bollinger bands for the x channel, producing x1 (lower), x (mean),
and x2 (upper) channels

```ts
bollingerX<T>(args: TransformArg<T>, options: BollingerOptions): TransformArg<DataRecord>
```

### BollingerOptions

| Prop | Type   | Description                                                                             |
| ---- | ------ | --------------------------------------------------------------------------------------- |
| `n?` | number | the window size (the window transform’s k option), an integer; defaults to 20           |
| `k?` | number | the band radius, a number representing a multiple of standard deviations; defaults to 2 |

## bollingerY

computes Bollinger bands for the y channel, producing y1 (lower), y (mean),
and y2 (upper) channels

```ts
bollingerY<T>(args: TransformArg<T>, options: BollingerOptions): TransformArg<DataRecord>
```

Options: [BollingerOptions](/api/transforms#BollingerOptions)

## geoCentroid

computes the geographic centroid of each geometry feature, producing
x (longitude) and y (latitude) channels

```ts
geoCentroid<Datum extends DataRecord>({
    data,
    ...options
}: {
    data: Datum[];
} & TransformArg<Datum>): TransformArg<WithCentroid<Datum>>
```

## densityX

One-dimensional kernel density estimation

```ts
densityX<T>(args: TransformArg<T>, options: DensityOptions<T> & {
    channel?: 'y' | 'y1' | 'y2';
}): TransformArg<DataRecord>
```

### DensityOptions

| Prop          | Type                                      | Description                                                                                                            |
| ------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `kernel?`     | Kernel                                    | The kernel function to use for smoothing.                                                                              |
| `bandwidth?`  | number \| ((data: number[]) =&gt; number) | The bandwidth to use for smoothing. Can be a fixed number or a function that computes the bandwidth based on the data. |
| `interval?`   | number \| string                          | If an interval is provided, the smoothing will be computed over that interval instead of the raw data points.          |
| `trim?`       | boolean                                   | If true, the density values will be trimmed to the range of the data.                                                  |
| `cumulative?` | false \| 1 \| -1                          | If true, the density values will be cumulative.                                                                        |

### Kernel

```ts
export type Kernel = KernelName | ((u: number) => number);
```

### KernelName

- `uniform`
- `triangular`
- `epanechnikov`
- `quartic`
- `triweight`
- `gaussian`
- `cosine`

## densityY

One-dimensional kernel density estimation

```ts
densityY<T>(args: TransformArg<T>, options: DensityOptions<T> & {
    channel?: 'x' | 'x1' | 'x2';
}): TransformArg<DataRecord>
```

Options: [DensityOptions](/api/transforms#DensityOptions)

## filter

Filters data based on a function provided via `filter` channels.

```ts
filter<T>({ data, ...channels }: TransformArg<T>): TransformArg<T>
```

## map

Maps one or more positional channels using specified mapping methods.

```ts
map<T>(args: TransformArg<T>, options: MapOptions): TransformArg<T>
```

### MapOptions

An object specifying mapping methods for one or more scaled channels
e.g. `{ x: 'rank' }`

```ts
export type MapOptions = Partial<
  Record<ScaledChannelName, MapMethod>
>;
```

### MapMethod

a named map method, a custom mapping function, or a MapIndexObject

```ts
export type MapMethod =
  | 'cumsum'
  | 'rank'
  | 'quantile'
  | ((I: number[], S: number[]) => number[])
  | MapIndexObject;
```

### MapIndexObject

an object implementing the mapIndex interface for custom map transforms

| Prop       | Type             | Description                                        |
| ---------- | ---------------- | -------------------------------------------------- |
| `mapIndex` | MapIndexFunction | the function that performs the index-based mapping |

### MapIndexFunction

a function that maps source values (S) to target values (T) for the given indices (I)

```ts
export type MapIndexFunction = (
  I: number[],
  S: RawValue[],
  T: RawValue[]
) => void;
```

## mapX

Maps the x channel values using the specified mapping method.

```ts
mapX<T>(args: TransformArg<T>, mapper: MapMethod): TransformArg<T>
```

## mapY

Maps the y channel values using the specified mapping method.

```ts
mapY<T>(args: TransformArg<T>, mapper: MapMethod): TransformArg<T>
```

## normalizeX

Normalizes the x values based on the specified basis. Uses mapX.

```ts
normalizeX<T>(args: TransformArg<T>, options: NormalizeOptions): void
```

### NormalizeOptions

```ts
type NormalizeOptions =
  | NormalizeBasis
  | {
      basis: NormalizeBasis;
    };
```

### NormalizeBasis

```ts
type NormalizeBasis =
  | 'deviation'
  | 'first'
  | 'last'
  | 'min'
  | 'max'
  | 'mean'
  | 'median'
  | 'sum'
  | 'extent'
  | BasisFunction
  | MapIndexObject;
```

Uses: [MapIndexObject](/api/transforms#MapIndexObject)

### BasisFunction

```ts
type BasisFunction = (I: number[], S: RawValue[]) => number;
```

## normalizeY

Normalizes the y values based on the specified basis. Uses mapY.

```ts
normalizeY<T>(args: TransformArg<T>, options: NormalizeOptions): void
```

Options: [NormalizeOptions](/api/transforms#NormalizeOptions)

## normalizeParallelX

Convenience wrapper for normalizeY for parallel coordinates.

Channels:

- x: the categorical axis (e.g., 'Measurement')
- y: the value to normalize (e.g., 'Value')
- z: the grouping variable (e.g., 'Id')

```ts
normalizeParallelX<T>(args: TransformArg<T>, basis: NormalizeBasis): TransformArg<T>
```

## normalizeParallelY

Convenience wrapper for normalizeY for parallel coordinates.

Channels:

- x: the categorical axis (e.g., 'Measurement')
- y: the value to normalize (e.g., 'Value')
- z: the grouping variable (e.g., 'Id')

```ts
normalizeParallelY<T>(args: TransformArg<T>, basis: NormalizeBasis): TransformArg<T>
```

## group

groups the dataset by x and y channel and optionally reduces the group items
to output channels fill, stroke, r, opacity, fillOpacity, or strokeOpacity

```ts
group<T extends object = DataRecord, K extends string = never>(args: TransformArg<T> & {
    [Key in K]: unknown;
}, options: GroupXOptions<T, K>): TransformArg<DataRecord>
```

### GroupXOptions

```ts
type GroupXOptions<
  T = DataRecord,
  K extends string = never
> = GroupBaseOptions<T> &
  AdditionalOutputChannels<T, K> &
  OutputReducers<T, 'y' | 'y1' | 'y2', K> & {
    xPropName?: string;
  };
```

Uses: [AdditionalOutputChannels](/api/transforms#AdditionalOutputChannels), [OutputReducers](/api/transforms#OutputReducers)

### GroupBaseOptions

| Prop          | Type                                                                      | Description                                          |
| ------------- | ------------------------------------------------------------------------- | ---------------------------------------------------- |
| `domain?`     | [ number, number ]                                                        |                                                      |
| `thresholds?` | NamedThresholdsGenerator \| number \| number[] \| ThresholdCountGenerator |                                                      |
| `interval?`   | number \| string                                                          |                                                      |
| `cumulative?` | false \| 1 \| -1                                                          |                                                      |
| `reverse?`    | boolean                                                                   |                                                      |
| `copy?`       | (keyof T)[]                                                               | copy properties from the first element of each group |

Uses: [NamedThresholdsGenerator](/api/transforms#NamedThresholdsGenerator)

## groupX

groups the dataset by the x channel and optionally reduces the group items
to output channels y, y1, y2, fill, stroke, r, opacity, fillOpacity, or strokeOpacity

```ts
groupX<T extends object = DataRecord, K extends string = never>(input: TransformArg<T> & {
    [Key in K]: unknown;
}, options: GroupXOptions<T, K>): TransformArg<DataRecord>
```

Options: [GroupXOptions](/api/transforms#GroupXOptions)

## groupY

groups the dataset by the y channel and optionally reduces the group items
to output channels x, x1, x2, fill, stroke, r, opacity, fillOpacity, or strokeOpacity

```ts
groupY<T extends object = DataRecord, K extends string = never>(input: TransformArg<T> & {
    [Key in K]: unknown;
}, options: GroupYOptions<T, K>): TransformArg<DataRecord>
```

### GroupYOptions

```ts
type GroupYOptions<
  T = DataRecord,
  K extends string = never
> = GroupBaseOptions<T> &
  AdditionalOutputChannels<T, K> &
  OutputReducers<T, 'x' | 'x1' | 'x2', K> & {
    yPropName?: string;
  };
```

Uses: [GroupBaseOptions](/api/transforms#GroupBaseOptions), [AdditionalOutputChannels](/api/transforms#AdditionalOutputChannels), [OutputReducers](/api/transforms#OutputReducers)

## groupZ

groups the dataset by the z channel and optionally reduces the group items
to output channels x, x1, x2, y, y1, y2, fill, stroke, r, opacity, fillOpacity,
or strokeOpacity

```ts
groupZ<T extends object = DataRecord, K extends string = never>(input: TransformArg<T> & {
    [Key in K]: unknown;
}, options: GroupZOptions<T, K>): TransformArg<DataRecord>
```

### GroupZOptions

```ts
type GroupZOptions<
  T = DataRecord,
  K extends string = never
> = GroupXOptions<T, K> | GroupYOptions<T, K>;
```

Uses: [GroupXOptions](/api/transforms#GroupXOptions), [GroupYOptions](/api/transforms#GroupYOptions)

## intervalX

Derives interval channels x1 and x2 from the x channel and interval channel.

```ts
intervalX<T>(args: TransformArg<T>): void
```

## intervalY

Derives interval channels y1 and y2 from the y channel and interval channel.

```ts
intervalY<T>(args: TransformArg<T>): void
```

## jitter

adds random noise to one or more positional channels

```ts
jitter<T>({ data, ...channels }: TransformArg<T>, options: Partial<Record<PositionalScale, JitterOptions>>): void
```

### JitterOptions

```ts
type JitterOptions = {
  source?: () => number;
} & (
  | {
      type: 'uniform';
      width?: number | string;
    }
  | {
      type: 'normal';
      std?: number | string;
    }
);
```

## jitterX

adds random noise to the x channel values

```ts
jitterX<T>(args: TransformArg<T>, options: JitterOptions): void
```

Options: [JitterOptions](/api/transforms#JitterOptions)

## jitterY

adds random noise to the y channel values

```ts
jitterY<T>(args: TransformArg<T>, options: JitterOptions): void
```

Options: [JitterOptions](/api/transforms#JitterOptions)

## recordizeX

takes an array of raw values and returns data records in which the values
are interpreted as the x channel and their index as the y channel

```ts
recordizeX({ data, ...channels }: TransformArgsRow<DataRow>, { withIndex }: unknown): TransformArgsRecord<DataRecord>
```

## recordizeY

takes an array of raw values and returns data records in which the values
are interpreted as the y channel and their index as the x channel

```ts
recordizeY({ data, ...channels }: TransformArgsRow<DataRow>, { withIndex }: unknown): TransformArgsRecord<DataRecord>
```

## renameChannels

```ts
renameChannels<T extends DataRecord, C extends TransformLike<T>>({ data, ...channels }: C, options: RenameChannelsOptions): C
```

### RenameChannelsOptions

```ts
type RenameChannelsOptions = Partial<
  Record<ScaledChannelName, ScaledChannelName>
>;
```

## replaceChannels

```ts
replaceChannels<T extends DataRecord, C extends TransformLike<T>>({ data, ...channels }: C, options: ReplaceChannelsOptions): C
```

### ReplaceChannelsOptions

```ts
type ReplaceChannelsOptions = Partial<
  Record<ScaledChannelName, ScaledChannelName[]>
>;
```

## select

selects one datum per group based on the given criteria; use "first"/"last"
for positional selection, or `{channel: "min"/"max"}` for value-based selection

```ts
select<T extends object = DataRecord>(args: TransformArg<T>, options: SelectOptions): TransformArg<T>
```

### SelectOptions

```ts
type SelectOptions =
  | 'first'
  | 'last'
  | AtLeastOne<{
      [k in ChannelName]: 'min' | 'max';
    }>;
```

### AtLeastOne

```ts
type AtLeastOne<
  T,
  U = {
    [K in keyof T]: Pick<T, K>;
  }
> = Partial<T> & U[keyof U];
```

## selectFirst

Keeps only the first item of each group

```ts
selectFirst<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## selectLast

Keeps only the last item of each group

```ts
selectLast<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## selectMaxX

keeps only the datum with the largest x value per group

```ts
selectMaxX<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## selectMaxY

keeps only the datum with the largest y value per group

```ts
selectMaxY<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## selectMinX

keeps only the datum with the smallest x value per group

```ts
selectMinX<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## selectMinY

keeps only the datum with the smallest y value per group

```ts
selectMinY<T extends object = DataRecord>(args: TransformArg<T>): TransformArg<T>
```

## shiftX

shifts the x channel values by a fixed amount or time interval

```ts
shiftX<T extends object = DataRecord>({ data, ...channels }: TransformArg<T>, shiftBy: string | number | RequireAtLeastOne<ShiftXOptions>): TransformArg<T>
```

### ShiftXOptions

per-channel shift amounts for x channels; values can be numbers or time interval strings (e.g. "1 month")

```ts
type ShiftXOptions = {
  [key in 'x' | 'x1' | 'x2']: string | number;
};
```

## shiftY

shifts the y channel values by a fixed amount or time interval

```ts
shiftY<T extends object = DataRecord>({ data, ...channels }: TransformArg<T>, shiftBy: string | number | RequireAtLeastOne<ShiftYOptions>): TransformArg<T>
```

### ShiftYOptions

per-channel shift amounts for y channels; values can be numbers or time interval strings (e.g. "1 month")

```ts
type ShiftYOptions = {
  [key in 'y' | 'y1' | 'y2']: string | number;
};
```

## sort

```ts
sort<T, C extends TransformLike<T> = TransformLike<T>>({ data, ...channels }: C, options: {
    reverse?: boolean;
}): C
```

## shuffle

shuffles the data row order

```ts
shuffle<T>({ data, ...channels }: TransformArg<T>, options: {
    seed?: number;
}): TransformArg<T>
```

## reverse

reverses the data row order

```ts
reverse<T>({ data, ...channels }: TransformArg<T>): TransformArg<T>
```

## stackX

stacks data along the x dimension, producing x1 and x2 channels

```ts
stackX<T>({ data, ...channels }: TransformArg<T>, opts: Partial<StackOptions>): TransformArg<T>
```

### StackOptions

options for the stack transform, or false to disable stacking

```ts
export type StackOptions =
  | {
      offset: null | StackOffset;
      order: null | StackOrder;
      reverse: boolean;
    }
  | false;
```

### StackOffset

the offset method used to position stacked values

- `none`
- `wiggle`
- `center`
- `normalize`
- `diverging`

### StackOrder

the order in which series are stacked

- `none`
- `appearance`
- `inside-out`
- `sum`

## stackY

stacks data along the y dimension, producing y1 and y2 channels

```ts
stackY<T>({ data, ...channels }: TransformArg<T>, opts: Partial<StackOptions>): TransformArg<T>
```

Options: [StackOptions](/api/transforms#StackOptions)

## stackMosaicX

creates a mosaic layout with the outer (width) dimension along x and
the inner (height) dimension along y

```ts
stackMosaicX<T>(args: Parameters<typeof stackMosaic<T>>[0], opts?: Parameters<typeof stackMosaic<T>>[2]): void
```

## stackMosaicY

creates a mosaic layout with the outer (height) dimension along y and
the inner (width) dimension along x

```ts
stackMosaicY<T>(args: Parameters<typeof stackMosaic<T>>[0], opts?: Parameters<typeof stackMosaic<T>>[2]): void
```

## windowX

applies a sliding window reducer to the x channel

```ts
windowX<T extends object = DataRecord>(args: TransformArg<T>, options: WindowOptions): TransformArg<T>
```

### WindowOptions

| Prop        | Type              | Description                                                                     |
| ----------- | ----------------- | ------------------------------------------------------------------------------- |
| `k`         | number            | the window size (number of data points)                                         |
| `interval?` | string            | a time interval string to use instead of a fixed window size                    |
| `anchor?`   | WindowAnchor      | where to align the window relative to the current data point                    |
| `reduce?`   | ReducerName       | the reducer function to apply within each window (e.g. "mean", "median", "sum") |
| `strict?`   | boolean \| number | if true, return null when the window has fewer than k values                    |

Uses: [ReducerName](/api/transforms#ReducerName)

### WindowAnchor

- `start`
- `middle`
- `end`

## windowY

applies a sliding window reducer to the y channel

```ts
windowY<T extends object = DataRecord>(args: TransformArg<T>, options: WindowOptions): TransformArg<T>
```

Options: [WindowOptions](/api/transforms#WindowOptions)

## Type details

### GenericMarkOptions

a generic record type used when the specific mark options type is not known

```ts
export type GenericMarkOptions = Record<
  string | symbol,
  any
>;
```

### CurveName

the name of a d3 curve interpolation method

- `basis`
- `basis-closed`
- `basis-open`
- `bundle`
- `bump-x`
- `bump-y`
- `cardinal`
- `cardinal-closed`
- `cardinal-open`
- `catmull-rom`
- `catmull-rom-closed`
- `catmull-rom-open`
- `linear`
- `linear-closed`
- `monotone-x`
- `monotone-y`
- `natural`
- `step`
- `step-after`
- `step-before`

### MarkerOptions

| Prop           | Type                              | Description                                                     |
| -------------- | --------------------------------- | --------------------------------------------------------------- |
| `markerStart?` | boolean \| MarkerShape \| Snippet | the marker for the starting point of a line segment             |
| `markerMid?`   | boolean \| MarkerShape \| Snippet | the marker for any intermediate point of a line segment         |
| `markerEnd?`   | boolean \| MarkerShape \| Snippet | the marker for the end point of a line segment                  |
| `marker?`      | boolean \| MarkerShape \| Snippet | shorthand for setting the marker on all points                  |
| `markerScale?` | ConstantAccessor&lt;number&gt;    | scale factor for marker size, relative to the line stroke width |

### ConstantAccessor

```ts
export type ConstantAccessor<
  K,
  T = Record<string | symbol, RawValue>
> =
  | K
  | BivariantCallback<[d: T, index: number], K>
  | null
  | undefined;
```

### TransformArg

the input argument to a data transform: data array plus channel mappings and mark props

```ts
export type TransformArg<T> = Channels<T> &
  BaseMarkProps<T> & {
    data: T[];
  };
```

### MapArg

the input argument to a map transform: data array plus channel mappings

```ts
export type MapArg<T> = Channels<T> & {
  data: T[];
};
```

### TransformArgsRow

transform input for raw data rows (before recordization)

```ts
export type TransformArgsRow<T extends RawValue | object> =
  Partial<Channels<T>> & {
    data: T[];
  };
```

### TransformArgsRecord

transform input for data records (after recordization)

```ts
export type TransformArgsRecord<T extends object> = Partial<
  Channels<T>
> & {
  data: T[];
};
```

### TransformReturn

the return type of a transform, ensuring data is always present

```ts
export type TransformReturn<
  C extends TransformArg<T>,
  T
> = C & Required<Pick<Channels<T>, 'data'>>;
```

### AutoMarginStores

writable stores used by marks to contribute to automatic margin computation

| Prop               | Type                                      | Description                                 |
| ------------------ | ----------------------------------------- | ------------------------------------------- |
| `autoMarginTop`    | Writable&lt;Map&lt;string, number&gt;&gt; | per-mark contributions to the top margin    |
| `autoMarginLeft`   | Writable&lt;Map&lt;string, number&gt;&gt; | per-mark contributions to the left margin   |
| `autoMarginRight`  | Writable&lt;Map&lt;string, number&gt;&gt; | per-mark contributions to the right margin  |
| `autoMarginBottom` | Writable&lt;Map&lt;string, number&gt;&gt; | per-mark contributions to the bottom margin |

### UsedScales

a record indicating which scaled channels are actively used by a mark

```ts
export type UsedScales = Record<ScaledChannelName, boolean>;
```
