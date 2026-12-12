import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const origin = 'https://openmapx.org';
const pages = new Map(globSync('dist/**/index.html')
  .filter(file => !file.includes('/milestones/'))
  .map(file => {
    const path = file.slice(4, -'/index.html'.length) || '/';
    return [path, new JSDOM(readFileSync(file, 'utf8'), { url: origin + path }).window.document];
  }));
const xml = file => new JSDOM(readFileSync('dist/' + file, 'utf8'), { contentType: 'application/xml' }).window.document;
const home = pages.get('/');

test('every page is discoverable, structured and canonical', () => {
  const paths = ['/', '/features', '/self-hosting', '/community', '/download', '/roadmap',
    '/blog', '/blog/hello-openmapx', '/imprint', '/terms', '/trademark', '/privacy-policy'];
  assert.deepEqual([...pages.keys()].sort(), paths.sort());
  const sitemap = [...xml('sitemap.xml').querySelectorAll('loc')].map(loc => loc.textContent);
  assert.deepEqual(sitemap.sort(), paths.map(path => origin + path));
  assert.ok(readFileSync('dist/robots.txt', 'utf8').includes(origin + '/sitemap.xml'));
  for (const [path, doc] of pages) {
    assert.equal(doc.documentElement.lang, 'en');
    for (const selector of ['body > header', 'nav[aria-label="Main"]', 'main', 'h1', 'body > footer']) {
      assert.equal(doc.querySelectorAll(selector).length, 1, path + ' ' + selector);
    }
    assert.equal(doc.querySelector('.skip').hash, '#' + doc.querySelector('main').id);
    assert.ok(doc.querySelector('main h1').textContent.trim());
    assert.match(doc.title, /OpenMapX/);
    assert.ok(doc.querySelector('meta[name=description]').content);
    assert.equal(doc.querySelector('link[rel=canonical]').href, origin + path);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, origin + path);
    assert.equal(doc.querySelectorAll('link[rel=alternate]').length, 3);
    const ids = [...doc.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(new Set(ids).size, ids.length, path);
  }
  assert.ok(pages.get('/download').getElementById('offline'));
  assert.ok(readFileSync('dist/milestones/index.html', 'utf8').includes('url=/roadmap'));
  assert.match(readFileSync('dist/404.html', 'utf8'), /content="noindex"/);
});

test('social cards describe the folded map and headline on both platforms', () => {
  const image = origin + '/img/social-preview.png';
  for (const doc of pages.values()) {
    assert.equal(doc.querySelector('meta[property="og:image"]').content, image);
    assert.equal(doc.querySelector('meta[property="og:image:width"]').content, '1200');
    assert.equal(doc.querySelector('meta[property="og:image:height"]').content, '630');
    assert.equal(doc.querySelector('meta[name="twitter:image"]').content, image);
    const alt = doc.querySelector('meta[property="og:image:alt"]').content;
    assert.match(alt, /open-source maps for everyday trips/i);
    assert.match(alt, /folded.*map/i);
    assert.match(alt, /Hamburg/);
    assert.equal(doc.querySelector('meta[name="twitter:image:alt"]').content, alt);
  }
});

test('pages offer only the small favicon for browser tabs', () => {
  for (const doc of pages.values()) {
    const icons = [...doc.querySelectorAll('link[rel~=icon]')];
    assert.deepEqual(icons.map(icon => icon.href), [origin + '/favicon.ico']);
    assert.equal(doc.querySelector('link[rel=apple-touch-icon]').href, origin + '/apple-touch-icon.png');
  }
  assert.ok(statSync('dist/favicon.ico').size < 16 * 1024);
});

test('local pages, fragments, styles, scripts and responsive assets resolve without third-party loads', () => {
  function asset(url) {
    assert.equal(url.origin, origin);
    assert.ok(existsSync('dist' + url.pathname) && statSync('dist' + url.pathname).isFile(), url.href);
  }
  for (const [path, doc] of pages) {
    for (const a of doc.links) {
      const url = new URL(a.href);
      assert.ok(['https:', 'mailto:'].includes(url.protocol), url.href);
      if (url.origin !== origin) continue;
      const target = pages.get(url.pathname);
      if (!target) asset(url);
      if (url.hash) assert.ok(target?.getElementById(url.hash.slice(1)), path + ' → ' + url.href);
    }
    assert.equal(doc.querySelector('iframe, link[rel=preconnect], link[rel=dns-prefetch], astro-island'), null);
    for (const node of doc.querySelectorAll('link[href], [src]')) {
      if (node.rel !== 'canonical') asset(new URL(node.href || node.src));
    }
    for (const img of doc.images) {
      assert.ok(img.hasAttribute('alt') && img.width && img.height, img.src);
    }
    for (const node of doc.querySelectorAll('[srcset]')) {
      for (const source of node.srcset.split(',')) asset(new URL(source.trim().split(' ')[0], origin));
    }
  }
  for (const file of globSync('dist/_astro/*.css')) {
    for (const [, src] of readFileSync(file, 'utf8').matchAll(/url\(["']?([^)"']+)/g)) {
      asset(new URL(src, origin + '/_astro/'));
    }
  }
  assert.ok(home.querySelector('img[fetchpriority=high][srcset]'));
  assert.ok(home.querySelector('link[as=font][crossorigin]').href.endsWith('.woff2'));
});

test('navigation and complete journey examples work without scripts', () => {
  const button = home.querySelector('[popovertarget]');
  const menu = home.getElementById(button.getAttribute('popovertarget'));
  assert.ok(menu.hasAttribute('popover'));
  assert.deepEqual([...menu.querySelectorAll('a')].map(a => a.textContent.trim()),
    ['Features', 'Self-hosting', 'Community', 'Docs', 'GitHub']);
  assert.ok(home.querySelector('label.theme').hidden);
  const panels = home.querySelectorAll('ui-tabs-panel');
  assert.equal(panels.length, 3);
  for (const panel of panels) {
    const mode = panel.getAttribute('value');
    assert.equal(panel.querySelector('picture img').getAttribute('src'), `/art/${mode}.webp`);
    assert.equal(panel.querySelector('picture source').srcset, `/art/${mode}-mobile.webp`);
    const caption = panel.querySelector('figcaption');
    assert.ok(caption.querySelector('a[href="https://openmapx.com/?map=53.5473,9.995,14"]'));
  }
});

test('RSS, Atom and JSON Feed keep the article identity and UTC dates', () => {
  const id = 'urn:uuid:019ea9b5-38e0-7379-af2c-886dab249706';
  const url = origin + '/blog/hello-openmapx';
  const published = '2026-06-09T00:00:00.000Z';
  const modified = '2026-10-23T00:00:00.000Z';
  const rss = xml('blog/feed.xml').querySelector('item');
  const atom = xml('blog/atom.xml').querySelector('entry');
  const [json] = JSON.parse(readFileSync('dist/blog/feed.json', 'utf8')).items;
  assert.equal(rss.querySelector('guid').textContent, id);
  assert.equal(rss.querySelector('link').textContent, url);
  assert.equal(new Date(rss.querySelector('pubDate').textContent).toISOString(), published);
  assert.equal(atom.querySelector('id').textContent, id);
  assert.equal(atom.querySelector('link').getAttribute('href'), url);
  assert.equal(atom.querySelector('published').textContent, published);
  assert.equal(atom.querySelector('updated').textContent, modified);
  assert.equal(json.id, id);
  assert.equal(json.url, url);
  assert.equal(json.date_published, published);
  assert.equal(json.date_modified, modified);
});
