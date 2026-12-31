import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const sections = [
  { link: 'Notes', message: 'No notes yet' },
  { link: 'Practice', message: 'No questions yet' },
  { link: 'Tracker', message: 'Nothing to track yet' },
];

test('opens every section from the navigation', async ({ page }) => {
  await page.goto('/');
  for (const { link, message } of sections) {
    await page.getByRole('navigation').getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { level: 1, name: link })).toBeVisible();
    await expect(page.getByRole('heading', { name: message })).toBeVisible();
    await expect(page).toHaveTitle(`${link} | PrepVault`);
  }
});

test('opens a section directly by its address', async ({ page }) => {
  await page.goto('/practice');
  await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
});

test('fits the screen, with navigation at the bottom on mobile and at the side otherwise', async ({
  page,
}) => {
  await page.goto('/notes');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const scrollsSideways = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(scrollsSideways).toBe(false);

  const screen = page.viewportSize();
  const nav = await page.locator('pv-navigation').boundingBox();
  if (!screen || !nav) throw new Error('The navigation is not visible');
  if (screen.width < 768) {
    expect(Math.round(nav.y + nav.height)).toBe(screen.height);
  } else {
    expect(nav.x).toBe(0);
    expect(nav.width).toBeLessThan(screen.width / 3);
  }
});

test('loads one shared copy of Angular and obeys the security policy', async ({ page }) => {
  const problems: string[] = [];
  const angularCopies = new Set<string>();
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('request', (request) => {
    if (/_angular_core\.[^/]+\.js$/.test(request.url())) angularCopies.add(request.url());
  });

  await page.goto('/notes');
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible();
  await page.getByRole('link', { name: 'Tracker' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tracker' })).toBeVisible();

  expect(angularCopies.size).toBe(1);
  expect(problems).toEqual([]);
});

test('shows an error with a working retry when a section cannot load', async ({ page }) => {
  await page.route('**/mfe/practice/**', (route) => route.abort());
  await page.goto('/notes');
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible();

  await page.getByRole('link', { name: 'Practice' }).click();
  await expect(page.getByRole('heading', { name: 'This section could not load' })).toBeVisible();

  await page.unroute('**/mfe/practice/**');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
});

test('reaches all three real services through the proxy', async ({ page }) => {
  const wake = page.waitForResponse('**/api/system/wake');
  await page.goto('/');
  expect(await (await wake).json()).toEqual({
    status: 'ready',
    services: { gateway: 'up', notes: 'up', practice: 'up' },
  });
});

test('says the server is starting, then removes the message', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/system/wake', (route) =>
    ++calls === 1
      ? route.fulfill({ status: 503, json: { error: { code: 'SERVER_STARTING', message: '' } } })
      : route.continue(),
  );
  await page.goto('/');
  await expect(page.getByText('The server is starting.')).toBeVisible();
  await expect(page.getByText('The server is starting.')).toBeHidden({ timeout: 15_000 });
});

test('shows a helpful page for unknown addresses', async ({ page }) => {
  await page.goto('/does-not-exist');
  await page.getByRole('link', { name: 'Go to notes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible();
});

test('lets keyboard users skip to the content', async ({ page }) => {
  await page.goto('/notes');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('has no WCAG AA problems, including colour contrast', async ({ page }) => {
  await page.route('**/api/system/wake', (route) => route.fulfill({ status: 503, body: '' }));
  for (const address of ['/notes', '/does-not-exist']) {
    await page.goto(address);
    await expect(page.getByText('The server is starting.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(violations).toEqual([]);
  }
});
