---
title: Scale types
---

SveltePlot also works out the **type** of each scale from the data. In the penguin chart, body mass is a number, so the x scale is linear. In this chart, the `Date` column contains dates, so the x scale is a time scale with years as labels.

Let's mark the start of 2016 with a vertical line. Import `RuleX` and add it to the plot:

```js
import { Plot, Line+++, RuleX+++ } from 'svelteplot';
```

```svelte
<Plot>
  <Line {data} x="Date" y="Close" />
+  <RuleX x={2016} stroke="red" />
</Plot>
```

That breaks the chart! The years are gone from the x axis, and the prices are squeezed into a narrow strip at the right edge.

The `Line` mark passes dates to the x scale, but `RuleX` passes the number `2016`. SveltePlot can't use a time scale for a mix of dates and numbers, so it falls back to a linear scale. JavaScript stores dates as milliseconds since 1970, so to the chart, the year 2016 is a number around 1,450,000,000,000. That is very far away from the number `2016`, where the red line now sits at the left edge.

To fix it, pass a date as well:

```svelte
-  <RuleX x={2016} stroke="red" />
+  <RuleX x={new Date('2016-01-01')} stroke="red" />
```

If an axis ever looks strange, check first whether all marks give that scale the same kind of value.

## Try it

You can also choose the type yourself. Add `y={{ type: 'log' }}` to the `<Plot>`. On a logarithmic scale, equal distances mean equal _percentage_ changes. In which years did the stock grow the fastest?
