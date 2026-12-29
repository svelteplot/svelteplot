---
title: Marks
---

`Dot` is a **mark**. Marks are the components that draw shapes into a plot, and SveltePlot has [many of them](/features/marks): lines, bars, areas, text, and more. You can put as many marks into one plot as you like.

Let's draw an outline around each species with the [Hull](/marks/delaunay#Hull) mark. Import it first:

```js
import { Plot, Dot+++, Hull+++ } from 'svelteplot';
```

Then add it above the `Dot`, with the same data and the same channels:

```svelte
<Plot color={{ legend: true }}>
+  <Hull
+    {data}
+    x="body_mass_g"
+    y="bill_length_mm"
+    fill="species"
+    opacity={0.2} />
  <Dot
    {data}
    x="body_mass_g"
    y="bill_length_mm"
    fill="species" />
</Plot>
```

`Dot` draws one shape per row, while `Hull` draws one shape around all rows of the same species. Both marks line up and use the same colors because they share one plot.

Some marks work without data. [RuleX](/marks/rule) draws a vertical line, and all it needs is a fixed `x` value:

```js
import { Plot, Dot, Hull+++, RuleX+++ } from 'svelteplot';
```

```svelte
+  <RuleX x={4500} />
</Plot>
```

`4500` is not a number of pixels. It is a value on the x axis, so the line sits at 4,500 grams.

Marks are drawn in the order you write them. Here the hulls are at the back and the line is on top.

## Try it

`Dot` also has a `symbol` channel, which changes the shape of the dots. Use it to show which island each penguin lives on. Which species lives on more than one island?
