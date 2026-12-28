import { expect, test } from '@playwright/test';
import { chooseLanguage, openMenu } from './header.helpers.ts';

for (const width of [1200, 390]) {
  for (const language of ['en', 'ja'] as const) {
    test(`native Docs to generated types and back at ${width}px in ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');
      await expect(page.getByText('IN-BROWSER API', { exact: true })).toBeVisible();
      if (language === 'ja') await chooseLanguage(page, 'ja');
      if (width === 390) await openMenu(page);
      const docs = page
        .locator('header')
        .getByRole('link', { name: language === 'ja' ? 'ドキュメント' : 'Docs', exact: true });
      await expect(docs).toHaveAttribute('href', `docs/${language === 'ja' ? 'ja/' : ''}index.html`);
      const dimensions = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      expect(dimensions[0]).toBeLessThanOrEqual(dimensions[1]);
      await docs.click();
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await page
        .locator('.docs-content')
        .getByRole('link', { name: '@johnmorrisdotca/rest-in-pieces/types', exact: true })
        .click();
      await page.locator('.docs-content').getByRole('link', { name: 'paths', exact: true }).click();
      await expect(page.locator('h1')).toHaveText(language === 'ja' ? 'paths型' : 'pathstype');
      await expect(
        page.locator('a[href="https://github.com/spxis/rest-in-pieces/blob/main/apps/api/scripts/docs-openapi.ts"]'),
      ).toBeVisible();
      if (width === 390) await openMenu(page);
      await page
        .locator('header')
        .getByRole('link', { name: language === 'ja' ? 'デモ' : 'Demo', exact: true })
        .click();
      await expect(
        page.getByText(language === 'ja' ? 'ブラウザー内 API' : 'IN-BROWSER API', { exact: true }),
      ).toBeVisible();
    });
  }
}

test('the builder Docs link follows initial and live language', async ({ page }) => {
  await page.goto('./builder.html?lang=ja');
  const docs = page.locator('header nav > [data-say="pageDocs"]');
  await expect(docs).toHaveText('ドキュメント');
  await expect(docs).toHaveAttribute('href', 'docs/ja/index.html');
  await chooseLanguage(page, 'en');
  await expect(docs).toHaveAttribute('href', 'docs/index.html');
  await chooseLanguage(page, 'ja');
  await docs.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
});
