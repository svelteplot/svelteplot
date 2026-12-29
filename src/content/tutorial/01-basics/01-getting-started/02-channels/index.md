---
title: Channels
---

Props like `x`, `y`, and `fill` are called **channels**. A channel connects your data to something you can see, such as a position, a color, or a size.

Change the `y` channel from `species` to `bill_length_mm`:

```svelte
<Plot>
  <Dot
    {data}
    x="body_mass_g"
-    y="species"
+    y="bill_length_mm"
    fill />
</Plot>
```

The dot plot is now a scatterplot. It is still the same `Dot` component, and only the channel is different.

Next, use the `fill` channel to color each dot by its species:

```svelte
<Plot>
  <Dot
    {data}
    x="body_mass_g"
    y="bill_length_mm"
    fill+++="species"+++ />
</Plot>
```

SveltePlot picks one color per species. To show which color means what, turn on the legend:

```svelte
<Plot +++color={{ legend: true }}+++>
```

Now you can see that Chinstrap penguins weigh about as much as Adelie penguins, but have longer bills.

## Columns, functions, and fixed values

A channel accepts three kinds of values:

- **A column name**, such as `fill="species"`. Every row uses its own value from that column.
- **A function**, such as `x={(d) => d.body_mass_g / 1000}`. It is called with each row and returns the value to use.
- **A fixed value**, such as `fill="red"` or `r={2}`. It is the same for every row.

If the text you pass is not the name of a column, SveltePlot treats it as a fixed value. That is why `fill="red"` works.
