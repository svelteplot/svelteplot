import type { ResolvedTheme, ThemeVitePlugins } from '@sveltepress/vite';
// import type { DefaultThemeOptions, ThemeDefault } from './theme-default';
import admonitions from './markdown/admonitions.js';
import anchors from './markdown/anchors.js';
import codeImport from './markdown/code-import.js';
import highlighter, { initHighlighter } from './markdown/highlighter.js';
import installPkg from './markdown/install-pkg.js';
import links from './markdown/links.js';
import liveCode from './markdown/live-code.js';
import mathml from './markdown/mathml.js';
import remarkMath from 'remark-math';
import createPreCorePlugins from './vite-plugins/create-pre-core-plugins.js';

type HighlighterOptions = {
    languages?: unknown[];
    themeDark?: string;
    themeLight?: string;
    twoslash?: boolean | Record<string, unknown>;
};

type ThemeOptions = {
    i18n?: { footnoteLabel?: string; expansionTitle?: string };
    highlighter?: HighlighterOptions;
} & Record<string, unknown>;

export const themeOptionsRef: {
    value?: ThemeOptions;
} = {
    value: undefined
};

const defaultTheme = (options: ThemeOptions = {}): ResolvedTheme => {
    themeOptionsRef.value = options;
    const vitePlugins = (async (corePlugin) => [
        ...(await createPreCorePlugins(options)),
        corePlugin
    ]) as ThemeVitePlugins;
    return {
        name: 'svelteplot theme',
        globalLayout: '$theme/components/GlobalLayout.svelte',
        pageLayout: '$theme/components/PageShell.svelte',
        vitePlugins,
        remarkPlugins: [
            remarkMath,
            mathml,
            liveCode,
            admonitions,
            links,
            anchors,
            codeImport,
            installPkg
        ],
        highlighter,
        footnoteLabel: options?.i18n?.footnoteLabel
    } satisfies ResolvedTheme;
};

export { defaultTheme, highlighter, initHighlighter };
