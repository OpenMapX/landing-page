import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

function pageAt(t, path, width) {
  // jsdom uses the frame's width for both CSS media queries and matchMedia.
  const { window } = new JSDOM(`<iframe width="${width}"></iframe>`);
  t.after(() => window.close());
  const doc = window.frames[0].document;
  doc.open();
  doc.write(readFileSync(`dist/${path}index.html`, 'utf8'));
  doc.close();
  for (const link of doc.querySelectorAll('link[rel=stylesheet]')) {
    const style = doc.createElement('style');
    style.textContent = readFileSync('dist' + link.getAttribute('href'), 'utf8');
    link.replaceWith(style);
  }
  return doc;
}

function displayed(node) {
  const { defaultView } = node.ownerDocument;
  for (; node; node = node.parentElement) {
    const style = defaultView.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
  }
  return true;
}

const base = [
  ['© OpenMapTiles', 'https://openmaptiles.org/'],
  ['© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright'],
];
const weather = [['DWD', 'https://www.dwd.de/'], ['Bright Sky', 'https://brightsky.dev/']];
const terrain = ['Mapterhorn', 'https://mapterhorn.com/attribution/'];
const routes = {
  cycle: ['BRouter', 'https://brouter.de/'],
  walk: ['Valhalla', 'https://valhalla.github.io/valhalla/'],
  transit: ['Transitous and its data sources', 'https://transitous.org/sources/'],
};

function checkCapture(img, [src, width, height], credits) {
  const view = img.ownerDocument.defaultView;
  const source = [...img.parentElement.querySelectorAll('source')].find(s => view.matchMedia(s.media).matches);
  const selected = source ?? img;
  assert.equal(source?.srcset ?? img.getAttribute('src'), src);
  assert.equal(Number(selected.getAttribute('width')), width, src);
  assert.equal(Number(selected.getAttribute('height')), height, src);
  const caption = img.closest('figure').querySelector('figcaption small');
  const links = [...caption.querySelectorAll('a')].filter(displayed);
  assert.deepEqual(links.map(a => [a.textContent.trim(), a.href]), [...base, ...credits], src);
  const brightSky = links.find(link => link.textContent === 'Bright Sky');
  if (brightSky) assert.match(brightSky.parentElement.textContent, /Bright Sky \(modified data\)/);
}

for (const width of [390, 640, 641, 1280]) {
  const mobile = width <= 640;
  for (const path of ['', 'features/']) {
    test(`/${path} links the complete canal view to the tilted camera at ${width}px`, t => {
      const doc = pageAt(t, path, width);
      const img = doc.querySelector('picture img[src="/art/city.webp"]');
      assert.ok(img && displayed(img), 'visible canal picture');
      assert.equal(img.getAttribute('loading'), 'lazy');
      assert.match(img.alt, /canal/i);
      const link = img.closest('a');
      assert.equal(link.href, 'https://openmapx.com/?map=53.54294,9.9926,16.3,-28,55');
      assert.match(link.getAttribute('aria-label') || link.textContent, /Hamburg.*canal/i);
      assert.equal(doc.querySelector('a[href^="/art/city"]'), null);
      checkCapture(img, mobile ? ['/art/city-mobile.webp', 560, 540] : ['/art/city.webp', 1440, 900],
        mobile ? [] : weather);
    });
  }

  test(`route credits follow the capture at ${width}px, including the fixed portrait on Features`, t => {
    const home = pageAt(t, '', width);
    for (const [mode, provider] of Object.entries(routes)) {
      const panel = home.querySelector(`ui-tabs-panel[value="${mode}"]`);
      checkCapture(panel.querySelector('picture img'),
        mobile ? [`/art/${mode}-mobile.webp`, 450, 780] : [`/art/${mode}.webp`, 1440, 900],
        mobile ? [provider, terrain] : [provider, ...weather]);
    }
    const transit = pageAt(t, 'features/', width).querySelector('img[src="/art/transit-mobile.webp"]');
    checkCapture(transit, ['/art/transit-mobile.webp', 450, 780], [routes.transit, terrain]);
  });
}
