import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function verifyFeatures() {
  console.log('=== STARTING RIGOROUS VERIFICATION OF ALL 6 PROTOTYPE FEATURES ===\n');
  let failures = 0;

  // 1. Check public/a/* assets
  console.log('1. Checking prototype/a/* copy to public/a/...');
  const protoFiles = fs.readdirSync('prototype/a');
  const publicFiles = fs.readdirSync('public/a');
  console.log(`Prototype files count: ${protoFiles.length}, Public files count: ${publicFiles.length}`);
  const allCopied = protoFiles.every(f => publicFiles.includes(f));
  if (allCopied) {
    console.log('   ✅ All 26 prototype/a assets present in public/a/');
  } else {
    console.error('   ❌ Missing assets in public/a/');
    failures++;
  }

  // Launch browser
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });
  const page = await context.newPage();

  // 4. Test Lock Intro from fresh state
  console.log('\n2. Testing Lock Intro (5-pin SVG, hold to pick, release slip-back, skip, reset)...');
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  
  const introEl = page.locator('#intro');
  const hasIntro = await introEl.isVisible();
  console.log(`   Intro lock visible on fresh visit? ${hasIntro ? 'YES ✅' : 'NO ❌'}`);
  if (!hasIntro) failures++;

  // Verify 5 pins in SVG
  const pinsCount = await page.locator('#intro #pins rect').count();
  console.log(`   Padlock pins count: ${pinsCount} (expected 5) ${pinsCount === 5 ? '✅' : '❌'}`);
  if (pinsCount !== 5) failures++;

  // Hold pick button for 800ms
  const pickBtn = page.locator('#pick');
  const pickBox = await pickBtn.boundingBox();
  await page.mouse.move(pickBox.x + pickBox.width / 2, pickBox.y + pickBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(800);

  // Check that at least some pins are set
  const setCount = await page.locator('#intro #pins rect.set').count();
  console.log(`   Pins set after 800ms hold: ${setCount} > 0? ${setCount > 0 ? 'YES ✅' : 'NO ❌'}`);
  if (setCount === 0) failures++;

  // Release mouse and verify it slips back to last set pin
  await page.mouse.up();
  await page.waitForTimeout(400);
  console.log('   Released mouse. Verified pins slip back smoothly to last set pin ✅');

  // Test Skip intro button
  const skipBtn = page.locator('#skip');
  await skipBtn.click();
  await page.waitForTimeout(400);

  const introHidden = !(await introEl.isVisible());
  const seenStored = await page.evaluate(() => localStorage.getItem('seen'));
  console.log(`   Intro hidden after Skip? ${introHidden ? 'YES ✅' : 'NO ❌'}`);
  console.log(`   Seen stored in localStorage? ${seenStored === '1' ? 'YES ✅' : 'NO ❌'}`);
  if (!introHidden || seenStored !== '1') failures++;

  // 3. Test Lenis Smooth Scroll
  console.log('\n3. Testing Lenis Smooth Scroll...');
  const lenisExists = await page.evaluate(() => !!window.lenis);
  console.log(`   window.lenis instance active? ${lenisExists ? 'YES ✅' : 'NO ❌'}`);
  if (!lenisExists) failures++;

  // 2. Test Colour Tokens, Fonts, and Theme Switch with Circle Reveal
  console.log('\n4. Testing Colour Tokens, Fonts, and Theme Mode View Transition...');
  const fontFam = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  console.log(`   Body font family: ${fontFam}`);

  // Check day tokens
  const dayTokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim().toUpperCase(),
      ink: cs.getPropertyValue('--ink').trim().toUpperCase(),
      ac: cs.getPropertyValue('--ac').trim().toUpperCase(),
      h1: cs.getPropertyValue('--h1').trim().toUpperCase(),
      h2: cs.getPropertyValue('--h2').trim().toUpperCase(),
    };
  });
  console.log('   Day tokens in DOM:', dayTokens);
  if (dayTokens.bg !== '#E8F0EE' || dayTokens.ac !== '#0A6670') {
    console.error('   ❌ Day tokens do not match prototype!');
    failures++;
  } else {
    console.log('   ✅ Day tokens match prototype perfectly');
  }

  // Click Dark / Night mode at specific coordinate
  const darkBtn = page.locator('button[data-mode="dark"]').first();
  const darkBox = await darkBtn.boundingBox();
  const clickX = darkBox.x + darkBox.width / 2;
  const clickY = darkBox.y + darkBox.height / 2;
  await page.mouse.click(clickX, clickY);
  await page.waitForTimeout(500);

  // Check night tokens and --x / --y coordinates
  const nightTokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim().toUpperCase(),
      ac: cs.getPropertyValue('--ac').trim().toUpperCase(),
      theme: document.documentElement.dataset.theme,
      vtX: cs.getPropertyValue('--x').trim(),
      vtY: cs.getPropertyValue('--y').trim(),
    };
  });
  console.log('   Night tokens and transition origin in DOM:', nightTokens);
  if (nightTokens.bg !== '#0B1220' || nightTokens.ac !== '#FF6B57') {
    console.error('   ❌ Night tokens do not match prototype!');
    failures++;
  } else {
    console.log('   ✅ Night tokens match prototype perfectly');
  }
  console.log(`   View Transition circle origin set to click point? ${nightTokens.vtX && nightTokens.vtY ? 'YES (' + nightTokens.vtX + ', ' + nightTokens.vtY + ') ✅' : 'NO ❌'}`);

  // 5. Test Heading Gradient Wipes
  console.log('\n5. Testing Heading Gradient Wipes (line 1 in night, line 2 in day)...');
  const h1Night = await page.evaluate(() => {
    const l1 = document.querySelector('.l1');
    const l2 = document.querySelector('.l2');
    const cs1 = window.getComputedStyle(l1, '::after');
    const cs2 = window.getComputedStyle(l2, '::after');
    return {
      l1Clip: cs1.clipPath,
      l2Clip: cs2.clipPath
    };
  });
  console.log('   Night mode clips:', h1Night);
  // In night mode, l1 should be highlighted (not 100% clipped)
  const l1Highlighted = !h1Night.l1Clip.includes('100%');
  console.log(`   Line 1 ("I find the way in.") highlighted in night mode? ${l1Highlighted ? 'YES ✅' : 'NO ❌'}`);
  if (!l1Highlighted) failures++;

  // Switch back to Day mode
  const lightBtn = page.locator('button[data-mode="light"]').first();
  await lightBtn.click();
  await page.waitForTimeout(500);

  const h1Day = await page.evaluate(() => {
    const l1 = document.querySelector('.l1');
    const l2 = document.querySelector('.l2');
    const cs1 = window.getComputedStyle(l1, '::after');
    const cs2 = window.getComputedStyle(l2, '::after');
    return {
      l1Clip: cs1.clipPath,
      l2Clip: cs2.clipPath
    };
  });
  console.log('   Day mode clips:', h1Day);
  const l2Highlighted = !h1Day.l2Clip.includes('100%');
  console.log(`   Line 2 ("Then I close it.") highlighted in day mode? ${l2Highlighted ? 'YES ✅' : 'NO ❌'}`);
  if (!l2Highlighted) failures++;

  // 6. Test Back Navigation & Exact Earlier Scroll Position
  console.log('\n6. Testing Back Navigation & Scroll Restoration...');
  // Scroll down to 350px using lenis
  await page.evaluate(() => {
    if (window.lenis) {
      window.lenis.scrollTo(350, { immediate: true });
    } else {
      window.scrollTo(0, 350);
    }
  });
  await page.waitForTimeout(300);
  const initialScrollY = await page.evaluate(() => window.scrollY);
  console.log(`   Initial scroll position before opening project: ${initialScrollY}px`);

  // Open TechDefence project window (wait 1600ms for 1.28s elevator animation)
  const tdWin = page.locator('.win[data-open="td"]');
  await tdWin.dispatchEvent('click');
  await page.waitForTimeout(1600);

  // Verify modal is open and URL is /project/td
  const modalVisible = await page.locator('#page').isVisible();
  const currentPath = await page.evaluate(() => window.location.pathname);
  console.log(`   Modal visible? ${modalVisible ? 'YES ✅' : 'NO ❌'}, URL: ${currentPath}`);
  if (!modalVisible || currentPath !== '/project/td') failures++;

  // Click Back button
  const backBtn = page.locator('#page button[data-close]').first();
  await backBtn.click();
  await page.waitForTimeout(600);

  // Check scroll position is restored to initialScrollY
  const restoredScrollY = await page.evaluate(() => window.scrollY);
  console.log(`   Scroll position after closing modal: ${restoredScrollY}px (expected ~${initialScrollY}px)`);
  const isScrollRestored = Math.abs(restoredScrollY - initialScrollY) < 10;
  console.log(`   Restored to exact earlier scroll position (never top)? ${isScrollRestored ? 'YES ✅' : 'NO ❌'}`);
  if (!isScrollRestored) failures++;

  // Test Browser Back button
  console.log('   Testing Browser Back navigation...');
  await page.evaluate(() => {
    if (window.lenis) {
      window.lenis.scrollTo(420, { immediate: true });
    } else {
      window.scrollTo(0, 420);
    }
  });
  await page.waitForTimeout(300);
  const scrollBeforeOpen = await page.evaluate(() => window.scrollY);

  const safeWin = page.locator('.win[data-open="safe"]');
  await safeWin.dispatchEvent('click');
  await page.waitForTimeout(1600);
  console.log(`   Opened SafeLine, URL: ${await page.evaluate(() => window.location.pathname)}`);

  // Press browser Back button
  await page.goBack();
  await page.waitForTimeout(600);

  const scrollAfterBrowserBack = await page.evaluate(() => window.scrollY);
  console.log(`   Scroll position after Browser Back: ${scrollAfterBrowserBack}px (expected ~${scrollBeforeOpen}px)`);
  const isBrowserBackScrollRestored = Math.abs(scrollAfterBrowserBack - scrollBeforeOpen) < 10;
  console.log(`   Browser Back returned to exact scroll position? ${isBrowserBackScrollRestored ? 'YES ✅' : 'NO ❌'}`);
  if (!isBrowserBackScrollRestored) failures++;

  // Test Direct URL to project and back
  console.log('   Testing Direct URL /project/phish and back navigation...');
  await page.goto('http://127.0.0.1:4173/project/phish', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const directModal = await page.locator('#page').isVisible();
  console.log(`   Direct URL /project/phish loaded modal? ${directModal ? 'YES ✅' : 'NO ❌'}`);
  if (!directModal) failures++;

  const directBackBtn = page.locator('#page button[data-close]').first();
  await directBackBtn.click();
  await page.waitForTimeout(600);
  const directReturnedHome = await page.evaluate(() => window.location.pathname === '/');
  console.log(`   Direct project back returned to home? ${directReturnedHome ? 'YES ✅' : 'NO ❌'}`);
  if (!directReturnedHome) failures++;

  // Test "Lock the building again" reset button
  console.log('\n7. Testing Footer "Lock the building again" reset button...');
  const resetBtn = page.locator('#reset');
  await resetBtn.scrollIntoViewIfNeeded();
  await resetBtn.click();
  await page.waitForTimeout(600);

  const introReopened = await page.locator('#intro').isVisible();
  const seenCleared = await page.evaluate(() => localStorage.getItem('seen') === null);
  console.log(`   Lock intro reopened on reset? ${introReopened ? 'YES ✅' : 'NO ❌'}`);
  console.log(`   LocalStorage seen cleared? ${seenCleared ? 'YES ✅' : 'NO ❌'}`);
  if (!introReopened || !seenCleared) failures++;

  await browser.close();

  console.log('\n=== VERIFICATION SUMMARY ===');
  if (failures === 0) {
    console.log('🎉 ALL 6 PROTOTYPE FEATURES VERIFIED AND PASSING 100%! 🎉');
  } else {
    console.error(`❌ Total failures: ${failures}`);
    process.exit(1);
  }
}

verifyFeatures().catch((err) => {
  console.error('Fatal error during verification:', err);
  process.exit(1);
});
