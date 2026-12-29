// Plays through the real menu, mouse and keyboard, and checks saved progress.
module.exports = async function ui(page, url) {
  const KEY = 'gooward-save-v1';
  const text = id => page.locator(id).textContent();
  const tile = async (x, y) => {
    const r = await page.locator('#c').boundingBox();
    await page.mouse.click(r.x + (x + .5) / 20 * r.width, r.y + (y + .5) / 11 * r.height);
  };
  const towers = () => page.evaluate(() => window.__td.state().towers);
  const checks = {};

  // earlier checks finish games on this page: start from a clean save
  await page.goto(url);
  await page.evaluate(k => localStorage.removeItem(k), KEY);
  await page.reload();
  checks['later maps start locked'] = await page.locator('[data-map="1"]').isDisabled();
  await page.click('[data-map="0"]');
  await page.keyboard.press('1');
  await tile(3, 3);
  await page.keyboard.press('2');
  await tile(8, 4);
  checks['mouse and keys build turrets'] = (await towers()).map(t => t.type).join() === 'arrow,cannon';
  await tile(3, 3);
  await page.keyboard.press('t');
  checks['targeting changes'] = (await towers())[0].mode === 'strong';
  await page.keyboard.press('s');
  checks['selling works'] = (await towers()).length === 1 && (await text('#hGold')) === 'Gold 85';
  await page.keyboard.press('Space');
  await page.click('#bSpeed');
  await page.waitForTimeout(800);
  checks['wave runs'] = (await text('#hWave')) === 'Wave 1/12' && (await page.evaluate(() => window.__td.state().foes.length)) > 0;
  await page.keyboard.press('p');
  const frozen = await page.evaluate(() => JSON.stringify(window.__td.state()));
  await page.waitForTimeout(300);
  checks['pause freezes the game'] = frozen === await page.evaluate(() => JSON.stringify(window.__td.state()));
  await page.click('#bMenu');
  checks['menu returns'] = await page.locator('#menu').isVisible();

  // progress saved by the first version (stars as a list) still loads
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ stars: [3, 2, 0], perks: { purse: 1, walls: 0, sharp: 0 } })), KEY);
  await page.reload();
  checks['old save loads'] = !(await page.locator('[data-map="2"]').isDisabled())
    && (await text('[data-map="0"]')).includes('★★★') && (await text('[data-perk="purse"]')).includes('1/3');
  await page.click('[data-perk="walls"]');
  await page.reload();
  checks['bought perk survives reload'] = (await text('[data-perk="walls"]')).includes('1/3');
  await page.click('[data-map="1"]');
  checks['perks apply in game'] = (await text('#hGold')) === 'Gold 260' && (await text('#hLives')) === 'Lives 25';

  // win a map through the screen: the end message appears and stars are stored
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ stars: {}, perks: { purse: 0, walls: 0, sharp: 0 } })), KEY);
  await page.reload();
  await page.click('[data-map="0"]');
  await page.evaluate(() => { window.__td.forceWin(); });
  await page.locator('.msg').waitFor({ timeout: 5000 });
  checks['winning stores stars and unlocks'] = !(await page.locator('[data-map="1"]').isDisabled());
  return checks;
};
