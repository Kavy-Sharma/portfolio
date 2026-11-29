import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve('screenshots/prototype-port');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runVerification() {
  console.log('--- Starting Prototype Port Verification ---');
  let browser = null;
  const launchOptions = [
    { channel: 'msedge', headless: true },
    { channel: 'chrome', headless: true },
    { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
  ];

  for (const opts of launchOptions) {
    try {
      browser = await chromium.launch(opts);
      break;
    } catch (e) {}
  }

  if (!browser) {
    console.error('Could not launch browser for verification.');
    process.exit(1);
  }

  const results = {
    desktopHScroll: false,
    mobileHScroll: false,
    themeToggleWorks: false,
    buildingWindowsOpen: false,
    roomModalOpens: false,
    aegis9GatesWork: false,
    skillsRadarWorks: false,
    badgeFlips: false
  };

  try {
    // 1. Desktop Test (1366x700)
    console.log('\nTesting Desktop View (1366x700)...');
    const desktopPage = await browser.newPage({
      viewport: { width: 1366, height: 700 }
    });

    // Seed seen to skip lock intro for initial view test
    await desktopPage.addInitScript(() => {
      localStorage.setItem('seen', '1');
    });

    await desktopPage.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });

    // Check horizontal scroll
    const deskHScroll = await desktopPage.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Desktop has horizontal overflow? ${deskHScroll}`);
    results.desktopHScroll = !deskHScroll;

    // Screenshot Desktop Defend mode
    await desktopPage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'desktop-defend-hero.png'),
      fullPage: false
    });

    // Test Theme Switch to Attack (dark)
    const attackBtn = desktopPage.locator('button[data-mode="dark"]').first();
    await attackBtn.click();
    await desktopPage.waitForTimeout(500);

    const isDark = await desktopPage.evaluate(() => {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    });
    console.log(`Theme switched to dark? ${isDark}`);
    results.themeToggleWorks = isDark;

    // Screenshot Desktop Attack mode
    await desktopPage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'desktop-attack-hero.png'),
      fullPage: false
    });

    // Test Skills Radar interaction
    console.log('\nTesting Skills Radar...');
    const quadChip = desktopPage.locator('#tabs .chip').nth(1); // AI & defence
    await quadChip.click();
    await desktopPage.waitForTimeout(300);
    const sklButtonsCount = await desktopPage.locator('#skl button').count();
    console.log(`AI & defence skills loaded: ${sklButtonsCount} buttons`);
    results.skillsRadarWorks = sklButtonsCount > 0;

    // Test Badge Flip
    console.log('\nTesting ID Badge...');
    const badge = desktopPage.locator('#badge');
    await badge.click();
    await desktopPage.waitForTimeout(400);
    const isFlipped = await badge.evaluate((el) => el.classList.contains('flip'));
    console.log(`Badge flipped? ${isFlipped}`);
    results.badgeFlips = isFlipped;

    // Test Project Modal (AegisAgent)
    console.log('\nTesting Project Modal (AegisAgent)...');
    const aegisWin = desktopPage.locator('.win[data-open="aegis"]');
    await aegisWin.click();
    // Wait for elevator car animation (900ms + 380ms)
    await desktopPage.waitForTimeout(1600);

    const pageModalVisible = await desktopPage.locator('#page').isVisible();
    console.log(`Project modal opened? ${pageModalVisible}`);
    results.buildingWindowsOpen = pageModalVisible;

    // Test Aegis 9 gates simulator
    const attackGateBtn = desktopPage.locator('button[data-run="attack"]');
    if (await attackGateBtn.isVisible()) {
      await attackGateBtn.click();
      await desktopPage.waitForTimeout(500);
      const verdictText = await desktopPage.locator('#verdict').innerText();
      console.log(`Aegis verdict text: "${verdictText}"`);
      results.aegis9GatesWork = verdictText.includes('Blocked at gate 1');
    }

    // Screenshot Project Modal
    await desktopPage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'desktop-aegis-modal.png'),
      fullPage: false
    });

    // Close Modal
    const backBtn = desktopPage.locator('#page button[data-close]').first();
    await backBtn.click();
    await desktopPage.waitForTimeout(400);

    // Test Room Entry (Knock & Come In)
    console.log('\nTesting Room Entry...');
    const comeInBtn = desktopPage.locator('button[data-go="room"]').first();
    await comeInBtn.click();
    // Wait for knock and cinematic transition
    await desktopPage.waitForTimeout(4000);

    const roomVisible = await desktopPage.locator('.layer.room').isVisible();
    console.log(`Room opened? ${roomVisible}`);
    results.roomModalOpens = roomVisible;

    // Screenshot Room Modal
    await desktopPage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'desktop-room-modal.png'),
      fullPage: false
    });

    await desktopPage.close();

    // 2. Mobile Viewport Test (390x844)
    console.log('\nTesting Mobile View (390x844)...');
    const mobilePage = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true
    });

    await mobilePage.addInitScript(() => {
      localStorage.setItem('seen', '1');
    });

    await mobilePage.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });

    // Check mobile horizontal scroll
    const mobHScroll = await mobilePage.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Mobile has horizontal overflow? ${mobHScroll}`);
    results.mobileHScroll = !mobHScroll;

    // Screenshot Mobile Hero & Building
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'mobile-390-hero.png'),
      fullPage: false
    });

    // Scroll to radar & trace route
    await mobilePage.evaluate(() => {
      const skills = document.getElementById('skills');
      if (skills) skills.scrollIntoView();
    });
    await mobilePage.waitForTimeout(400);
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, 'mobile-390-skills.png'),
      fullPage: false
    });

    await mobilePage.close();

    console.log('\n=== VERIFICATION SUMMARY ===');
    console.log(JSON.stringify(results, null, 2));

    const allPassed = Object.values(results).every(Boolean);
    if (allPassed) {
      console.log('\n✅ ALL VERIFICATION CHECKS PASSED PERFECTLY!');
    } else {
      console.warn('\n⚠️ SOME CHECKS NEED ATTENTION.');
    }
  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    await browser.close();
  }
}

runVerification();
