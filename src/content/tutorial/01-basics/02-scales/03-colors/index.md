---
title: Customizing colors
---

Here is the penguin chart from the first chapter again. Its colors come from a scale too. The color scale turns a species into a color, just like the x scale turns a weight into a position.

To choose your own colors, write down one for each species:

```svelte
<script>
  import { Plot, Dot, Hull, RuleX } from 'svelteplot';
  import data from './penguins.csv';

+  const scheme = {
+    Adelie: 'hotpink',
+    Chinstrap: 'teal',
+    Gentoo: 'orange'
+  };
</script>
```

and pass them to the color scale as its `scheme`:

```svelte
<Plot color={{ legend: true+++, scheme+++ }}>
```

The dots, the hulls, and the legend all change together. The colors belong to the plot and not to a single mark, so you only define them once.
