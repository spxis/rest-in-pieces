import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defaultServerConditions } from 'vite';
import { defineConfig } from 'vitest/config';
import { familyHead, familyPage } from '../../scripts/family-page.ts';
import { thirdPartyLicences } from '../../scripts/third-party-licences.mjs';
import apiPackage from '../api/package.json' with { type: 'json' };

/** The short SHA of the commit being built: GitHub's `GITHUB_SHA` in Actions, otherwise the checkout's HEAD. */
function commitSha(): string {
  const fromActions = process.env.GITHUB_SHA?.trim();
  if (fromActions) return fromActions.slice(0, 7);
  try {
    return execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { encoding: 'utf8', stdio: 'pipe' }).trim();
  } catch {
    return '';
  }
}

// Inside the workspace the playground uses the package's TypeScript sources, so nothing needs building first.
const SOURCE = 'rest-in-pieces:source';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    thirdPartyLicences({ title: 'Third-party licences of the playground' }),
    {
      name: 'family-page',
      transformIndexHtml(html: string) {
        return familyPage(
          html.replace('<!--family:head-->', () =>
            familyHead({
              id: 'rest-in-pieces',
              title: 'REST in Pieces — Fake REST API data for testing · sample table builder',
              description: 'Build a seeded sample-data table.',
            }),
          ),
          { published: mode === 'pages', words: !html.includes('/src/embed/builder.js') },
        );
      },
    },
  ],
  resolve: { conditions: [SOURCE, ...defaultClientConditions] },
  // Tests that run in Node rather than jsdom, such as the fixtures test, resolve as a server would.
  ssr: { resolve: { conditions: [SOURCE, ...defaultServerConditions] } },
  // GitHub Pages serves the project from /<repository>/; PAGES_BASE overrides it for a custom domain.
  base: mode === 'pages' ? (process.env.PAGES_BASE ?? '/rest-in-pieces/') : '/',
  // The playground shows the API package's version, and the Pages build the commit too, so a live build is identifiable.
  define: {
    __APP_VERSION__: JSON.stringify(apiPackage.version),
    __APP_COMMIT__: JSON.stringify(mode === 'pages' ? commitSha() : ''),
  },
  // This project's local ports are 6800–6899: 6800 is the API, 6801 the playground. See AGENTS.md.
  server: { port: 6801, strictPort: true },
  build: {
    target: 'es2022',
    rollupOptions: { input: { main: 'index.html', builder: 'builder.html', embed: 'embed/index.html' } },
    sourcemap: true,
    // The Pages build carries the whole API, fifteen Faker locales included, in a chunk loaded on first request,
    // so it is large by design: about 2 MB, 610 KB gzipped. The limit still warns if it grows much further.
    ...(mode === 'pages' ? { outDir: 'dist-pages', chunkSizeWarningLimit: 2100 } : {}),
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
}));
