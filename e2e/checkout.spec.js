import { expect, test } from '@playwright/test';

test('logs in, places an order, and finds it in order history', async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Set TEST_USER_EMAIL and TEST_USER_PASSWORD in .env.test.local.'
    );
  }

  await page.goto('/login');
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page).toHaveURL(/\/$/);

  await page.goto('/cart');
  await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();

  const removeButtons = page.getByRole('button', { name: 'Remove' });
  while (await removeButtons.count()) {
    await removeButtons.first().click();
  }

  await page.goto('/');
  const addToCartButton = page
    .getByRole('button', { name: 'Add to cart' })
    .first();
  await expect(addToCartButton).toBeVisible();
  await addToCartButton.click();

  await expect(
    page.getByRole('button', { name: 'Added ✔' })
  ).toBeVisible();

  await page.getByRole('link', { name: /Cart \(/ }).click();
  await page.getByRole('button', { name: 'Place Order' }).click();

  const orderConfirmation = page.getByText(/^Order \d+$/);
  await expect(orderConfirmation).toBeVisible();
  const orderNumber = await orderConfirmation.textContent();

  await page.getByRole('link', { name: 'My Orders' }).click();
  await expect(page.getByRole('heading', { name: 'My Orders' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: orderNumber })
  ).toBeVisible();
});
