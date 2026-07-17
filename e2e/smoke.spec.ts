import { expect, test } from '@playwright/test'

test('open from icon, switch via taskbar, minimize, close', async ({
  page,
}) => {
  await page.goto('/')

  // Open Email from its desktop icon.
  await page.getByRole('button', { name: 'Open Email' }).click()
  await expect(page.getByRole('region', { name: 'Email' })).toBeVisible()

  // The frame covers the desktop, so minimize before using the icons again.
  await page.getByRole('button', { name: 'Minimize Email' }).click()
  await expect(page.getByRole('region', { name: 'Email' })).toHaveCount(0)

  // Open Internet from its icon; only one application is visible at a time.
  await page.getByRole('button', { name: 'Open Internet' }).click()
  await expect(page.getByRole('region', { name: 'Internet' })).toBeVisible()

  // Switch to Email via the taskbar; Internet stays open in the background.
  const taskbar = page.getByRole('navigation', { name: 'Taskbar' })
  await taskbar.getByRole('button', { name: 'Email' }).click()
  await expect(page.getByRole('region', { name: 'Email' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Internet' })).toHaveCount(0)
  await expect(taskbar.getByRole('button', { name: 'Internet' })).toBeVisible()

  // Re-selecting the active taskbar entry minimizes it.
  await taskbar.getByRole('button', { name: 'Email' }).click()
  await expect(page.getByRole('region', { name: 'Email' })).toHaveCount(0)
  await expect(taskbar.getByRole('button', { name: 'Email' })).toBeVisible()

  // Reactivate and close Email; it leaves the taskbar.
  await taskbar.getByRole('button', { name: 'Email' }).click()
  await page.getByRole('button', { name: 'Close Email' }).click()
  await expect(taskbar.getByRole('button', { name: 'Email' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Email' })).toHaveCount(0)
})
