import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the correct title', async ({ page }) => {
    // Check that the page title is correct
    await expect(page).toHaveTitle('Tailspin Toys - Crowdfunding your new favorite game!');
  });

  test('should display the main heading', async ({ page }) => {
    // Check that the main page heading is present
    await expect(page.getByRole('heading', { name: 'Welcome to Tailspin Toys', exact: true })).toBeVisible();
  });

  test('should display the site branding in header', async ({ page }) => {
    // Check that the site branding is present in the header (no longer an h1)
    await expect(page.getByText('Tailspin Toys').first()).toBeVisible();
  });

  test('should display the welcome message', async ({ page }) => {
    // Check that the welcome message is present using more specific locator
    await expect(page.getByText('Find your next game! And maybe even back one! Explore our collection!')).toBeVisible();
  });

  test('should filter games by one or more categories', async ({ page }) => {
    const cards = page.getByTestId('game-card');
    await expect(cards.first()).toBeVisible();

    const categoryOptionLabels = page.locator('[data-testid^="category-filter-option-"] span');
    const categoryCount = await categoryOptionLabels.count();
    expect(categoryCount).toBeGreaterThan(0);

    const firstCategory = await categoryOptionLabels.nth(0).innerText();
    await page.getByLabel(firstCategory, { exact: true }).check();

    const visibleCategoryNames = await page
      .locator('[data-testid="game-card"]:visible [data-testid="game-category"]')
      .allInnerTexts();
    expect(visibleCategoryNames.length).toBeGreaterThan(0);
    expect(visibleCategoryNames.every((name) => name === firstCategory)).toBeTruthy();

    if (categoryCount > 1) {
      const secondCategory = await categoryOptionLabels.nth(1).innerText();
      await page.getByLabel(secondCategory, { exact: true }).check();

      const visibleWithTwoCategories = await page
        .locator('[data-testid="game-card"]:visible [data-testid="game-category"]')
        .allInnerTexts();
      expect(visibleWithTwoCategories.length).toBeGreaterThan(0);
      expect(visibleWithTwoCategories.every((name) => name === firstCategory || name === secondCategory)).toBeTruthy();
    }
  });

  test('should combine category and publisher filters', async ({ page }) => {
    const firstCard = page.getByTestId('game-card').first();
    await expect(firstCard).toBeVisible();

    const categoryName = await firstCard.getByTestId('game-category').innerText();
    const publisherName = await firstCard.getByTestId('game-publisher').innerText();

    await page.getByLabel(categoryName, { exact: true }).check();
    await page.getByTestId('publisher-filter-select').selectOption({ label: publisherName });

    const visibleGameMetadata = await page.locator('[data-testid="game-card"]:visible').evaluateAll((elements) =>
      elements.map((element) => ({
        categoryName: element.querySelector('[data-testid="game-category"]')?.textContent?.trim() ?? null,
        publisherName: element.querySelector('[data-testid="game-publisher"]')?.textContent?.trim() ?? null,
      })),
    );

    expect(visibleGameMetadata.length).toBeGreaterThan(0);
    expect(
      visibleGameMetadata.every(
        (game) => game.categoryName === categoryName && game.publisherName === publisherName,
      ),
    ).toBeTruthy();
  });
});
