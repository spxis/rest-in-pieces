// Shared by the demo pages: the language, which the header's picker sets on the page, and the words.
import { fill, WORDS } from './words.js';

/** The language the header's picker chose. */
export const currentLang = () => (document.documentElement.lang === 'ja' ? 'ja' : 'en');

export const say = (key, values) => fill(WORDS[currentLang()][key] ?? WORDS.en[key] ?? key, values);

/** Puts the words on every element that names a key: data-say (text), data-say-label (aria-label), data-say-title (title), data-say-placeholder. */
export function applyWords(root = document) {
  for (const [attribute, set] of [
    [
      'data-say',
      (element, text) => {
        element.textContent = text;
      },
    ],
    ['data-say-label', (element, text) => element.setAttribute('aria-label', text)],
    ['data-say-title', (element, text) => element.setAttribute('title', text)],
  ]) {
    for (const element of root.querySelectorAll(`[${attribute}]`)) {
      const key = element.getAttribute(attribute);
      if (key in WORDS.en) set(element, say(key));
    }
  }
}

/** Writes the page's words, and writes them again after a language change. `redraw` then runs too. */
export function wireChrome(redraw) {
  document.addEventListener('kazoku-languagechange', () => {
    applyWords();
    redraw?.();
  });
  applyWords();
}

/** Copies text; reports whether the browser allowed it. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
