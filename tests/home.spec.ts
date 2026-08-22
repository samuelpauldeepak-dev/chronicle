import { test, expect } from '@playwright/test'

test('homepage has correct title and links', async ({ page }) => {
  await page.goto('http://localhost:3000/')

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Chronicle/)

  // Expect the page to have the main brand text
  await expect(page.locator('text=Chronicle').first()).toBeVisible()

  // Check login link is present (first one in header)
  const signInLink = page.getByRole('link', { name: 'Sign In' }).first()
  await expect(signInLink).toBeVisible()

  // Check get started link is present (first one in header)
  const getStartedLink = page.getByRole('link', { name: 'Get Started' }).first()
  await expect(getStartedLink).toBeVisible()
})
