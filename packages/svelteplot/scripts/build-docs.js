import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { autoType, csvParse } from 'd3-dsv';

/**
 * Converts the pages and examples of the docs website to plain files, which are
 * published with the npm package so that they always match the installed version.
 * They are ignored by git; edit the files in src/routes instead.
 */
const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
const ROUTES = path.join(PACKAGE, '../../src/routes');
const DATA = path.join(PACKAGE, '../../static/data');
const SITE = 'https://svelteplot.dev';

// the API reference is left out because dist/**/*.d.ts contains the same information
const SECTIONS = ['getting-started', 'features', 'marks', 'transforms'];
const MIN_PAGE_LENGTH = 200;

const descriptions = new Map();

await rm(path.join(PACKAGE, 'docs'), { recursive: true, force: true });
await rm(path.join(PACKAGE, 'examples'), { recursive: true, force: true });

const examples = await buildExamples();
const pages = await buildPages(new Set(examples.map((d) => d.id)));
await writeFile(path.join(PACKAGE, 'docs/index.md'), buildIndex(pages, examples));
console.log(`Wrote ${pages.length} docs pages and ${examples.length} examples`);

async function buildPages(exampleIds) {
    const files = [];
    for (const section of SECTIONS) {
        const entries = await readdir(path.join(ROUTES, section), { recursive: true });
        files.push(
            ...entries
                .filter((file) => path.basename(file) === '+page.md')
                .map((file) => path.posix.join(section, path.dirname(file)))
        );
    }
    files.sort();

    const sources = new Map();
    for (const id of files) {
        const { frontmatter, body } = parseFrontmatter(
            await readFile(path.join(ROUTES, id, '+page.md'), 'utf-8')
        );
        if (body.trim().length >= MIN_PAGE_LENGTH) sources.set(id, { frontmatter, body });
    }

    const pages = [];
    for (const [id, { frontmatter, body }] of sources) {
        const links = (url) => resolveLink(url, id, sources, exampleIds);
        const markdown = await convertMarkdown(body, links);
        const exampleList = (frontmatter.examples ?? [])
            .filter((example) => exampleIds.has(example))
            .map((example) => `- [${example}](${links(`/examples/${example}`)})`);
        const text = [
            `# ${frontmatter.title}`,
            frontmatter.description,
            exampleList.length ? `Complete examples:\n\n${exampleList.join('\n')}` : null,
            markdown
        ];
        const file = path.join(PACKAGE, 'docs', `${id}.md`);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, `${text.filter(Boolean).join('\n\n')}\n`);
        pages.push({ id, title: frontmatter.title, description: summarize(frontmatter, body) });
    }
    return pages;
}

async function buildExamples() {
    const groups = (await readdir(path.join(ROUTES, 'examples'), { withFileTypes: true })).filter(
        (entry) => entry.isDirectory() && !entry.name.startsWith('[')
    );
    const examples = [];
    for (const { name: group } of groups) {
        for (const file of await readdir(path.join(ROUTES, 'examples', group))) {
            if (!file.endsWith('.svelte')) continue;
            const source = await readFile(path.join(ROUTES, 'examples', group, file), 'utf-8');
            // these need parts of the docs website, such as its form controls
            if (/from '(?:\$|\.\.?\/(?!types'))/.test(source)) continue;

            const module = source.match(/<script\b[^>]*\bmodule\b[^>]*>([\s\S]*?)<\/script>\s*/);
            const title = readString(module?.[1], 'title') ?? file;
            const description = readString(module?.[1], 'description');
            const datasets = Object.fromEntries(
                [...(module?.[1] ?? '').matchAll(/(\w+):\s*'\/data\/([^']+)'/g)].map((d) => [
                    d[1],
                    d[2]
                ])
            );
            const columns = [];
            for (const [name, dataset] of Object.entries(datasets)) {
                const description = await describeDataset(dataset);
                if (description) columns.push(`${name}: ${description}`);
            }
            const header = [title, stripHtml(description), ...columns].filter(Boolean);
            const code = fixImports(module ? source.replace(module[0], '') : source);
            const id = `${group}/${file.replace('.svelte', '')}`;
            await mkdir(path.join(PACKAGE, 'examples', group), { recursive: true });
            await writeFile(
                path.join(PACKAGE, 'examples', `${id}.svelte`),
                `<!--\n${header.map((line) => `    ${line}`).join('\n')}\n-->\n${code.trim()}\n`
            );
            examples.push({ id, title });
        }
    }
    await writeFile(
        path.join(PACKAGE, 'examples/types.ts'),
        fixImports(await readFile(path.join(ROUTES, 'examples/types.ts'), 'utf-8'))
    );
    return examples.sort((a, b) => a.id.localeCompare(b.id));
}

function buildIndex(pages, examples) {
    const section = (name, title) => [
        `## ${title}`,
        '',
        ...pages
            .filter((page) => page.id.startsWith(name))
            .map((page) =>
                [`- [${page.title}](./${page.id}.md)`, page.description].filter(Boolean).join(': ')
            ),
        ''
    ];
    const groups = Map.groupBy(examples, (example) => example.id.split('/')[0]);
    return [
        '# SveltePlot documentation',
        '',
        'Start with the [guide](../guide.md). All props and their types are in `../dist/marks/<Mark>.svelte.d.ts`, ' +
            'the options of `<Plot>` in `../dist/types/plot.d.ts`, and scale options in `../dist/types/scale.d.ts`.',
        '',
        ...section('getting-started', 'Setup'),
        ...section('features', 'Features'),
        ...section('marks', 'Marks'),
        ...section('transforms', 'Transforms'),
        '## Examples',
        '',
        'Complete components. The comment at the top lists the columns of the data.',
        '',
        ...[...groups].map(
            ([group, items]) =>
                `- **${group}:** ${items.map((d) => `[${d.title}](../examples/${d.id}.svelte)`).join(', ')}`
        ),
        ''
    ].join('\n');
}

/** Turns the live examples of the website into components that get their data as props. */
async function convertMarkdown(body, links) {
    const parts = body.split(/^(```[^\n]*\n[\s\S]*?^```[ \t]*$)/m);
    const out = [];
    for (let i = 0; i < parts.length; i++) {
        const block = parts[i].match(/^```([^\n]*)\n([\s\S]*?)^```[ \t]*$/m);
        if (!block || !parts[i].startsWith('```')) {
            out.push(convertProse(parts[i], links));
            continue;
        }
        let [, info, code] = block;
        const isLive = /\blive\b/.test(info);
        // live examples are often followed by a shorter version for display
        const next = parts[i + 2];
        const hasShortVersion =
            isLive && parts[i + 1]?.trim() === '' && /^```svelte(?![^\n]*live)/.test(next ?? '');
        if (hasShortVersion) i += 2;
        out.push(`\`\`\`${info.split(/[\s-]/)[0]}\n${await convertCode(code)}\`\`\``);
    }
    return out
        .join('')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function convertProse(text, links) {
    return text
        .replace(/^<script\b[\s\S]*?^<\/script>\n/gm, '')
        .replace(/^<[A-Z]\w* \/>\n/gm, '')
        .replace(/^\[fork\]\([^)]*\)\s*$/gim, '')
        .replace(/^:::(\w+)([^\n]*)\n([\s\S]*?)^:::[ \t]*$/gm, (_, type, title, content) => {
            const label = title.trim() || type[0].toUpperCase() + type.slice(1);
            return `**${label}:** ${content.trim()}\n`;
        })
        .replace(/\]\((\.?\/[^)\s]*)\)/g, (_, url) => `](${links(url)})`);
}

async function convertCode(code) {
    const datasets = [];
    code = fixImports(code)
        .replace(/^\s*import \{ page \} from '\$app\/state';\n/m, '')
        .replace(/^\s*testid="[^"]*"\n/gm, '')
        .replace(/ testid="[^"]*"/g, '')
        .replace(
            /(?:let|const) \{([^}]*)\}(?:: [^=]+)? = \$derived\(\s*page\.data\.data(?: as [^)]+)?\s*\)(?: as \w+)?;/g,
            (_, names) => {
                datasets.push(...names.split(',').map((name) => name.split(':')[0].trim()));
                return `let {${names}} = $props();`;
            }
        );
    code = replaceWebsiteImports(code);
    const columns = [];
    for (const name of datasets.filter(Boolean)) {
        const description =
            (await describeDataset(`${name}.csv`)) ?? (await describeDataset(`${name}.json`));
        if (description) columns.push(`${name}: ${description}`);
    }
    return columns.length ? `<!-- ${columns.join('\n     ')} -->\n${code}` : code;
}

/** Form controls and helpers of the website can't be imported in other projects. */
function replaceWebsiteImports(code) {
    return code.replace(
        /^( *)import (?:type )?(?:\{([^}]*)\}|(\w+)) from '(?:\$shared\/|\.\.?\/)[^']*';\n/gm,
        (statement, indent, names, name) => {
            const rest = code.replace(statement, '');
            const used = (name ?? names)
                .split(',')
                .map((d) => d.trim())
                .filter((d) => d && new RegExp(`\\b${d}\\b`).test(rest));
            return used.length
                ? `${indent}// ${used.join(' and ')}: from the docs website, replace with your own\n`
                : '';
        }
    );
}

async function describeDataset(file) {
    if (!descriptions.has(file)) {
        let description = null;
        if (file.endsWith('.csv')) {
            const text = await readFile(path.join(DATA, file), 'utf-8').catch(() => null);
            if (text) {
                const rows = csvParse(text, autoType);
                description = `{ ${rows.columns
                    .map((column) => {
                        const value = rows.find((row) => row[column] != null)?.[column];
                        const type = value instanceof Date ? 'Date' : typeof value;
                        return `${/^\w+$/.test(column) ? column : JSON.stringify(column)}: ${type}`;
                    })
                    .join(', ')} }[]`;
            }
        } else {
            const text = await readFile(path.join(DATA, file), 'utf-8').catch(() => null);
            const type = text && JSON.parse(text).type;
            if (type) description = type === 'Topology' ? 'TopoJSON' : `GeoJSON ${type}`;
        }
        descriptions.set(file, description);
    }
    return descriptions.get(file);
}

function fixImports(code) {
    return code
        .replace(/'svelteplot\/types'/g, "'svelteplot/types/index.js'")
        .replace(/'svelteplot\/types\/(\w+)'/g, "'svelteplot/types/$1.js'");
}

function resolveLink(url, from, pages, exampleIds) {
    if (url.startsWith('./')) url = `/${path.posix.dirname(from)}/${url.slice(2)}`;
    const [pathname, hash] = url.slice(1).split('#');
    const target = pages.has(pathname)
        ? `docs/${pathname}.md`
        : exampleIds.has(pathname.replace('examples/', ''))
          ? `${pathname}.svelte`
          : null;
    if (!target) return SITE + url;
    const relative = path.posix.relative(path.posix.dirname(`docs/${from}`), target);
    return (relative.startsWith('.') ? relative : `./${relative}`) + (hash ? `#${hash}` : '');
}

function parseFrontmatter(source) {
    const match = source.match(/^---\n([\s\S]*?)\n---\n/);
    const frontmatter = {};
    let list = null;
    for (const line of (match?.[1] ?? '').split('\n')) {
        const item = line.match(/^\s+- (.+)$/);
        const entry = line.match(/^(\w+):\s*(.*)$/);
        if (item && list) list.push(item[1].trim());
        else if (entry) {
            list = entry[2] ? null : [];
            frontmatter[entry[1]] = list ?? entry[2].trim().replace(/^(['"])(.*)\1$/, '$2');
        }
    }
    return { frontmatter, body: match ? source.slice(match[0].length) : source };
}

function summarize({ description }, body) {
    if (description) return description;
    const paragraph = body.split(/\n{2,}/).find((text) => /^[A-Z*_]/.test(text.trim()));
    const text = stripHtml(paragraph)
        ?.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_]{1,2}(\w[^*_]*)[*_]{1,2}/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
    return text?.match(/^.*?[.:](?=\s|$)/)?.[0].replace(/:$/, '.') ?? text;
}

function readString(code, name) {
    return code
        ?.match(
            new RegExp(`export (?:const|let) ${name}\\s*=\\s*(['"\`])([\\s\\S]*?)(?<!\\\\)\\1`)
        )?.[2]
        .replace(/\\(['"`])/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

function stripHtml(text) {
    return text?.replace(/<[^>]+>/g, '').replace(/-->/g, '');
}
