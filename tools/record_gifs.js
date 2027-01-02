// Record each guide as a GIF that loops exactly once through the movement. Run tools/build.py first. Needs Playwright and ffmpeg.
//   node tools/record_gifs.js [slug ...]   -> gifs/<slug>-correct.gif and gifs/<slug>-compare.gif (good form beside the mistake)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), FPS = 20;
async function record(page, slug, compare, out) {
  await page.setViewportSize({ width: compare ? 760 : 480, height: 900 });
  await page.goto('file://' + path.join(root, 'docs', slug + '.html'));
  await page.click(`#${slug}-play`);                       // pause, then step through the movement by hand
  if (compare) await page.check(`#${slug}-mistake`);
  const n = Math.round(FPS * await page.evaluate(s => document.getElementById('ex-' + s).guide.period, slug));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gif-'));
  for (let i = 0; i < n; i++) {
    const url = await page.evaluate(([s, p]) => {
      const c = document.getElementById(s + '-stage'); document.getElementById('ex-' + s).guide.set(p);
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
      const x = o.getContext('2d'); x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
      return o.toDataURL('image/png');
    }, [slug, i / n]);
    fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.png'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none', out]);
  fs.rmSync(tmp, { recursive: true });
}
(async () => {
  const all = JSON.parse(fs.readFileSync(path.join(root, 'data/exercises.json'))).exercises.map(e => e.slug);
  const browser = await chromium.launch(), page = await browser.newPage();
  fs.mkdirSync(path.join(root, 'gifs'), { recursive: true });
  for (const s of process.argv.length > 2 ? process.argv.slice(2) : all) {
    await record(page, s, false, path.join(root, `gifs/${s}-correct.gif`));
    await record(page, s, true, path.join(root, `gifs/${s}-compare.gif`));
    console.log(s);
  }
  await browser.close();
})();
