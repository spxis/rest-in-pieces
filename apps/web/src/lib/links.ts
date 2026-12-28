import { trimBase } from './request.ts';

/** Where the project lives outside this page. */
export const REPO_URL = 'https://github.com/spxis/rest-in-pieces';

/**
 * The interactive API reference. A real server serves it at `/docs`; the in-browser API only answers
 * `fetch`, so on GitHub Pages the reference is the static copy at `api/docs/` beside the playground.
 */
export function docsUrl(apiBase: string, inBrowser: boolean, pageBase: string): string {
  return inBrowser ? `${pageBase}api/docs/` : `${trimBase(apiBase)}/docs`;
}
