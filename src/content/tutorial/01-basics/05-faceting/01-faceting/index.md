---
title: Faceting
---

This chart shows body mass, bill length, and species. What if we also want to know which island each penguin lives on?

We could use another channel, such as `symbol`, but the shapes are hard to tell apart in a crowd. **Faceting** splits the plot into several small panels instead, with one panel per group.

Add the `fy` channel to the `<Dot>`:

```svelte
<Dot
  {data}
  x="bill_length_mm"
  y="body_mass_g"
  fill="species"
+  fy="island" />
```

You now get one panel per island, stacked on top of each other. `fy` means "facet along y". Its sibling `fx` puts the panels next to each other.

Add a `frame` around each panel, and a small `inset` to keep the dots away from the border:

```svelte
<Plot color={{ legend: true }} +++frame inset={5}+++>
```

All panels share the same x and y scales. A dot at the same position means the same thing in every panel, so you can compare them directly. You can also see right away that only Adelie penguins live on all three islands.
