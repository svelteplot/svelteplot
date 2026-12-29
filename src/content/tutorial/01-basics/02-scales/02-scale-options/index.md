---
title: Scale options
---

In the previous lesson, the y axis included zero because a mark asked for it. You can also tell the scale directly.

Remove the rule and its import:

```js
import { Plot, Line---, RuleY--- } from 'svelteplot';
```

```svelte
<Plot>
  <Line {data} x="Date" y="Close" />
-  <RuleY y={0} />
</Plot>
```

The axis no longer starts at zero. To bring zero back without drawing a line, set the `zero` option on the y scale:

```svelte
<Plot +++y={{ zero: true }}+++>
```

Every scale has a prop with its name on `<Plot>`: `x`, `y`, `color`, `r`, and [a few more](/features/scales). You have used one before, when you turned on the legend with `color={{ legend: true }}`.

You can set several options at once. Give the y axis a better label:

```svelte
<Plot y={{ zero: true+++, label: 'Closing price ($)'+++ }}>
```

The `y` on `<Line>` and the `y` on `<Plot>` do different jobs. On a mark, `y` is a channel that says _which data_ to use. On the plot, `y` holds the options for _how to translate_ that data into positions.
