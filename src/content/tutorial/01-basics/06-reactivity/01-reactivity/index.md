---
title: Reactivity
---

SveltePlot components are ordinary Svelte components. When their props change, the chart updates. You don't have to learn anything new to make a chart interactive.

This chart has two `Dot` marks that show the same data, so the gray dots are hidden behind the colored ones. Let's use a menu to choose which island is highlighted.

Add a state variable for the island, and derive the matching penguins from it:

```svelte
<script>
  import { Plot, Dot } from 'svelteplot';
  import data from './penguins.csv';

  const scheme = {
    Adelie: 'hotpink',
    Chinstrap: 'teal',
    Gentoo: 'orange'
  };

+  let island = $state('Biscoe');
+  const selected = $derived(
+    data.filter((d) => d.island === island)
+  );
</script>
```

Add a `<select>` above the plot:

```svelte
+<select bind:value={island} aria-label="Island">
+  <option>Biscoe</option>
+  <option>Dream</option>
+  <option>Torgersen</option>
+</select>
+
<Plot color={{ legend: true, scheme }} frame inset={5}>
```

Finally, pass the selected penguins to the second `<Dot>`:

```svelte
  <Dot
-    {data}
+    data={selected}
    x="bill_length_mm"
    y="body_mass_g"
    fill="species" />
```

Switch between the islands. The colored dots change, but the axes stay where they are. You know the reason from the chapter on scales: the gray dots still use all penguins, so the domains don't change. Remove the gray dots for a moment and switch islands again to see the difference.

## Try it

Add an "All islands" option to the menu that highlights every penguin.

## Where to go from here

You now know the ideas that every SveltePlot chart is built on: marks, channels, scales, transforms, and facets. Here are some good next steps:

- Browse the [examples](/examples) and look for a chart that is close to what you need.
- Read about all available [marks](/features/marks) and [transforms](/features/transforms).
- Add tooltips and other [interactions](/features/interactivity) to your charts.
