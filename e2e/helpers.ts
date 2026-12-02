import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export interface PageIssues {
  pageErrors: string[]
  consoleErrors: string[]
}

/**
 * Starts collecting uncaught page errors and console errors. Call before
 * navigating; call `expectNoPageIssues` after the page has settled.
 */
export function trackPageIssues(page: Page): PageIssues {
  const issues: PageIssues = { pageErrors: [], consoleErrors: [] }
  page.on('pageerror', (error) => issues.pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') issues.consoleErrors.push(message.text())
  })
  return issues
}

const IGNORED_CONSOLE_ERRORS = [/Download the React DevTools/i]

export function expectNoPageIssues(issues: PageIssues) {
  const consoleErrors = issues.consoleErrors.filter(
    (text) => !IGNORED_CONSOLE_ERRORS.some((pattern) => pattern.test(text))
  )
  expect(issues.pageErrors, 'uncaught page errors').toEqual([])
  expect(consoleErrors, 'console errors').toEqual([])
}

/**
 * Collects every anchor href on the page and fails on malformed relationship
 * paths: literal `undefined`/`null`, or an empty path segment such as a
 * trailing slash produced by a missing slug.
 */
export async function collectAnchors(page: Page) {
  return page.locator('a[href]').evaluateAll((elements) =>
    elements.map((element) => ({
      href: element.getAttribute('href') || '',
      text: (element.textContent || '').trim().replace(/\s+/g, ' '),
    }))
  )
}

export async function expectHealthyAnchors(page: Page) {
  const anchors = await collectAnchors(page)
  const malformed = anchors.filter((anchor) => /undefined|null/i.test(anchor.href))
  expect(malformed, 'hrefs containing undefined/null').toEqual([])

  const emptySegments = anchors.filter((anchor) => {
    const path = anchor.href.split('?')[0].split('#')[0]
    if (!path.startsWith('/') || path === '/') return false
    return path.split('/').slice(1).some((segment) => segment === '')
  })
  expect(emptySegments, 'hrefs with an empty path segment').toEqual([])

  const emptyHrefs = anchors.filter((anchor) => anchor.href.trim() === '' || anchor.href === '#')
  expect(emptyHrefs, 'empty hrefs').toEqual([])

  return anchors
}

export async function gotoRoute(page: Page, path: string) {
  const response = await page.goto(path)
  expect(response, `response for ${path}`).not.toBeNull()
  expect(response!.status(), `status for ${path}`).toBe(200)
  await dismissCookieConsent(page)
  return response!
}

/**
 * The site shows a cookie consent dialog on first visit. Dismiss it so that
 * UI interactions are not blocked and the dialog's links are not audited.
 */
export async function dismissCookieConsent(page: Page) {
  const dialog = page.getByRole('dialog', { name: /cookie/i })
  if (!(await dialog.isVisible().catch(() => false))) return
  for (const name of ['Decline', 'Accept All']) {
    const button = dialog.getByRole('button', { name })
    if (await button.isVisible().catch(() => false)) {
      await button.click()
      return
    }
  }
}
