import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';

test.describe('Checkout flow', () => {
  // Shared login step — a fixture (or test.beforeEach) is the idiomatic way
  // to avoid repeating setup across every test in a file.
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('adding an item updates the cart badge', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addToCartButton('sauce-labs-backpack').click();

    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('full checkout: add item, fill info, complete order', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addToCartButton('sauce-labs-backpack').click();
    await inventoryPage.goToCart();

    await expect(page).toHaveURL(/cart\.html/);
    await cartPage.checkoutButton.click();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await cartPage.fillCheckoutInfo('Ada', 'Lovelace', '12345');

    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await cartPage.finishCheckout();

    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(cartPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('products can be sorted price low to high', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortBy('lohi');

    const prices = await page.locator('[data-test="inventory-item-price"]').allTextContents();
    const numeric = prices.map((p) => parseFloat(p.replace('$', '')));
    const sorted = [...numeric].sort((a, b) => a - b);

    expect(numeric).toEqual(sorted);
  });
});
