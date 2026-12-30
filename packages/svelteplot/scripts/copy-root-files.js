import { copyFile } from 'node:fs/promises';

/**
 * Copies the README and license from the repository root into the package, so
 * that they are included in the published npm package. The copies are ignored
 * by git; edit the files in the root instead.
 */
for (const file of ['README.md', 'LICENSE.md']) {
    await copyFile(
        new URL(`../../../${file}`, import.meta.url),
        new URL(`../${file}`, import.meta.url)
    );
}
