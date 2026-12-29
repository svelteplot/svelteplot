---
title: Your first plot
---

SveltePlot is a charting library for Svelte. Instead of picking a finished chart type such as "scatterplot", you build a chart from small components that you combine. This tutorial shows you how those pieces fit together. Edit the code, and the result updates as you type. If you get stuck, press **Solve**.

You should already know the basics of Svelte. If you don't, take a look at the [Svelte tutorial](https://svelte.dev/tutorial) first.

We have already loaded some data for you: 344 penguins, one per row, with their species, island, and body measurements. Open the `penguins.csv` tab to take a look.

To draw them, import the `Plot` and `Dot` components from `svelteplot`:

```svelte
<script>
+  import { Plot, Dot } from 'svelteplot';
  import data from './penguins.csv';
</script>
```

Then replace the paragraph with a `<Plot>` that has a `<Dot>` inside:

```svelte
-<p>Loaded {data.length} penguins.</p>
+<Plot>
+  <Dot {data} x="body_mass_g" y="species" />
+</Plot>
```

[Plot](/features/plot) is the container that every SveltePlot chart starts with. [Dot](/marks/dot) draws one circle for each row of the data. `x="body_mass_g"` and `y="species"` name the columns that decide where each circle goes. (Two penguins were never measured, so they don't get a circle.)

You didn't ask for axes, but there they are. SveltePlot looked at the data and worked them out for you.

By default, dots are outlines, which makes overlapping dots easier to tell apart. Add `fill` to get solid ones:

```svelte
<Plot>
  <Dot {data} x="body_mass_g" y="species" +++fill+++ />
</Plot>
```

You can already read something from this chart: most Gentoo penguins are heavier than the Adelie and Chinstrap penguins.
