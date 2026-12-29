---
title: Implicit marks
---

Axes have appeared in all your charts without you adding them. They are marks too, called `AxisX` and `AxisY`, and `<Plot>` adds them for you. We call these **implicit marks**. You can switch the axes off:

```svelte
<Plot +++axes={false}+++>
```

Two more implicit marks are off by default, and you can switch them on. `grid` adds grid lines, and `frame` draws a border:

```svelte
<Plot ---axes={false}--- +++grid frame+++>
```

That is all you need for most charts. When you want more control, add the mark yourself. Import the axes:

```js
import { Plot, Dot+++, AxisX, AxisY+++ } from 'svelteplot';
```

and give them a title that is easier to read than the column name:

```svelte
<Plot grid frame>
  <Dot
    {data}
    x="bill_length_mm"
    y="body_mass_g"
    fill="species" />
+  <AxisX title="Bill length (mm)" />
+  <AxisY title="Body mass (g)" />
</Plot>
```

There is still only one axis on each side. As soon as `<Plot>` finds an `AxisX` that you added, it leaves out its own.

The same works for the grid and the frame, with the [GridX and GridY](/marks/grid) and [Frame](/marks/frame) marks.

## Try it

Show the body mass in kilograms, without changing the data. `AxisY` has a `tickFormat` prop, which accepts a function that gets the value of a tick and returns its label. The [axis documentation](/marks/axis) has some examples.
