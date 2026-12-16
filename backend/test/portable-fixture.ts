import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const repo = fileURLToPath(new URL('../../', import.meta.url));

// Recreate the portable module layout in the disposable fixture. Point its
// three backend imports at the source under test, even before a local build.
export async function portableSeed(directory: string) {
  await mkdir(join(directory, 'dist'));
  await writeFile(join(directory, 'package.json'), '{"type":"module"}');
  for (const name of ['db', 'validation', 'configurator-model']) {
    const url = new URL('../src/' + name + '.ts', import.meta.url);
    await writeFile(join(directory, 'dist', name + '.js'), `export * from '${url.href}';`);
  }
  for (const name of ['reference-vehicles.js', 'specs-europe.js', 'specs-other.js']) {
    await copyFile(join(repo, 'src', name), join(directory, name));
  }
  const script = join(directory, 'seed-catalog.mjs');
  await copyFile(join(repo, 'scripts', 'portable', 'seed-catalog.mjs'), script);
  const { seedPortableCatalog } = await import(pathToFileURL(script).href);
  return seedPortableCatalog;
}
