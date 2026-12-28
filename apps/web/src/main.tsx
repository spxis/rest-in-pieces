import '@johnmorrisdotca/kazoku-ui/family.css';
import '@johnmorrisdotca/kazoku-ui/menu/define';
import '@johnmorrisdotca/kazoku-ui/language-picker/define';
import '@johnmorrisdotca/kazoku-ui/theme-switch/define';
import '@johnmorrisdotca/kazoku-ui/page-frame/define';
import './style.css';
import { lazy, type ReactNode, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LocaleProvider } from './i18n/LocaleProvider.tsx';
import { tabFor } from './lib/route.ts';

const UseCasesPage = lazy(() => import('./components/UseCasesPage.tsx'));

// Written out rather than read from IN_BROWSER so every other build drops the API bundle entirely.
if (import.meta.env.MODE === 'pages') (await import('./lib/inBrowserApi.ts')).installInBrowserApi();

const mount = (id: string, page: ReactNode) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} was not found`);
  createRoot(element).render(
    <StrictMode>
      <LocaleProvider>{page}</LocaleProvider>
    </StrictMode>,
  );
};

/** Opens the tab an address asks for when its hash is not the tab's own name, and leaves the address as it is. */
function openTab() {
  const { pathname, search, hash, href } = window.location;
  const tab = tabFor(pathname, search, hash);
  if (!tab) return;
  window.history.replaceState(window.history.state, '', `#${tab}`);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  window.history.replaceState(window.history.state, '', href);
}

const examples = document.getElementById('examples');
let shown = false;
/** The use cases start their animations when their tab is first opened. */
const showExamples = () => {
  if (shown || !examples || examples.hidden) return;
  shown = true;
  mount(
    'examples-root',
    <Suspense fallback={null}>
      <UseCasesPage />
    </Suspense>,
  );
};

document.addEventListener('family-tab', showExamples);
window.addEventListener('hashchange', openTab);
window.addEventListener('popstate', openTab);
openTab();
showExamples();
mount('root', <App />);
