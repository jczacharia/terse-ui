import { expect, test } from '@playwright/test';

test.describe('BtnPage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/btn');
  });

  test('ensure control is working', async ({ page }) => {
    const div = page.locator('app-btn-page div.c-color');

    // Wait for the div to be visible
    await expect(div).toBeVisible();

    // Move mouse outside the viewport to ensure we're not hovering anything
    await page.mouse.move(-100, -100);

    // Verify div has red background color initially (not hovered)
    await expect(div).toHaveCSS('background-color', 'rgb(255, 0, 0)');

    // Hover over the div
    await div.hover();

    // Verify div has green background color when hovered
    await expect(div).toHaveCSS('background-color', 'rgb(0, 255, 0)');

    // Move mouse away and verify it returns to red
    await page.mouse.move(-100, -100);
    await expect(div).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  });

  test('ensure tw-control is working', async ({ page }) => {
    const span = page.locator('app-btn-page span');
    await expect(span).toHaveClass('bg-[red] hover:bg-[green]');

    // Wait for the span to be visible
    await expect(span).toBeVisible();

    // Move mouse outside the viewport to ensure we're not hovering anything
    await page.mouse.move(-100, -100);

    // Verify span has red background color initially (not hovered)
    await expect(span).toHaveCSS('background-color', 'rgb(255, 0, 0)');

    // Hover over the span
    await span.hover();

    // Verify span has green background color when hovered
    await expect(span).toHaveCSS('background-color', 'rgb(0, 128, 0)');

    // Move mouse away and verify it returns to red
    await page.mouse.move(-100, -100);
    await expect(span).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  });

  test('ensure button is working', async ({ page }) => {
    const button = page.locator('app-btn-page button');

    // Wait for the button to be visible
    await expect(button).toBeVisible();

    // Move mouse outside the viewport to ensure we're not hovering anything
    await page.mouse.move(-100, -100);

    // Verify button has red background color initially (not hovered)
    await expect(button).not.toHaveCSS('background-color', 'rgb(0, 0, 255)');

    // Hover over the button
    await button.hover();

    // Verify button has green background color when hovered
    await expect(button).toHaveClass('bg-[blue]');
    await expect(button).toHaveCSS('background-color', 'rgb(0, 0, 255)');

    // Move mouse away and verify it returns to red
    await page.mouse.move(-100, -100);
    await expect(button).not.toHaveCSS('background-color', 'rgb(0, 0, 255)');
  });
});
