import { chromium } from 'playwright';

async function verifyThreeSections() {
  console.log('=== VERIFYING THE 3 SECTIONS, HEADER LINKS, AND 3 FLAGS ===\n');
  let failures = 0;

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('seen', '1');
    localStorage.removeItem('flags');
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // --------------------------------------------------------------------------
  // 1. "The arsenal" Verification
  // --------------------------------------------------------------------------
  console.log('1. Testing "The arsenal" section...');
  const skillsSec = page.locator('#skills');
  const hasSkills = await skillsSec.isVisible();
  console.log(`   #skills section visible? ${hasSkills ? 'YES ✅' : 'NO ❌'}`);
  if (!hasSkills) failures++;

  const radar = page.locator('#radar');
  const hasRadar = await radar.isVisible();
  console.log(`   Radar SVG visible? ${hasRadar ? 'YES ✅' : 'NO ❌'}`);
  if (!hasRadar) failures++;

  // Verify 4 quadrant tabs
  const tabCount = await page.locator('#tabs .chip').count();
  console.log(`   Quadrant tabs count: ${tabCount} (expected 4) ${tabCount === 4 ? '✅' : '❌'}`);
  if (tabCount !== 4) failures++;

  // Verify tabs text
  const tab0 = await page.locator('#tabs .chip').nth(0).textContent();
  const tab1 = await page.locator('#tabs .chip').nth(1).textContent();
  console.log(`   Tab 0: "${tab0}", Tab 1: "${tab1}"`);
  if (!tab0.includes('Security testing') || !tab1.includes('AI & defence')) failures++;

  // Click on Tab 1 ("AI & defence")
  await page.click('#tabs .chip:nth-child(2)');
  await page.waitForTimeout(300);

  // Verify skills rendered for AI & defence
  const promptInjectionBtn = page.locator('#skl button:has-text("Prompt-injection defence")');
  const hasPromptBtn = await promptInjectionBtn.isVisible();
  console.log(`   Skill button "Prompt-injection defence" visible? ${hasPromptBtn ? 'YES ✅' : 'NO ❌'}`);
  if (!hasPromptBtn) failures++;

  // Click skill button
  await promptInjectionBtn.click();
  await page.waitForTimeout(300);

  // Check info panel
  const skinfoText = await page.locator('#skinfo').textContent();
  console.log(`   Info panel shows: "${skinfoText}"`);
  const hasUsedAegis = skinfoText.includes('Used in AegisAgent');
  console.log(`   Shows "Used in AegisAgent"? ${hasUsedAegis ? 'YES ✅' : 'NO ❌'}`);
  if (!hasUsedAegis) failures++;

  // Click "See it →"
  const seeItBtn = page.locator('#skinfo button:has-text("See it")');
  await seeItBtn.click();
  await page.waitForTimeout(600);

  // Verify modal opened to AegisAgent
  const modalTitle = await page.locator('#page h1').textContent();
  console.log(`   Opened modal title: "${modalTitle}" (expected AegisAgent) ${modalTitle.includes('AegisAgent') ? '✅' : '❌'}`);
  if (!modalTitle.includes('AegisAgent')) failures++;

  // Close modal
  await page.click('#page [data-close]');
  await page.waitForTimeout(600);

  // --------------------------------------------------------------------------
  // 2. "Trace route" Verification
  // --------------------------------------------------------------------------
  console.log('\n2. Testing "Trace route" section...');
  const journeySec = page.locator('#journey');
  const hasJourney = await journeySec.isVisible();
  console.log(`   #journey section visible? ${hasJourney ? 'YES ✅' : 'NO ❌'}`);
  if (!hasJourney) failures++;

  const hopsCount = await page.locator('.hop').count();
  console.log(`   Hops count: ${hopsCount} (expected 6) ${hopsCount === 6 ? '✅' : '❌'}`);
  if (hopsCount !== 6) failures++;

  // Scroll to trace route and check packet
  await page.evaluate(() => {
    document.getElementById('journey').scrollIntoView();
  });
  await page.waitForTimeout(400);

  const packetHeight = await page.evaluate(() => {
    const el = document.getElementById('packet');
    return el ? parseFloat(el.style.height || '0') : 0;
  });
  console.log(`   Glowing packet height on scroll: ${packetHeight}px ${packetHeight > 0 ? '✅' : '❌'}`);
  if (packetHeight <= 0) failures++;

  const activeHopsCount = await page.locator('.hop.on').count();
  console.log(`   Active hops count (.hop.on): ${activeHopsCount} ${activeHopsCount > 0 ? '✅' : '❌'}`);
  if (activeHopsCount === 0) failures++;

  // Click hop 1 (DRDO)
  await page.click('.hop[data-open="drdo"]');
  await page.waitForTimeout(600);
  const drdoModalTitle = await page.locator('#page h1').textContent();
  console.log(`   Hop click opened modal: "${drdoModalTitle}" (expected DRDO) ${drdoModalTitle.includes('DRDO') ? '✅' : '❌'}`);
  if (!drdoModalTitle.includes('DRDO')) failures++;

  await page.click('#page [data-close]');
  await page.waitForTimeout(600);

  // --------------------------------------------------------------------------
  // 3. "Who I am" Verification
  // --------------------------------------------------------------------------
  console.log('\n3. Testing "Who I am" section...');
  const aboutSec = page.locator('#about');
  const hasAbout = await aboutSec.isVisible();
  console.log(`   #about section visible? ${hasAbout ? 'YES ✅' : 'NO ❌'}`);
  if (!hasAbout) failures++;

  const badge = page.locator('#badge');
  const hasBadge = await badge.isVisible();
  console.log(`   3D ID Badge visible? ${hasBadge ? 'YES ✅' : 'NO ❌'}`);
  if (!hasBadge) failures++;

  // Pointer move test (tilts badge and sets --sh sheen)
  const badgeBox = await badge.boundingBox();
  await badge.dispatchEvent('mousemove', { clientX: badgeBox.x + 40, clientY: badgeBox.y + 40 });
  await page.waitForTimeout(200);

  const sheen = await page.evaluate(() => {
    return document.getElementById('badge').style.getPropertyValue('--sh');
  });
  console.log(`   Sheen CSS var set on hover: "${sheen}" ${sheen ? '✅' : '❌'}`);
  if (!sheen) failures++;

  // Click to flip
  await page.click('#badge');
  await page.waitForTimeout(400);
  const isFlipped = await page.locator('#badge.flip').isVisible();
  console.log(`   Badge flipped on click (.flip)? ${isFlipped ? 'YES ✅' : 'NO ❌'}`);
  if (!isFlipped) failures++;

  // Check back face content
  const backTitle = await page.locator('#badge .face.back h3').textContent();
  console.log(`   Back face title: "${backTitle}" (expected "Off the record") ${backTitle.includes('Off the record') ? '✅' : '❌'}`);
  if (!backTitle.includes('Off the record')) failures++;

  // Check right column: Break it / Guard it / Report it
  const howCount = await page.locator('.how div').count();
  console.log(`   Principles count (.how div): ${howCount} (expected 3) ${howCount === 3 ? '✅' : '❌'}`);
  if (howCount !== 3) failures++;

  // --------------------------------------------------------------------------
  // 4. Flags and Counter Verification
  // --------------------------------------------------------------------------
  console.log('\n4. Testing 3 Hidden Flags & Counter...');
  // Initial flags count
  const initialFlagsText = await page.locator('#flags').textContent();
  console.log(`   Initial flags text: "${initialFlagsText}" (expected "3 flags are hidden here") ${initialFlagsText.includes('3 flags are hidden here') ? '✅' : '❌'}`);
  if (!initialFlagsText.includes('3 flags are hidden here')) failures++;

  // Trigger Flag 1: Footer flag
  await page.click('footer button.flag[data-flag="foot"]');
  await page.waitForTimeout(400);

  const flag1Text = await page.locator('#flags').textContent();
  console.log(`   After foot flag: "${flag1Text}" (expected "Flags 1/3") ${flag1Text.includes('Flags 1/3') ? '✅' : '❌'}`);
  if (!flag1Text.includes('Flags 1/3')) failures++;

  // Switch to night mode and trigger Flag 2: Roof flag
  await page.click('.tog button[data-mode="dark"]');
  await page.waitForTimeout(400);
  await page.click('.roof button.flag.night');
  await page.waitForTimeout(400);

  const flag2Text = await page.locator('#flags').textContent();
  console.log(`   After roof flag: "${flag2Text}" (expected "Flags 2/3") ${flag2Text.includes('Flags 2/3') ? '✅' : '❌'}`);
  if (!flag2Text.includes('Flags 2/3')) failures++;

  // Trigger Flag 3: AegisAgent weak part
  await page.click('.win[data-open="aegis"]');
  await page.waitForSelector('#page:not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(500);
  await page.click('button[data-flag="aegis"]');
  await page.waitForTimeout(400);

  const flag3Toast = await page.locator('#toast').textContent();
  console.log(`   After 3rd flag toast: "${flag3Toast}" ${flag3Toast.includes('All 3 flags') ? '✅' : '❌'}`);
  if (!flag3Toast.includes('All 3 flags')) failures++;

  await page.click('#page [data-close]');
  await page.waitForTimeout(600);

  const finalFlagsText = await page.locator('#flags').textContent();
  console.log(`   Final flags counter: "${finalFlagsText}" (expected "Flags 3/3") ${finalFlagsText.includes('Flags 3/3') ? '✅' : '❌'}`);
  if (!finalFlagsText.includes('Flags 3/3')) failures++;

  // Check hatch in Room
  await page.click('header button[data-go="room"]');
  await page.waitForSelector('.room', { timeout: 8000 });
  await page.waitForTimeout(600);
  await page.click('.hot[data-room="hatch"]');
  await page.waitForTimeout(300);
  const hatchText = await page.locator('#info').textContent();
  console.log(`   Hatch unlocked text: "${hatchText}" ${hatchText.includes('The rooftop') ? '✅' : '❌'}`);
  if (!hatchText.includes('The rooftop')) failures++;

  await page.click('.phead [data-close]');
  await page.waitForTimeout(600);

  // --------------------------------------------------------------------------
  // 5. Header Links Navigation Verification
  // --------------------------------------------------------------------------
  console.log('\n5. Testing Header Links Navigation...');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.click('header button[data-go="skills"]');
  await page.waitForTimeout(1800);
  const skillsInView = await page.evaluate(() => {
    const r = document.getElementById('skills').getBoundingClientRect();
    return Math.abs(r.top) < 100;
  });
  console.log(`   "Arsenal" button scrolled to #skills? ${skillsInView ? 'YES ✅' : 'NO ❌'}`);
  if (!skillsInView) failures++;

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.click('header button[data-go="journey"]');
  await page.waitForTimeout(1800);
  const journeyInView = await page.evaluate(() => {
    const r = document.getElementById('journey').getBoundingClientRect();
    return Math.abs(r.top) < 100;
  });
  console.log(`   "Journey" button scrolled to #journey? ${journeyInView ? 'YES ✅' : 'NO ❌'}`);
  if (!journeyInView) failures++;

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.click('header button[data-go="about"]');
  await page.waitForTimeout(1800);
  const aboutInView = await page.evaluate(() => {
    const r = document.getElementById('about').getBoundingClientRect();
    return Math.abs(r.top) < 100;
  });
  console.log(`   "Who I am" button scrolled to #about? ${aboutInView ? 'YES ✅' : 'NO ❌'}`);
  if (!aboutInView) failures++;

  await browser.close();

  console.log(`\n=== TEST FINISHED: ${failures === 0 ? 'ALL PASS ✅' : failures + ' FAILURES ❌'} ===`);
  process.exit(failures === 0 ? 0 : 1);
}

verifyThreeSections();
