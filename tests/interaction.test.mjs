import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const html = readFileSync('dist/index.html', 'utf8');

function page(t) {
  const { window } = new JSDOM(html, {
    url: 'https://openmapx.org/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  t.after(() => window.close());
  window.matchMedia = () => ({ matches: true, addEventListener() {} });
  return window;
}

test('the scheme follows the system, persists an override and responds to other tabs', t => {
  const window = page(t);
  const { document, localStorage } = window;
  const theme = document.querySelector('#theme');
  const scheme = document.querySelector('meta[name="color-scheme"]');
  assert.equal(scheme.content, 'light dark');
  localStorage.setItem('color-scheme', 'dark');
  window.eval(document.querySelector('head script').textContent);
  assert.equal(scheme.content, 'dark');
  window.eval(document.querySelector('body script:not([src])').textContent);
  assert.equal(theme.value, 'dark');
  assert.equal(theme.parentElement.hidden, false);
  assert.equal(document.querySelector('#navigation').hasAttribute('popover'), false);
  theme.value = 'light';
  theme.dispatchEvent(new window.Event('change'));
  assert.equal(localStorage.getItem('color-scheme'), 'light');
  assert.equal(scheme.content, 'light');
  window.dispatchEvent(new window.StorageEvent('storage', { key: 'color-scheme', newValue: 'dark' }));
  assert.equal(theme.value, 'dark');
  theme.value = 'light dark';
  theme.dispatchEvent(new window.Event('change'));
  assert.equal(localStorage.getItem('color-scheme'), null);
  assert.equal(scheme.content, 'light dark');
});

test('the theme can change with browser storage blocked', t => {
  const window = page(t);
  Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  for (const script of window.document.querySelectorAll('script:not([src])')) window.eval(script.textContent);
  const theme = window.document.querySelector('#theme');
  theme.value = 'dark';
  theme.dispatchEvent(new window.Event('change'));
  assert.equal(window.document.querySelector('meta[name="color-scheme"]').content, 'dark');
});

test('the SDK connects each named mode to its panel and loads pictures on selection', async t => {
  const window = page(t);
  // Node runs this file in its own process. Supply the DOM globals the web adapter uses.
  for (const key of ['window', 'document', 'HTMLElement', 'HTMLButtonElement', 'Element', 'Node',
    'customElements', 'MutationObserver', 'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent',
    'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'Document', 'ShadowRoot',
    'AbortController', 'NodeFilter', 'DOMRect', 'HTMLInputElement']) {
    globalThis[key] = window[key];
  }
  globalThis.CSS = window.CSS ?? { escape: value => value };
  globalThis.ResizeObserver = window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.Element.prototype.scrollIntoView = () => {};
  const { createAgent } = await import('@ui-sdk/web/agent');
  const agent = createAgent();
  await import('../src/lib/comparison.ts');
  const settle = () => new Promise(resolve => window.requestAnimationFrame(resolve));
  await settle();
  const tabs = document.querySelector('ui-tabs');
  const buttons = [...tabs.querySelectorAll('[role=tab]')];
  const panels = [...tabs.querySelectorAll('[role=tabpanel]')];
  assert.equal(tabs.querySelector('[role=tablist]').getAttribute('aria-label'), 'Travel mode');
  assert.deepEqual(buttons.map(b => b.textContent.trim()), ['By bike', 'On foot', 'Transit']);
  assert.equal(panels.length, 3);
  assert.equal(tabs.querySelectorAll('figure > picture').length, 1);
  function selected(index) {
    for (const [i, button] of buttons.entries()) {
      assert.equal(button.getAttribute('aria-controls'), panels[i].id);
      assert.equal(panels[i].getAttribute('aria-labelledby'), button.id);
      assert.equal(button.getAttribute('aria-selected'), String(index === i));
      assert.equal(button.tabIndex, index === i ? 0 : -1);
      assert.equal(button.hasAttribute('data-selected'), index === i);
      assert.equal(panels[i].hidden, index !== i);
    }
    const name = ['cycle', 'walk', 'transit'][index];
    assert.equal(panels[index].querySelector('figure > picture img').getAttribute('src'), `/art/${name}.webp`);
  }
  selected(0);
  buttons[0].focus();
  for (const [key, index] of [['ArrowRight', 1], ['End', 2], ['Home', 0], ['ArrowLeft', 2]]) {
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await settle();
    assert.equal(document.activeElement, buttons[index]);
    selected(index);
  }
  buttons[0].click();
  await settle();
  selected(0);
  buttons[0].blur();
  const control = agent.snapshot().find(entry => entry.component === 'tabs');
  assert.equal(control.label, 'Travel mode');
  const result = await agent.act({ steps: [{ ref: control.items[1].label, action: 'press' }] });
  assert.equal(result.ok, true, result.error?.message);
  await settle();
  selected(1);
  assert.equal(tabs.querySelectorAll('figure > picture').length, 3);
});
