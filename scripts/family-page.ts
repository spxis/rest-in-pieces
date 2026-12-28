// The family's header, tabs and footer for the playground, the embed builder and the demo pages.
import { readFileSync } from 'node:fs';
import {
  FAMILY_SCRIPT,
  familyFooter,
  familyHead,
  familyHeader,
  familyUnreviewed,
  withFamilyTabs,
} from '@johnmorrisdotca/kazoku-ui/family-template';

const id = 'rest-in-pieces';
const PAGES_URL = 'https://spxis.github.io/rest-in-pieces/';
const site = JSON.parse(readFileSync(new URL('../apps/api/docs/site.json', import.meta.url), 'utf8')) as Record<
  'pitch' | 'name' | 'credits',
  { en: string; ja: string; href: string }
>;

const WORDS = {
  en: {
    pitch: site.pitch.en,
    name: site.name.en,
    nameLink: 'About the name',
    foot: 'The API runs inside this page or on your own computer. All people, companies and orders are made up.',
    pagePlayground: 'Playground',
    pageDocs: 'Docs',
    pageApi: 'API',
    pageHttp: 'HTTP requests',
    pageSetup: 'Setup builder',
    pageEmbed: 'Embed builder',
    pageDemo: 'Demo pages',
    pageFixtures: 'Ready-made files',
    pageStatic: 'Static API',
  },
  ja: {
    pitch: site.pitch.ja,
    name: site.name.ja,
    nameLink: '名前について',
    foot: 'APIはこのページの中か、お使いのパソコンで動きます。人物、会社、注文はすべて架空のものです。',
    pagePlayground: 'プレイグラウンド',
    pageDocs: 'ドキュメント',
    pageApi: 'API',
    pageHttp: 'HTTPリクエスト',
    pageSetup: 'セットアップビルダー',
    pageEmbed: '埋め込みを作る',
    pageDemo: 'デモページ',
    pageFixtures: '作成済みのファイル',
    pageStatic: '静的API',
  },
};

// A server build has no guides of its own, so its links to them are full addresses, which the family's script leaves alone.
const docsLinks = `(function(){var set=function(){document.querySelectorAll('a[href^="${PAGES_URL}docs/"]').forEach(function(a){a.href="${PAGES_URL}docs/"+(document.documentElement.lang==="ja"?"ja/":"")+"index.html"})};set();document.addEventListener("kazoku-languagechange",set)})();`;

/**
 * Fills a page's family markers. `up` is the way from the page to the site's root, and `published` is false for the
 * playground a server carries, whose guides and ready-made files are only on the public site.
 */
export function familyPage(
  html: string,
  { up = '', published = true, words = true }: { up?: string; published?: boolean; words?: boolean } = {},
): string {
  const root = published ? up : PAGES_URL;
  const header = familyHeader({
    id,
    links: [
      ...(html.includes('<!--family:tabs-->') ? [] : [{ href: up || './', say: 'pagePlayground' }]),
      { href: `${root}docs/index.html`, say: 'pageDocs' },
      { href: `${root}api.html`, say: 'pageApi' },
      { href: published ? `${up}api/docs/` : '/docs', say: 'pageHttp', group: 'resources' },
      { href: `${root}demo/builder.html`, say: 'pageSetup', group: 'resources' },
      { href: `${up}builder.html`, say: 'pageEmbed', group: 'resources' },
      { href: `${root}demo/`, say: 'pageDemo', group: 'resources' },
      { href: `${root}fixtures/index.json`, say: 'pageFixtures', group: 'resources' },
      { href: `${root}api/index.json`, say: 'pageStatic', group: 'resources' },
    ],
  });
  const { en, ja, href } = site.credits;
  const cards = `${up}cards/`;
  const parts: Record<string, string> = {
    header,
    unreviewed: familyUnreviewed({ id }),
    footer: familyFooter({ id, credits: en, creditsJa: ja, creditsHref: href, cards }),
    script: `<script>${FAMILY_SCRIPT}</script>\n<script>var pageWords = ${JSON.stringify(WORDS)};${words ? `familyLanguage({ id: "${id}", words: pageWords });${docsLinks}` : ''}</script>`,
  };
  const page = html
    .replaceAll('%ROOT%', root)
    .replaceAll('%HTTP%', published ? `${up}api/docs/` : '/docs')
    .replace(/<!--family:(header|unreviewed|footer|script)-->/g, (_, part: string) => parts[part] ?? '');
  return page.includes('<!--family:tabs-->')
    ? withFamilyTabs(page, { id, cards, docs: `${root}docs/index.html`, api: `${root}api.html` })
    : page;
}

export { familyHead };
