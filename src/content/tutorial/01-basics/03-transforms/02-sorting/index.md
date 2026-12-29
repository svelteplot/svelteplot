---
title: Sorting
---

The bars appear in alphabetical order. Sorting them by height makes it easier to see which species comes first.

Most marks have a built-in `sort` option for this. Tell it which channel to sort by:

```svelte
<BarY
  {...groupX(
    { data, x: 'species', fill: 'species' },
    { y: 'count' }
  )}
+  sort={{ channel: '-y' }} />
```

`channel: 'y'` sorts the bars by their `y` value, which is the count that `groupX` calculated. The minus sign reverses the order, so the tallest bar comes first.

This is a pattern you will see often. A transform like `groupX` or `binX` changes the data before it reaches the mark, while small adjustments such as `sort` are options on the mark itself. You can find all of them in the [transforms](/features/transforms) section of the docs.

## Try it

Turn the chart on its side, with one horizontal bar per species. SveltePlot has a `groupY` transform and a `BarX` mark. What else has to change?
