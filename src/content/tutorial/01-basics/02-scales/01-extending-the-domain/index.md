---
title: Extending the domain
---

Marks don't decide on their own where to draw. They hand their data to the `Plot` component, which looks at the data of _all_ marks and creates the **scales**. A scale translates data values into something visible. The y scale, for example, turns a price in dollars into a vertical position.

This line chart shows the price of Apple's stock from 2013 to 2018. The y axis starts at around $60, because that is close to the lowest price in the data. The range of values that a scale covers is called its **domain**.

To compare the prices with zero, add a horizontal line there. Import the `RuleY` mark:

```js
import { Plot, Line+++, RuleY+++ } from 'svelteplot';
```

and add it to the plot:

```svelte
<Plot>
  <Line {data} x="Date" y="Close" />
+  <RuleY y={0} />
</Plot>
```

The rule is drawn, and the whole y axis changes to make room for it. `0` is now one of the values that the plot has to show, so the domain grows and the line moves up.
