---
title: Unfaceted data
---

Each panel shows only the penguins of one island. That makes it hard to see how they compare to all the others.

It would help to have all penguins in the background of every panel. To get there, add a second `<Dot>` _without_ the `fy` channel, before the existing one:

```svelte
<Plot color={{ legend: true }} frame inset={5}>
+  <Dot
+    {data}
+    x="bill_length_mm"
+    y="body_mass_g"
+    fill="gray"
+    opacity={0.3}
+    r={2} />
  <Dot
    {data}
    x="bill_length_mm"
    y="body_mass_g"
    fill="species"
    fy="island" />
</Plot>
```

A mark with a facet channel is split across the panels. A mark without one is repeated in every panel, with all of its data.

The gray dots come first in the code, so they are drawn behind the colored ones.

## Try it

Put the panels next to each other by using `fx` instead of `fy`. Which layout makes it easier to compare body mass between the islands, and which one is better for bill length?
