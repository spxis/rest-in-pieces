import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { familyBlockOf, familyReadmeBlock } from '@johnmorrisdotca/kazoku-ui/family-readme';
import {
  FAMILY,
  FAMILY_GROUPS,
  FAMILY_TEMPLATE_VERSION,
  familyFooter,
} from '@johnmorrisdotca/kazoku-ui/family-template';
import { familyPage } from './family-page.ts';

const { credits } = JSON.parse(readFileSync('apps/api/docs/site.json', 'utf8'));
const front = readFileSync('apps/web/index.html', 'utf8');
const PAGES_URL = 'https://spxis.github.io/rest-in-pieces/';

describe('the shared family list', () => {
  it('uses the current shared template', () => {
    assert.equal(FAMILY_TEMPLATE_VERSION, '2026-12-28');
  });
  it('lists every member once, grouped and alphabetical', () => {
    assert.equal(FAMILY.length, 55);
    assert.deepEqual(FAMILY_GROUPS.flatMap((group) => group.members).sort(), FAMILY.map((one) => one.id).sort());
    assert.equal(new Set(FAMILY.map((one) => one.id)).size, FAMILY.length);
    for (const group of FAMILY_GROUPS) assert.deepEqual(group.members, [...group.members].sort());
    const footer = familyFooter({ id: 'rest-in-pieces', credits: credits.en, creditsJa: credits.ja });
    assert.ok(footer.includes('href="https://spxis.github.io/rest-in-pieces/"'));
    assert.equal(footer.match(/aria-current="page"/g).length, 1);
  });
  it('keeps the README list generated from the shared template', () => {
    assert.equal(familyBlockOf(readFileSync('README.md', 'utf8')), familyReadmeBlock('rest-in-pieces'));
  });
});

describe('the front page', () => {
  const published = familyPage(front);
  const served = familyPage(front, { published: false });

  it('has the header, the four tabs with the playground first, and the footer with its credits', () => {
    for (const page of [published, served]) {
      assert.deepEqual(
        [...page.matchAll(/role="tab" id="tab-(\w+)"/g)].map((found) => found[1]),
        ['try', 'examples', 'more', 'use'],
      );
      assert.equal(page.match(/<h1/g).length, 1);
      assert.ok(page.includes(credits.en) && page.includes(credits.ja) && page.includes(credits.href));
      assert.doesNotMatch(page, /<!--(family|tab|\/family)|%ROOT%|%HTTP%/);
    }
  });

  it('links to its own guides and files on the public site, and to the public ones from a server', () => {
    for (const [file, say] of [
      ['docs/index.html', 'pageDocs'],
      ['api.html', 'pageApi'],
      ['fixtures/index.json', 'pageFixtures'],
      ['api/index.json', 'pageStatic'],
      ['demo/builder.html', 'pageSetup'],
      ['demo/', 'pageDemo'],
    ]) {
      assert.ok(published.includes(`<a href="${file}" data-say="${say}">`), file);
      assert.ok(served.includes(`<a href="${PAGES_URL}${file}" data-say="${say}">`), file);
    }
    assert.ok(published.includes('<a href="api/docs/" data-say="pageHttp">'));
    assert.ok(served.includes('<a href="/docs" data-say="pageHttp">'));
    for (const page of [published, served]) assert.ok(page.includes('<a href="builder.html" data-say="pageEmbed">'));
  });

  it('carries every card picture it shows', () => {
    const cards = readdirSync('apps/web/public/cards');
    const shown = new Set([...published.matchAll(/src="cards\/([^"]+)"/g)].map((found) => found[1]));
    assert.deepEqual([...shown].sort(), cards.sort());
  });

  it('says every sentence of its own in both languages', () => {
    const count = (name) => front.match(new RegExp(`data-text-${name}="[^"]+"`, 'g')).length;
    assert.equal(count('en'), count('ja'));
  });
});
