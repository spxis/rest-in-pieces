import type { Page } from '@playwright/test';

/** Chooses a language in the header's picker. */
export async function chooseLanguage(page: Page, language: 'en' | 'ja') {
  const picker = page.locator('header kazoku-language-picker');
  await picker.locator('button.opener').click();
  await picker.locator(`button[data-v="${language}"]`).click();
}

/** Opens the header's Menu, which holds the page links on a phone and the theme everywhere. */
export async function openMenu(page: Page) {
  await page.locator('header kazoku-menu.fam-menu button.opener').click();
}
