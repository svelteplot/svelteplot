<a href="https://svelteplot.dev/">
	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="static/logo.svg">
		<img src="static/logo.svg" alt="SveltePlot - the best visualizations are built with Svelte" width="305" />
	</picture>
</a>

_A Svelte-native visualization framework based on the layered grammar of graphics principles._

![License](https://img.shields.io/npm/l/svelteplot.svg) ![Tests](https://github.com/svelteplot/svelteplot/actions/workflows/test.yml/badge.svg) [![Netlify Status](https://api.netlify.com/api/v1/badges/81163b24-76c1-4256-833c-919284f211ed/deploy-status)](https://app.netlify.com/projects/svelteplot/deploys)

---

SveltePlot is a [Svelte](https://svelte.dev/)-native visualization framework based on the [layered grammar of graphics](https://vita.had.co.nz/papers/layered-grammar.html) principle. It's API is heavily inspired by [Observable Plot](https://github.com/observablehq/plot). Created by Gregor Aisch.

## Usage

Install SveltePlot in a Svelte 5 project:

```bash
npm install svelteplot
```

```svelte
<script>
    import { Plot, Line } from 'svelteplot';

    const data = [
        { year: 2022, visitors: 310 },
        { year: 2023, visitors: 420 },
        { year: 2024, visitors: 390 }
    ];
</script>

<Plot grid>
    <Line {data} x={(d) => new Date(d.year, 0, 1)} y="visitors" />
</Plot>
```

Read the [documentation](https://svelteplot.dev/getting-started) to learn more.

### Coding agents

The npm package contains a guide to choosing and building charts, the documentation as Markdown, and complete examples. They match the installed version. To point coding agents to them, add this to the `AGENTS.md` or `CLAUDE.md` of your project:

```md
Before you create or change a chart, read `node_modules/svelteplot/guide.md`. It links to the documentation and examples of the installed version.
```

## Development

Clone the repo and install dependencies:

```bash
git clone git@github.com:svelteplot/svelteplot.git
cd svelteplot
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Open http://localhost:5173 in your browser.

## Testing

Run unit tests:

```bash
pnpm lint
pnpm test
```

You should also run the visual regression tests:

```bash
pnpm test:visual
```

This will generate screenshots and compare them with the expected results.

```bash
pnpm vr:report
```

To see the differences side by side you can open http://localhost:5173/\_\_vr/report.html
