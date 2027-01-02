import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltepress } from '@sveltepress/vite';
import { defaultTheme } from './src/theme/index.js';
import { defineConfig } from 'vitest/config';
import { enhancedImages } from '@sveltejs/enhanced-img';
import sidebar from './config/sidebar.js';
import * as url from 'url';
const __dirname = url.fileURLToPath(new URL('.', import.meta.url));
import path from 'path';

export default defineConfig({
    resolve: {
        ...(process.env.VITEST
            ? {
                  conditions: ['browser']
              }
            : undefined),
        alias: [
            // svelteplot library
            {
                find: 'svelteplot',
                replacement: path.resolve(__dirname, './packages/svelteplot/src/index.js')
            },
            // @sveltejs/repl subpath exports
            {
                find: '@sveltejs/repl/bundler',
                replacement: path.resolve(__dirname, './packages/repl/src/lib/Bundler.svelte.ts')
            },
            {
                find: '@sveltejs/repl/editor',
                replacement: path.resolve(__dirname, './packages/repl/src/lib/Editor/Editor.svelte')
            },
            {
                find: '@sveltejs/repl/viewer',
                replacement: path.resolve(__dirname, './packages/repl/src/lib/Output/Viewer.svelte')
            },
            {
                find: '@sveltejs/repl/workspace',
                replacement: path.resolve(__dirname, './packages/repl/src/lib/Workspace.svelte.ts')
            },
            {
                find: '@sveltejs/repl/console',
                replacement: path.resolve(
                    __dirname,
                    './packages/repl/src/lib/Output/console/index.ts'
                )
            },
            // site-kit shim (components used inside the repl package)
            {
                find: '@sveltejs/site-kit/components',
                replacement: path.resolve(
                    __dirname,
                    './packages/repl/src/lib/site-kit/components/index.ts'
                )
            },
            {
                find: '@sveltejs/site-kit/codemirror',
                replacement: path.resolve(
                    __dirname,
                    './packages/repl/src/lib/site-kit/codemirror/index.js'
                )
            },
            {
                find: '@sveltejs/site-kit/polyfills',
                replacement: path.resolve(
                    __dirname,
                    './packages/repl/src/lib/site-kit/polyfills/index.ts'
                )
            },
            // docs app aliases
            {
                find: '$theme',
                replacement: path.resolve(__dirname, './src/theme')
            },
            {
                find: /^\$theme\/(.+)$/,
                replacement: path.resolve(__dirname, './src/theme') + '/$1'
            }
        ]
    },
    plugins: [
        enhancedImages(),
        sveltepress({
            theme: defaultTheme({
                logo: '/favicon.png',
                github: 'https://github.com/svelteplot/svelteplot',
                discord: 'https://discord.gg/pp2wRJqtHV',
                themeColor: {
                    light: '#ffffff',
                    dark: '#18181b',
                    primary: '#ed277c',
                    gradient: {
                        start: '#ed277c',
                        end: '#bf1e2d'
                    }
                },
                highlighter: {
                    themeLight: 'github-light',
                    themeDark: 'github-dark',
                    twoslash: false
                },
                navbar: [
                    //     {
                    //         title: 'Home',
                    //         to: '/'
                    //     },
                    //     {
                    //         title: 'Guide',
                    //         to: '/introduction'
                    //     }
                ],
                editLink: 'https://github.com/svelteplot/svelteplot/edit/main/src/routes:route',
                sidebar,
                preBuildIconifyIcons: {
                    carbon: ['ruler-alt', 'roadmap'],
                    ri: ['svelte-line', 'ruler-line'],
                    nonicons: ['typescript-16'],
                    emojione: ['artist-palette'],
                    'vscode-icons': [
                        'file-type-svelte',
                        'arrow-both',
                        'file-type-markdown',
                        'file-type-vite'
                    ]
                }
            }),

            // SvelteKit options, see https://svelte.dev/docs/kit/@sveltejs-kit-vite
            svelteKitOptions: {
                preprocess: [vitePreprocess({})],
                paths: {
                    base: /** @type {'' | `/${string}`} */ (process.env.BASE_PATH || ''),
                    relative: false
                },
                adapter: adapter({
                    strict: false
                }),
                alias: {
                    svelteplot: path.resolve(__dirname, './packages/svelteplot/src'),
                    '@sveltejs/repl/bundler': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/Bundler.svelte.ts'
                    ),
                    '@sveltejs/repl/editor': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/Editor/Editor.svelte'
                    ),
                    '@sveltejs/repl/viewer': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/Output/Viewer.svelte'
                    ),
                    '@sveltejs/repl/workspace': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/Workspace.svelte.ts'
                    ),
                    '@sveltejs/repl/console': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/Output/console/index.ts'
                    ),
                    '@sveltejs/site-kit/components': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/site-kit/components/index.ts'
                    ),
                    '@sveltejs/site-kit/codemirror': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/site-kit/codemirror/index.js'
                    ),
                    '@sveltejs/site-kit/polyfills': path.resolve(
                        __dirname,
                        './packages/repl/src/lib/site-kit/polyfills/index.ts'
                    ),
                    $shared: path.resolve(__dirname, './src/shared')
                }
            },

            // The theme has no search field that would use this index
            pagefind: false,

            siteConfig: {
                title: 'SveltePlot',
                description: 'The best visualizations are built with Svelte.'
            }

            // addInspect: true
        })
    ],

    server: {
        fs: {
            allow: ['.', 'packages/svelteplot/src', 'packages/repl/src']
        }
    },

    worker: {
        format: 'es'
    },

    optimizeDeps: {
        // These packages use `new URL("*.wasm", import.meta.url)` to load
        // WebAssembly. Vite's dep optimizer copies only the JS, leaving the
        // .wasm file behind, so the browser gets a 404. Excluding them keeps
        // import.meta.url pointing at the real node_modules location.
        exclude: ['@rollup/browser', 'tailwindcss']
    },

    css: {
        preprocessorOptions: {
            scss: {
                // additionalData: '@use "src/variables.scss" as *;'
            }
        }
    }
});
