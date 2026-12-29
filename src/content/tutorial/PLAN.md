# Tutorial guide

## Goal

Give new users a short, interactive introduction to the ideas behind SveltePlot. The tutorial explains the concepts, and the docs cover every option of every mark. After the last lesson, readers should know why SveltePlot works the way it does and be able to find their way around the docs.

## Lessons

1. Getting started: Your first plot, Channels, Marks
2. Scales: Extending the domain, Scale options, Customizing colors, Scale types
3. Transforms: Grouping, Sorting
4. Axes and grids: Implicit marks
5. Faceting: Faceting, Unfaceted data
6. Reactivity: Reactivity

Lessons for later (filtering, `dx`/`dy`, and tooltips) are kept in `src/content/tutorial-drafts/` and don't show up on the site.

## Directory layout

```
01-basics/
  +assets/src/lib/*.csv          datasets, shown only in lessons that import them
  <chapter>/
    index.md                     chapter title
    <lesson>/
      index.md                   lesson text (frontmatter: title)
      +assets/
        app-a/src/lib/App.svelte   starting state
        app-b/src/lib/App.svelte   solution, shown by "Solve"
```

If a lesson has no `app-a`, it starts from the solution of the previous lesson.

## Writing lessons

- One idea per lesson: show the change, then explain what happened and why.
- Following the text must lead to exactly the code in `app-b`.
- Explain a term the first time it is used.
- End each chapter with a "Try it" task that has no solution in the text.
- Mark added and removed lines with a leading `+` or `-`. Mark changes within a line with `+++text+++` and `---text---`.

## Versions

The preview loads fixed versions of `svelteplot` and `svelte` from npm, set in `src/routes/tutorial/versions.ts`. It doesn't use the library code in this repository.
