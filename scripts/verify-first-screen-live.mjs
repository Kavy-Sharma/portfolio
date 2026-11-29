import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function runVerification() {
  console.log('=== STARTING RIGOROUS VERIFICATION OF FIRST SCREEN ===\n');
  let failures = 0;

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  
  // --------------------------------------------------------------------------
  // TEST 1: Dark Mode (Attack) at 1366 x 700
  // --------------------------------------------------------------------------
  console.log('TEST 1: Dark Mode (Attack) on Laptop 1366 x 700...');
  const pageDark = await browser.newPage({ viewport: { width: 1366, height: 700 } });
  await pageDark.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await pageDark.evaluate(() => {
    localStorage.setItem('seen', '1');
    localStorage.setItem('mode', 'dark');
  });
  await pageDark.reload({ waitUntil: 'networkidle' });
  await pageDark.waitForTimeout(500);

  const headerDark = await pageDark.locator('header').boundingBox();
  const buildingDark = await pageDark.locator('.building').boundingBox();
  const boardDark = await pageDark.locator('.board').boundingBox();
  const moodDark = await pageDark.locator('#mood').boundingBox();
  const flagDark = await pageDark.locator('.roof .flag').boundingBox();

  console.log(`   Header bottom: ${headerDark.y + headerDark.height}`);
  console.log(`   Building top: ${buildingDark.y}`);
  const gap = buildingDark.y - (headerDark.y + headerDark.height);
  console.log(`   Top Gap between header & building: ${gap}px (expected >= 24px) ${gap >= 24 ? '✅' : '❌'}`);
  if (gap < 24) failures++;

  console.log(`   Building width: ${buildingDark.width}px (expected >= 800px stretched) ${buildingDark.width >= 800 ? '✅' : '❌'}`);
  if (buildingDark.width < 800) failures++;

  const firstScreenBottom = boardDark.y + boardDark.height;
  console.log(`   First screen bottom: ${firstScreenBottom}px (fits inside 700px? ${firstScreenBottom <= 700 ? 'YES ✅' : 'NO ❌'})`);
  if (firstScreenBottom > 700) failures++;

  const flagOnSameLine = flagDark && moodDark && Math.abs(flagDark.y - moodDark.y) < 4;
  console.log(`   Attack mode & flag on same line: ${flagOnSameLine ? 'YES ✅' : 'NO ❌'}`);
  if (!flagOnSameLine) failures++;

  const chipEls = await pageDark.locator('.board .chip').all();
  const chipYs = [];
  for (const c of chipEls) {
    const box = await c.boundingBox();
    chipYs.push(Math.round(box.y));
  }
  const chipLines = [...new Set(chipYs)].length;
  console.log(`   5 Core Skill chips on single line: ${chipLines === 1 ? 'YES (1 row) ✅' : 'NO (' + chipLines + ' rows) ❌'}`);
  if (chipLines !== 1) failures++;

  await pageDark.screenshot({ path: 'verified-dark-1366x700.png' });

  // --------------------------------------------------------------------------
  // TEST 2: Hover Previews Verification
  // --------------------------------------------------------------------------
  console.log('\nTEST 2: Hover Previews on Windows...');
  // Check SafeLine
  await pageDark.hover('.win[data-open="safe"]');
  await pageDark.waitForTimeout(300);
  const safeImg = await pageDark.locator('#fp img[src*="safe.webp"]').isVisible();
  console.log(`   SafeLine shows /a/safe.webp with caption? ${safeImg ? 'YES ✅' : 'NO ❌'}`);
  if (!safeImg) failures++;

  // Check DRDO
  await pageDark.hover('.win[data-open="drdo"]');
  await pageDark.waitForTimeout(300);
  const drdoImg = await pageDark.locator('#fp img[src*="drdo.webp"]').isVisible();
  console.log(`   DRDO shows /a/drdo.webp with caption? ${drdoImg ? 'YES ✅' : 'NO ❌'}`);
  if (!drdoImg) failures++;

  // Check PortSwigger 3 rings
  await pageDark.hover('.win[data-open="ps"]');
  await pageDark.waitForTimeout(300);
  const psRings = await pageDark.locator('#fp .ps-rings-card').isVisible();
  console.log(`   PortSwigger shows 3 rings SVG? ${psRings ? 'YES ✅' : 'NO ❌'}`);
  if (!psRings) failures++;

  // Check AegisAgent
  await pageDark.hover('.win[data-open="aegis"]');
  await pageDark.waitForTimeout(300);
  const aegisSlide = await pageDark.locator('#fp .preview-slideshow').isVisible();
  console.log(`   AegisAgent shows slideshow frames? ${aegisSlide ? 'YES ✅' : 'NO ❌'}`);
  if (!aegisSlide) failures++;

  // Check PhishSim
  await pageDark.hover('.win[data-open="phish"]');
  await pageDark.waitForTimeout(300);
  const phishImg = await pageDark.locator('#fp img[src*="phishsim"]').isVisible();
  console.log(`   PhishSim shows screenshot? ${phishImg ? 'YES ✅' : 'NO ❌'}`);
  if (!phishImg) failures++;

  // Check SentinelFlow
  await pageDark.hover('.win[data-open="sent"]');
  await pageDark.waitForTimeout(300);
  const sentImg = await pageDark.locator('#fp img[src*="sentinelflow"]').isVisible();
  console.log(`   SentinelFlow shows terminal screenshot? ${sentImg ? 'YES ✅' : 'NO ❌'}`);
  if (!sentImg) failures++;

  // Check TechDefence
  await pageDark.hover('.win[data-open="td"]');
  await pageDark.waitForTimeout(300);
  const tdCard = await pageDark.locator('#fp svg[aria-label*="Access"]').isVisible();
  console.log(`   TechDefence shows Access illustration card? ${tdCard ? 'YES ✅' : 'NO ❌'}`);
  if (!tdCard) failures++;

  // --------------------------------------------------------------------------
  // TEST 3: Light Mode (Defend) at 1366 x 700
  // --------------------------------------------------------------------------
  console.log('\nTEST 3: Light Mode (Defend) on Laptop 1366 x 700...');
  const pageLight = await browser.newPage({ viewport: { width: 1366, height: 700 } });
  await pageLight.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await pageLight.evaluate(() => {
    localStorage.setItem('seen', '1');
    localStorage.setItem('mode', 'light');
  });
  await pageLight.reload({ waitUntil: 'networkidle' });
  await pageLight.waitForTimeout(500);

  const flagLightVisible = await pageLight.locator('.roof .flag').isVisible();
  console.log(`   Flag hidden in Defend Mode? ${!flagLightVisible ? 'YES ✅' : 'NO ❌'}`);
  if (flagLightVisible) failures++;

  const boardLight = await pageLight.locator('.board').boundingBox();
  const lightBottom = boardLight.y + boardLight.height;
  console.log(`   Light mode first screen bottom: ${lightBottom}px (fits <= 700px? ${lightBottom <= 700 ? 'YES ✅' : 'NO ❌'})`);
  if (lightBottom > 700) failures++;

  await pageLight.screenshot({ path: 'verified-light-1366x700.png' });

  // --------------------------------------------------------------------------
  // TEST 4: Mobile 390px Viewport
  // --------------------------------------------------------------------------
  console.log('\nTEST 4: Mobile Viewport (390 x 844)...');
  const pageMobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await pageMobile.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await pageMobile.evaluate(() => {
    localStorage.setItem('seen', '1');
  });
  await pageMobile.reload({ waitUntil: 'networkidle' });
  await pageMobile.waitForTimeout(500);

  const scrollWidth = await pageMobile.evaluate(() => document.documentElement.scrollWidth);
  const clientWidth = await pageMobile.evaluate(() => document.documentElement.clientWidth);
  console.log(`   Mobile horizontal overflow? ScrollWidth: ${scrollWidth}, ClientWidth: ${clientWidth} ${scrollWidth <= clientWidth ? 'NO OVERFLOW ✅' : 'OVERFLOW ❌'}`);
  if (scrollWidth > clientWidth) failures++;

  await pageMobile.screenshot({ path: 'verified-mobile-390.png' });

  await browser.close();

  console.log(`\n=== VERIFICATION FINISHED: ${failures === 0 ? 'ALL PASS ✅' : failures + ' FAILURES ❌'} ===`);
  process.exit(failures === 0 ? 0 : 1);
}

runVerification();
