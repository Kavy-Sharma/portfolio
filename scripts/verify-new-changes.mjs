import { chromium } from 'playwright';
import path from 'path';

const SCREENSHOT_DIR = path.resolve('screenshots/prototype-port');

async function testChanges() {
  console.log('--- Testing User Requested Changes ---');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 }
  });

  await page.addInitScript(() => {
    localStorage.setItem('seen', '1');
  });

  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });

  // 1. Check roof flag on Attack night mode
  console.log('1. Checking roof flag in night mode...');
  const attackBtn = page.locator('button[data-mode="dark"]').first();
  await attackBtn.click();
  await page.waitForTimeout(400);

  const flagBtn = page.locator('.roof button.flag');
  const moodSpan = page.locator('.roof #mood');

  const flagBox = await flagBtn.boundingBox();
  const moodBox = await moodSpan.boundingBox();

  console.log('Mood box:', moodBox);
  console.log('Flag box:', flagBox);

  // Check if they are on the same line (vertical delta should be very small, e.g. < 6px)
  const verticalDiff = Math.abs((moodBox.y + moodBox.height / 2) - (flagBox.y + flagBox.height / 2));
  console.log(`Vertical delta between text and flag: ${verticalDiff.toFixed(1)}px`);
  const isSameLine = verticalDiff < 8;
  console.log(`Are they on the same line? ${isSameLine ? 'YES ✅' : 'NO ❌'}`);

  // Screenshot Attack mode showing building with breathing room and single-line roof flag
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'attack-mode-stretched-building.png'),
    fullPage: false
  });

  // 2. Check Hover Previews
  console.log('\n2. Testing Hover Previews...');

  // Test Hover on PortSwigger
  const psWin = page.locator('.win[data-open="ps"]');
  await psWin.hover();
  await page.waitForTimeout(400);
  const fpTextPS = await page.locator('#fp').innerText();
  console.log('PortSwigger preview text:', fpTextPS.replace(/\n+/g, ' '));
  const hasPSRings = fpTextPS.toLowerCase().includes('portswigger academy') && fpTextPS.toLowerCase().includes('labs solved');
  console.log(`PortSwigger preview restored? ${hasPSRings ? 'YES ✅' : 'NO ❌'}`);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'hover-portswigger.png'),
    fullPage: false
  });

  // Test Hover on TechDefence
  const tdWin = page.locator('.win[data-open="td"]');
  await tdWin.hover();
  await page.waitForTimeout(400);
  const fpTextTD = await page.locator('#fp').innerText();
  console.log('TechDefence preview text:', fpTextTD.replace(/\n+/g, ' '));
  const hasTDCard = fpTextTD.includes('TechDefence') && fpTextTD.includes('VAPT INTERNSHIP');
  console.log(`TechDefence preview restored? ${hasTDCard ? 'YES ✅' : 'NO ❌'}`);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'hover-techdefence.png'),
    fullPage: false
  });

  // Test Hover on SafeLine (should NOT change)
  const safeWin = page.locator('.win[data-open="safe"]');
  await safeWin.hover();
  await page.waitForTimeout(400);
  const fpTextSafe = await page.locator('#fp').innerText();
  console.log('SafeLine preview text:', fpTextSafe.replace(/\n+/g, ' '));
  const hasSafeLine = fpTextSafe.includes('Dashboard before attack tests');
  console.log(`SafeLine preview kept as is? ${hasSafeLine ? 'YES ✅' : 'NO ❌'}`);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'hover-safeline.png'),
    fullPage: false
  });

  // Test Hover on DRDO (should NOT change)
  const drdoWin = page.locator('.win[data-open="drdo"]');
  await drdoWin.hover();
  await page.waitForTimeout(400);
  const fpTextDRDO = await page.locator('#fp').innerText();
  console.log('DRDO preview text:', fpTextDRDO.replace(/\n+/g, ' '));
  const hasDRDO = fpTextDRDO.includes('My MATLAB simulation');
  console.log(`DRDO preview kept as is? ${hasDRDO ? 'YES ✅' : 'NO ❌'}`);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'hover-drdo.png'),
    fullPage: false
  });

  // Test Hover on AegisAgent
  const aegisWin = page.locator('.win[data-open="aegis"]');
  await aegisWin.hover();
  await page.waitForTimeout(400);
  const fpTextAegis = await page.locator('#fp').innerText();
  console.log('AegisAgent preview text:', fpTextAegis.replace(/\n+/g, ' '));
  const hasAegis = fpTextAegis.toLowerCase().includes('9-gate pipeline') || fpTextAegis.toLowerCase().includes('laptop & real board');
  console.log(`AegisAgent rotating preview restored? ${hasAegis ? 'YES ✅' : 'NO ❌'}`);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'hover-aegis.png'),
    fullPage: false
  });

  // 3. Test Mobile View at 390px
  console.log('\n3. Testing Mobile View at 390px...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);

  const mobHScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  console.log(`Mobile has horizontal overflow? ${mobHScroll ? 'YES (overflow!) ❌' : 'NO (clean) ✅'}`);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'mobile-attack-stretched.png'),
    fullPage: false
  });

  await browser.close();

  const allChecks = isSameLine && hasPSRings && hasTDCard && hasSafeLine && hasDRDO && hasAegis && !mobHScroll;
  console.log(`\n=== ALL CHECKS RESULT: ${allChecks ? 'ALL PASSED ✅' : 'NEEDS FIX ❌'} ===`);
}

testChanges().catch(console.error);
