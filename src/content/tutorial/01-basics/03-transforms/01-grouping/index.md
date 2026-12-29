---
title: Grouping
---

So far, every row in the data became a dot or a point on a line. Often you want to show something that isn't in the data yet, such as a count, an average, or a total. **Transforms** calculate it for you before the data reaches a mark.

This chart draws all penguins as single dots. Let's count how many there are of each species and show the result as bars.

Import the `groupX` transform, along with the `BarY` and `RuleY` marks:

```svelte
-import { Plot, Dot } from 'svelteplot';
+import { Plot, BarY, RuleY, groupX } from 'svelteplot';
```

Then replace the dots with bars:

```svelte
<Plot>
-  <Dot {data} x="species" y="body_mass_g" fill="species" />
+  <BarY
+    {...groupX(
+      { data, x: 'species', fill: 'species' },
+      { y: 'count' }
+    )} />
+  <RuleY y={0} />
</Plot>
```

`groupX` is a plain function that takes two objects:

1. **The data and channels**, written the same way as you would pass them to a mark. All rows with the same `x` value end up in one group.
2. **The outputs to calculate.** `{ y: 'count' }` counts the rows of each group and stores the result in the `y` channel.

It returns new data, with one row per species, and the channels to go with it. That is everything a mark needs, so you can spread the result into `<BarY>` with `{...}`.

`count` is only one of the options. With `{ y: 'mean' }` and a `y` channel in the first object, you would get averages instead. The [group transform](/transforms/group) page lists them all.
