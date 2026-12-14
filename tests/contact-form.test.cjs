const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'site.js'), 'utf8');
const start = source.indexOf('if (form) {');
const end = source.indexOf("document.querySelectorAll('[data-assistant-showcase]')", start);

function setup(fetchImpl) {
  const values = { name: 'Visitor', email: 'visitor@example.com', service: 'sales', option: 'starter', message: 'Please help with inquiries.', website: '' };
  const fields = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { value }]));
  fields.service.options = [{ value: 'sales' }];
  const handlers = {};
  const button = { innerHTML: 'Send inquiry', disabled: false };
  const result = { hidden: true, dataset: {}, textContent: '' };
  let resets = 0;
  const form = {
    elements: { namedItem: key => fields[key] },
    querySelector: () => button,
    addEventListener: (event, handler) => { handlers[event] = handler; },
    reportValidity: () => true,
    setAttribute() {}, removeAttribute() {},
    reset: () => { resets += 1; }
  };
  vm.runInNewContext(source.slice(start, end), {
    form, result, fetch: fetchImpl, URLSearchParams,
    window: { location: { search: '' } }, document: { querySelectorAll: () => [] }
  });
  return { submit: () => handlers.submit({ preventDefault() {} }), fields, button, result, resets: () => resets };
}

test('posts real inquiry and clears only after server acceptance', async () => {
  let request;
  const ui = setup(async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ ok: true, reference: 'abc123' }) };
  });
  await ui.submit();
  assert.equal(request.url, '/api/inquiry');
  assert.equal(JSON.parse(request.options.body).email, 'visitor@example.com');
  assert.equal(ui.result.dataset.state, 'success');
  assert.match(ui.result.textContent, /abc123/);
  assert.equal(ui.resets(), 1);
  assert.equal(ui.button.disabled, false);
});

test('SMTP error preserves input and enables another attempt', async () => {
  const ui = setup(async () => ({ ok: false, json: async () => ({ ok: false, message: 'Mail unavailable.' }) }));
  await ui.submit();
  assert.equal(ui.result.dataset.state, 'error');
  assert.equal(ui.fields.message.value, 'Please help with inquiries.');
  assert.equal(ui.resets(), 0);
  assert.equal(ui.button.disabled, false);
});

test('network error and a static preview never show fake success', async () => {
  for (const response of [async () => { throw new Error('offline'); }, async () => ({ ok: true, json: async () => { throw new Error('HTML'); } })]) {
    const ui = setup(response);
    await ui.submit();
    assert.equal(ui.result.dataset.state, 'error');
    assert.equal(ui.resets(), 0);
  }
});

test('second click cannot send while the first request is pending', async () => {
  let calls = 0;
  let accept;
  const ui = setup(() => {
    calls += 1;
    return new Promise(resolve => { accept = resolve; });
  });
  const pending = ui.submit();
  assert.equal(ui.button.disabled, true);
  await ui.submit();
  assert.equal(calls, 1);
  accept({ ok: true, json: async () => ({ ok: true }) });
  await pending;
  assert.equal(ui.button.disabled, false);
});
