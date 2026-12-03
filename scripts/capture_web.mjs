#!/usr/bin/env node
/**
 * Capture a high-resolution screenshot of a public web page.
 *
 * Uses Playwright (Apache-2.0). Only capture pages you are allowed to
 * screenshot. This script does not log in and should not be pointed at
 * private dashboards or paywalled content.
 *
 *   node scripts/capture_web.mjs --url https://example.com --out template/public/capture.png
 */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function arg(name, fallback = undefined) {
  const i = process.argv.indexOf(name);
  if (i === -1) return fallback;
  return process.argv[i + 1] ?? fallback;
}
function flag(name) {
  return process.argv.includes(name);
}

const url = arg('--url', 'https://github.com/remotion-dev/skills');
const out = path.resolve(arg('--out', path.join(REPO_ROOT, 'template/public/capture.png')));
const width = Number(arg('--width', '1280'));
const height = Number(arg('--height', '1600'));
const scale = Number(arg('--scale', '2'));
const tallHeight = Number(arg('--tall-height', '2200'));
const timeout = Number(arg('--timeout', '90000'));
const chrome = arg('--chrome', process.env.PLAYWRIGHT_CHROME);
const waitSelector = arg('--wait-selector', '');
const noTall = flag('--no-tall');

if (!url || url.startsWith('--')) {
  console.error('Usage: node scripts/capture_web.mjs --url <public-url> --out <png-path>');
  process.exit(1);
}

fs.mkdirSync(path.dirname(out), {recursive: true});

const launchOptions = {
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=medium'],
};
if (chrome) launchOptions.executablePath = chrome;

const browser = await chromium.launch(launchOptions);
try {
  const context = await browser.newContext({
    viewport: {width, height},
    deviceScaleFactor: scale,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'en-US',
    colorScheme: 'light',
  });
  const page = await context.newPage();
  await page.goto(url, {waitUntil: 'domcontentloaded', timeout});
  if (waitSelector) {
    await page.waitForSelector(waitSelector, {timeout: 60000});
  }
  try {
    await page.waitForLoadState('networkidle', {timeout: 25000});
  } catch (err) {
    console.log('networkidle skipped:', err instanceof Error ? err.message : err);
  }
  await page.waitForTimeout(1800);

  const dismiss = [
    "button[aria-label='Close']",
    "button:has-text('Accept')",
    "button:has-text('Accept all')",
    "button:has-text('Got it')",
    "[data-testid='close-button']",
  ];
  for (const sel of dismiss) {
    try {
      const loc = page.locator(sel).first;
      if (await loc.isVisible({timeout: 800})) {
        await loc.click({timeout: 1000});
        console.log('clicked', sel);
      }
    } catch {
      // banners are optional
    }
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({path: out, fullPage: false, type: 'png'});
  console.log(`wrote ${out} (${fs.statSync(out).size} bytes)`);

  if (!noTall) {
    const parsed = path.parse(out);
    const tall = path.join(parsed.dir, `${parsed.name}-tall${parsed.ext}`);
    await page.screenshot({
      path: tall,
      type: 'png',
      clip: {x: 0, y: 0, width, height: tallHeight},
    });
    console.log(`wrote ${tall} (${fs.statSync(tall).size} bytes)`);
  }
} finally {
  await browser.close();
}
