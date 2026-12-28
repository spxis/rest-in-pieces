import { USE_CASES } from './useCases.ts';

/** The front page's tabs, by the name in the address: `#examples`. */
export type Tab = 'try' | 'examples' | 'more' | 'use';
const TABS: readonly string[] = ['try', 'examples', 'more', 'use'];

/** The query that opens the use cases anywhere the app is served from `/`, such as the npm package and Docker. */
const VIEW_PARAM = 'view';
const USE_CASES_VIEW = 'use-cases';

/** Whether a hash holds a shared playground setup, such as `#endpoint=users&limit=5`. */
export const isSetupHash = (hash: string): boolean => hash.includes('=');

/**
 * The tab an address asks for when its hash is not the tab's own name, or null to leave the tabs alone.
 * A shared setup opens the playground. One use case (`#sign-in`), `…/use-cases/` (the GitHub Pages copy) and
 * `?view=use-cases` (everywhere else, since the API serves the app at `/` alone) open the examples.
 */
export function tabFor(pathname: string, search: string, hash: string): Tab | null {
  const name = hash.replace(/^#/, '');
  if (isSetupHash(name)) return 'try';
  if (TABS.includes(name)) return null;
  if (USE_CASES.some((useCase) => useCase.id === name)) return 'examples';
  const last = pathname.split('/').filter(Boolean).pop();
  return last === USE_CASES_VIEW || new URLSearchParams(search).get(VIEW_PARAM) === USE_CASES_VIEW ? 'examples' : null;
}
