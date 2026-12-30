# Making charts with SveltePlot

This guide is for coding agents and people who build charts with SveltePlot. It covers how to choose a chart, how to make it easy to read, and which mistakes to avoid. It matches the installed version of the package.

- [docs/index.md](./docs/index.md) lists the documentation of all marks and features, and complete examples.
- `dist/marks/<Mark>.svelte.d.ts` has all props of a mark. `dist/types/plot.d.ts` has all options of `<Plot>`.

Look up the props before you use them. SveltePlot is inspired by Observable Plot and shares many names with it, but the two are not identical.

## How it works

A `<Plot>` contains **marks** such as `Line`, `Dot` or `BarY`. Marks have **channels** such as `x`, `y` and `fill`. A channel is a column name, a function, or a constant:

```svelte
<script>
  import { Plot, Dot, RuleY } from 'svelteplot';

  const countries = [
    { name: 'A', income: 12000, age: 68, region: 'North' },
    { name: 'B', income: 31000, age: 77, region: 'South' },
    { name: 'C', income: 52000, age: 82, region: 'North' }
  ];
</script>

<Plot grid x={{ label: 'Income ($)' }} y={{ label: 'Life expectancy' }}>
  <RuleY y={75} stroke="gray" />
  <Dot
    data={countries}
    x="income"
    y={(d) => d.age}
    fill="region"
    r={5} />
</Plot>
```

- Scales, axes and margins are computed from the data of all marks. Don't calculate pixel positions yourself.
- Later marks are drawn on top of earlier ones.
- Transforms such as `binX`, `groupY` or `windowY` take `{ data, ...channels }` and return props for a mark: `<RectY {...binX({ data, x: 'age' }, { y: 'count' })} />`.
- A plot is as wide as its container. Set `height`, but avoid a fixed `width`.

## 1. Look at the data first

- **Shape:** use one row per observation and one column per variable. Turn `{ year, north, south }` into rows of `{ year, region, value }`, so that `region` can be used as a color or facet.
- **Types:** dates have to be `Date` objects and numbers have to be numbers. CSV files contain only text, so parse them, for example with `csvParse(text, autoType)` from `d3-dsv`.
- **Order:** lines and areas connect points in the order of the data. Sort time series by date.
- **Gaps and outliers:** check for missing values, duplicates and extreme values before you choose a scale. Don't replace missing values with zero.

## 2. Choose the chart by the question

Write down in one sentence what readers should learn from the chart. Then choose the form that shows it most directly.

| Question                                   | Start with                               | Notes                                                                                 |
| ------------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------- |
| How did it change over time?               | `Line`                                   | `BarY` works for a few periods with separate totals.                                  |
| Which is bigger?                           | `BarX`, sorted by value                  | Horizontal bars leave room for long names.                                            |
| How do two moments or groups differ?       | `Dot` and `Link`, or a slope with `Line` | Often clearer than pairs of bars.                                                     |
| How are the values distributed?            | `RectY` with `binX`, or `Density`        | For several groups use `BoxX`, `TickX`, or `Dot` with `dodgeY`.                       |
| Are two variables related?                 | `Dot`                                    | Add `RegressionY` only if the trend is part of the message.                           |
| What are the parts of a whole?             | Stacked `BarX`, `WaffleY`                | Only the first part of a stack has a common baseline. Compare parts with simple bars. |
| How does a pattern vary by two categories? | `Cell`                                   | Print the values into the cells if there are only a few.                              |
| Where is it?                               | `Geo` with a `projection`                | Color areas by rates, not by totals. If location doesn't matter, use bars.            |

A chart isn't always the answer. One or two numbers are easier to read in a sentence, and exact values are easier to look up in a table.

## 3. Make it easy to read

- **Say what the chart shows.** Use `title` for the finding or topic, `subtitle` for the measure, unit and period, and `caption` for the source. Only claim what the data supports, and never invent a source.
- **Label directly.** With up to about five lines, put the names next to the lines instead of in a legend. See the first recipe.
- **Use color for meaning.** Highlight what the title talks about and draw the rest in gray. Don't give every bar its own color. More than six or seven colors can't be told apart, so highlight, group or facet instead.
- **Keep colors consistent.** Give a category the same color in every chart: `color={{ scheme: { North: '#4269d0', South: '#efb118' } }}`. Don't rely on red against green alone.
- **Match the color scale to the data.** Use a sequential scheme for amounts, and a diverging one only if there is a meaningful middle such as zero.
- **Start bars and areas at zero.** Lines and dots don't need to, unless the distance to zero matters.
- **Sort by value**, unless the categories have a natural order such as age groups or months.
- **Annotate** the event or value that explains the pattern, with `Text`, `RuleX`, `RuleY` or `Arrow`.
- **Remove what doesn't help.** If every bar has a value label, the axis and grid can go.
- **Split crowded charts** into small multiples with `fx` or `fy`.
- **Don't hide the message in a tooltip.** Touch screens and screenshots don't show it. Use tooltips for additional details.
- **Think of narrow screens.** Test the chart at a width of about 350 pixels.
- **Support dark mode** by using `currentColor` for text and `var(--svelteplot-bg)` for outlines around labels.

## 4. Recipes

The numbers in these recipes are made up.

### Lines with a highlight, direct labels and an annotation

```svelte
<script>
  import { Plot, Line, Text, RuleX, selectLast } from 'svelteplot';

  const values = {
    North: [12, 14, 13, 17, 22, 29],
    South: [15, 15, 16, 16, 17, 18],
    West: [9, 10, 12, 12, 13, 13]
  };
  const data = Object.entries(values).flatMap(([region, row]) =>
    row.map((value, i) => ({
      region,
      value,
      date: new Date(Date.UTC(2019 + i, 0, 1))
    }))
  );
  const color = (d) => (d.region === 'North' ? '#d6336c' : '#999');
</script>

<Plot
  title="Demand in the North has more than doubled since 2021"
  subtitle="Orders per 1,000 residents"
  height={320}
  marginRight={50}
  x={{ label: false }}
  y={{ grid: true, label: false, zero: true }}>
  <RuleX
    x={new Date(Date.UTC(2021, 0, 1))}
    stroke="currentColor"
    strokeDasharray="2,3" />
  <Text
    x={new Date(Date.UTC(2021, 0, 1))}
    y={28}
    text="New shop opens"
    textAnchor="end"
    dx={-6} />
  <Line {data} x="date" y="value" z="region" stroke={color} strokeWidth={2} />
  <Text
    {...selectLast({ data, x: 'date', y: 'value', z: 'region' })}
    text="region"
    fill={color}
    textAnchor="start"
    fontWeight="bold"
    dx={6} />
</Plot>
```

`z` splits the data into lines without using a color scale. The colors are CSS colors, so they are used as they are. `selectLast` uses the order of the data, so sort by date first.

### Sorted bars with value labels

```svelte
<script>
  import { Plot, BarX, RuleX, Text } from 'svelteplot';

  const data = [
    { sector: 'Transport', share: 24 },
    { sector: 'Industry', share: 31 },
    { sector: 'Buildings', share: 17 },
    { sector: 'Agriculture', share: 11 }
  ];
</script>

<Plot
  title="Industry has the largest share"
  subtitle="Share of emissions by sector, in percent"
  x={{ axis: false }}
  y={{ label: false }}
  marginRight={40}>
  <BarX
    {data}
    x="share"
    y="sector"
    sort={{ channel: '-x' }}
    fill={(d) => (d.sector === 'Industry' ? '#d6336c' : '#bbb')} />
  <Text
    {data}
    x="share"
    y="sector"
    text={(d) => `${d.share}%`}
    textAnchor="start"
    dx={5} />
  <RuleX x={0} />
</Plot>
```

Categories are sorted alphabetically by default. `sort` on the mark sorts them by value, and `y={{ sort: false }}` on the plot keeps the order of the data.

### Histogram

```svelte
<script>
  import { Plot, RectY, RuleY, binX } from 'svelteplot';

  const data = Array.from({ length: 300 }, (_, i) => ({
    minutes: 30 + 12 * Math.sin(i) + 9 * Math.cos(i * 1.7)
  }));
</script>

<Plot
  x={{ label: 'Travel time (minutes)' }}
  y={{ grid: true, label: 'People' }}>
  <RectY
    {...binX(
      { data, x: 'minutes' },
      { y: 'count', interval: 5, domain: [5, 55] }
    )} />
  <RuleY y={0} />
</Plot>
```

Choose a `domain` that covers all values and ends at multiples of the interval. Otherwise the first and last bar are cut off at the smallest and largest value.

### Small multiples

```svelte
<script>
  import { Plot, AreaY, Line, RuleY } from 'svelteplot';

  const regions = ['East', 'North', 'South', 'West'];
  const data = regions.flatMap((region, r) =>
    Array.from({ length: 12 }, (_, i) => ({
      region,
      date: new Date(Date.UTC(2024, i, 1)),
      value: 20 + r * 6 + 8 * Math.sin(i / 2 + r)
    }))
  );
</script>

<Plot
  height={220}
  x={{
    label: false,
    ticks: [new Date(Date.UTC(2024, 0, 1)), new Date(Date.UTC(2024, 6, 1))]
  }}
  y={{ grid: true, label: false }}>
  <AreaY {data} x="date" y="value" fx="region" fill="#4269d0" opacity={0.2} />
  <Line {data} x="date" y="value" fx="region" stroke="#4269d0" />
  <RuleY y={0} />
</Plot>
```

All panels share the same scales, so they can be compared. Marks without `fx` are repeated in every panel.

### Tooltip

```svelte
<script>
  import { Plot, Dot, HTMLTooltip } from 'svelteplot';

  const data = [
    { city: 'Adorf', rent: 10.4, distance: 32 },
    { city: 'Bestadt', rent: 14.2, distance: 11 },
    { city: 'Cehausen', rent: 11.8, distance: 19 }
  ];
</script>

<Plot
  grid
  x={{ label: 'Distance to the center (km)' }}
  y={{ label: 'Rent (€ per m²)' }}>
  <Dot {data} x="distance" y="rent" fill="#4269d0" r={5} />
  {#snippet overlay()}
    <HTMLTooltip {data} x="distance" y="rent">
      {#snippet children({ datum })}
        <div class="tooltip">
          <b>{datum.city}</b><br />
          {datum.rent} € per m²
        </div>
      {/snippet}
    </HTMLTooltip>
  {/snippet}
</Plot>

<style>
  .tooltip {
    padding: 0.5em 0.75em;
    font-size: 12px;
    background: var(--svelteplot-tooltip-bg, white);
    border: 1px solid var(--svelteplot-tooltip-border, #ccc);
  }
</style>
```

## 5. Common mistakes

- **Misspelled columns** are used as constants. `x="yaer"` puts all dots at one position.
- **Mixed types** break the scale. In a plot with dates, use `<RuleX x={new Date('2016-01-01')} />`, not `x={2016}`.
- **Lines that zigzag** need a grouping channel (`z` or `stroke`) or sorted data.
- **To bypass a scale**, use `{ value: 'column', scale: null }`. `scale: false` doesn't work.
- **Names in a color channel** such as `stroke="North"` are categories and get a color from the scale. CSS colors such as `stroke="red"` are used as they are.
- **Logarithmic scales** can't show zero, so they don't work for bars and areas that start at zero. Use dots, or `type: 'symlog'`.
- **Bars need a band scale** on the other axis. For intervals on a continuous axis, use `RectX` or `RectY`.
- **Bars and areas are stacked** if several rows share a position. Aggregate the data first if that isn't what you want.
- **Thousands of marks** are faster with the `canvas` prop, which many marks support.

## 6. Check the result

1. Run the type check of the project, for example `svelte-check`.
2. Open the page during development and read the browser console. SveltePlot logs warnings that start with `[svelteplot]`, and some errors are shown as text inside the chart.
3. Look at a screenshot, also at a narrow width. Are labels cut off or overlapping? Are the axis ranges plausible? Is anything missing?
4. Compare a few drawn values with the data.
5. Read the title again. Does the chart show it at first glance?
