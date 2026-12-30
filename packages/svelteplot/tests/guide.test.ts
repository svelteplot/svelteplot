import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';

const root = path.resolve(import.meta.dirname, '..');
const dir = path.join(root, 'tests/.guide');
const guide = await readFile(path.join(root, 'guide.md'), 'utf-8');
const samples = [...guide.matchAll(/^```svelte\n([\s\S]*?)^```/gm)].map((d) => d[1]);

describe('guide.md', () => {
    beforeAll(async () => {
        await mkdir(dir, { recursive: true });
        for (const [i, code] of samples.entries()) {
            await writeFile(path.join(dir, `Sample${i}.svelte`), code);
        }
    });

    afterAll(() => rm(dir, { recursive: true, force: true }));
    afterEach(() => vi.restoreAllMocks());

    it('has samples', () => {
        expect(samples.length).toBeGreaterThan(4);
    });

    it.each(samples.map((_, i) => i))(
        'sample %i renders without warnings',
        async (i) => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const { default: Sample } = await import(/* @vite-ignore */ `${dir}/Sample${i}.svelte`);
            const { container } = render(Sample);
            expect(container.querySelector('figure.svelteplot svg')).not.toBeNull();
            expect(container.querySelector('.error')?.textContent).toBeUndefined();
            expect(container.innerHTML).not.toMatch(/NaN|undefined/);
            const messages = [...warn.mock.calls, ...error.mock.calls].map((args) =>
                String(args[0])
            );
            expect(messages).toEqual([]);
            // the first import compiles the whole library, which can be slow on CI
        },
        30_000
    );
});
