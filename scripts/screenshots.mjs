/**
 * Generate presentation-ready screenshots of AgroSorb with Playwright.
 *
 * Usage:
 *   npm install
 *   npx playwright install chromium   # once, if the browser is missing
 *   npm run screenshots
 *
 * Output: screenshots/*.png
 * Set REPORT_URL=http://localhost:5173 to capture an already-running server.
 */
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'screenshots')
const port = Number(process.env.REPORT_PORT ?? 4173)
const baseUrl = process.env.REPORT_URL ?? `http://127.0.0.1:${port}`

async function waitForServer(url, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`Dev server did not start at ${url}`)
}

async function setRange(page, label, value) {
  const slider = page.getByRole('slider', { name: label })
  await slider.evaluate((el, next) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, String(next))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}

async function capture(page, name) {
  await page.evaluate(() => document.fonts?.ready)
  await page.screenshot({ path: path.join(outDir, name), animations: 'disabled' })
  console.log(`  ✓ ${name}`)
}

async function main() {
  await mkdir(outDir, { recursive: true })

  let server
  if (!process.env.REPORT_URL) {
    const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js')
    server = spawn(process.execPath, [viteBin, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
      cwd: root,
      stdio: 'ignore',
    })
  }

  // The full "chromium" build (rather than the headless shell) keeps the
  // WebGL/Three.js scene alive while screenshots are taken on Windows.
  const browser = await chromium.launch({
    channel: 'chromium',
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-webgl',
    ],
  })

  try {
    await waitForServer(baseUrl)
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error(`  [browser] ${msg.text()}`)
    })

    console.log('Capturing screenshots…')

    // 1. Landing / main menu with the 3D farm backdrop
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.locator('h1').filter({ hasText: 'AgroSorb' }).waitFor()
    await page.waitForTimeout(2500)
    await capture(page, '01-landing.png')

    // 2. Landing modal: How It Works
    await page.getByRole('button', { name: 'How It Works' }).click()
    await page.getByRole('dialog', { name: 'How It Works' }).waitFor()
    await page.waitForTimeout(600)
    await capture(page, '02-how-it-works.png')
    await page.getByRole('button', { name: 'Close dialog' }).click()

    // 3. Simulation HUD + live 3D scene during rainfall
    await page.getByRole('button', { name: 'Start Simulation' }).click()
    await page.getByRole('button', { name: /Run Simulation/ }).waitFor()
    await page.waitForTimeout(2000)
    await setRange(page, 'Rainfall intensity', 0.8)
    await page.getByRole('button', { name: 'Rain', exact: true }).click()
    await page.waitForTimeout(2500)
    await capture(page, '03-simulation-rain.png')

    // 4. Filter configurator (media stack editor)
    await page.locator('button[aria-pressed]').filter({ hasText: 'Filter' }).click()
    await page.getByRole('heading', { name: 'Filter Column' }).waitFor()
    await page.waitForTimeout(900)
    await capture(page, '04-filter-configurator.png')

    // 5. Results dashboard after a real, deterministic simulation run
    await page.getByRole('button', { name: /Apply & Run/ }).click()
    await page.getByText('Overall treatment efficiency').waitFor({ timeout: 90_000 })
    await page.locator('svg.recharts-surface').first().waitFor()
    await page.waitForTimeout(1200)
    await capture(page, '05-results-dashboard.png')

    // 6. Live cross-section inspection of the filter station
    await page.locator('button[aria-pressed]').filter({ hasText: 'Inspect' }).click()
    await page.getByRole('heading', { name: 'Station Inspection' }).waitFor()
    await page.waitForTimeout(900)
    await capture(page, '06-station-inspection.png')

    // 7. Extreme rainfall scenario (storm visuals, overload warning)
    await page.locator('button[aria-pressed]').filter({ hasText: 'Scenario' }).click()
    await page.getByRole('heading', { name: 'Scenario Lab' }).waitFor()
    const stormOption = page.locator('button[aria-pressed]').filter({ hasText: 'Extreme rainfall' })
    await stormOption.click()
    if ((await stormOption.getAttribute('aria-pressed')) !== 'true') {
      throw new Error('Extreme rainfall scenario was not selected')
    }
    await page.waitForTimeout(700)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(2200)
    await capture(page, '07-extreme-rainfall.png')

    // 8. Learning center
    await page.locator('button[aria-pressed]').filter({ hasText: 'Learn' }).click()
    await page.getByRole('heading', { name: 'Learning Center' }).waitFor()
    await page.waitForTimeout(900)
    await capture(page, '08-learning-center.png')

    console.log(`Done. Screenshots saved to ${outDir}`)
  } finally {
    await browser.close()
    server?.kill()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
