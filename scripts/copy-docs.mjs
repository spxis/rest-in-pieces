// The shared docs build belongs to the SDK; Pages keeps its existing playground artifact directory.
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { familyPage } from './family-page.ts';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(repository, 'apps/api/site');
const to = resolve(repository, 'apps/web/dist-pages');
for (const file of ['docs', 'api.html', 'index.html', 'llms.txt', 'llms-full.txt', 'sitemap.xml']) {
  if (!existsSync(resolve(from, file))) throw new Error(`Build SDK documentation first: ${file} is missing`);
  cpSync(resolve(from, file), resolve(to, file), { recursive: true });
}
// The demo pages (demo/) are plain files, published beside the playground at /demo/ in the family's frame.
cpSync(resolve(repository, 'demo'), resolve(to, 'demo'), { recursive: true });
for (const page of ['index.html', 'builder.html']) {
  const file = resolve(to, 'demo', page);
  writeFileSync(file, familyPage(readFileSync(file, 'utf8'), { up: '../' }));
}
