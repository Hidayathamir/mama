import type { Page } from '@playwright/test'

// The menu remembers the last amount, so tests ask for the one they need.
export async function setAmount(page:Page,wanted:number) {
  for (let i=0;i<40;i++) {
    const now = Number.parseInt((await page.locator('#less + span').textContent())!)
    if (now===wanted) return
    await page.locator(now<wanted ? '#more' : '#less').tap()
  }
  throw new Error(`Amount ${wanted} was not reached`)
}
