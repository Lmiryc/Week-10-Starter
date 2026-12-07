import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { afterEach, beforeEach, test } from 'node:test';

// Resolve the same app alias Metro uses while running the actual route in Node.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === '@/data/mockRecipes'
      ? new URL('../data/mockRecipes.ts', import.meta.url).href : specifier, context);
  },
});
const { POST } = await import('../app/api/recipes+api.ts');
hooks.deregister();

const recipe = {
  title: 'Tomato eggs', emoji: '🍳', minutes: 15, servings: 2,
  ingredients: ['tomato', 'eggs'], steps: ['Cook 2 tomatoes.', 'Add 2 eggs and cook until set.'],
};
const completed = (text = JSON.stringify({ recipes: [recipe] })) => ({
  status: 'completed',
  output: [
    { type: 'reasoning', summary: [] },
    { type: 'message', content: [{ type: 'output_text', text }] },
  ],
});
const request = (body = { have: ['tomato', 'eggs'], amounts: { tomato: 2, eggs: 2 }, mode: 'now' }) =>
  new Request('http://localhost/api/recipes', { method: 'POST', body: JSON.stringify(body) });
const originalFetch = globalThis.fetch;
const originalKey = process.env.OPENAI_API_KEY;
const originalModel = process.env.OPENAI_MODEL;

beforeEach(() => {
  process.env.OPENAI_API_KEY = 'test-key-not-real';
  delete process.env.OPENAI_MODEL;
  globalThis.fetch = async () => { throw new Error('Unexpected network request'); };
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = originalModel;
});

test('direct OpenAI request uses server key, Responses schema and quantities; output items are parsed', async () => {
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer test-key-not-real');
    assert.equal(options.method, 'POST');
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'gpt-5.4-mini');
    assert.equal(body.store, false);
    assert.equal(body.max_output_tokens, 3000);
    assert.match(body.input, /Tomatoes \(2 whole\)/);
    assert.match(body.input, /ONLY the ingredients/);
    assert.equal(body.text.format.type, 'json_schema');
    assert.equal(body.text.format.strict, true);
    assert.equal(body.text.format.schema.additionalProperties, false);
    assert.ok(body.text.format.schema.properties.recipes.items.properties.ingredients.items.enum.includes('eggs'));
    assert.equal(options.signal.aborted, false);
    return Response.json(completed());
  };
  const response = await POST(request());
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(calls, 1);
  assert.equal(data.recipes[0].title, recipe.title);
  assert.deepEqual(data.recipes[0].ingredients, recipe.ingredients);
  assert.equal(JSON.stringify(data).includes('test-key'), false);
});

test('model override and planning mode are honored; unknown ingredients and invalid amounts are removed', async () => {
  process.env.OPENAI_MODEL = ' custom-model ';
  globalThis.fetch = async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'custom-model');
    assert.match(body.input, /up to 2 ingredients/);
    assert.match(body.input, /The user has: Tomatoes, Eggs\./);
    assert.equal(body.input.includes('untrusted-id'), false);
    return Response.json(completed());
  };
  const response = await POST(request({ have: ['tomato', 'eggs', 'tomato', 'untrusted-id'],
    amounts: { tomato: 100, eggs: -1 }, mode: 'plan' }));
  assert.equal(response.status, 200);
});

test('recipe emoji preserves complete graphemes including joined sequences and variation selectors', async () => {
  for (const emoji of ['🧑‍🍳', '👩🏽‍🍳', '👨‍👩‍👧‍👦', '🏳️‍🌈', '🍽️']) {
    globalThis.fetch = async () => Response.json(completed(JSON.stringify({
      recipes: [{ ...recipe, emoji: ` ${emoji}🍳 ` }],
    })));
    const response = await POST(request());
    assert.equal(response.status, 200);
    assert.equal((await response.json()).recipes[0].emoji, emoji);
  }
  globalThis.fetch = async () => Response.json(completed(JSON.stringify({ recipes: [{ ...recipe, emoji: ' ' }] })));
  assert.equal((await (await POST(request())).json()).recipes[0].emoji, '🍽️');
});

test('missing configuration, malformed input and empty selections do not call OpenAI', async () => {
  delete process.env.OPENAI_API_KEY;
  assert.deepEqual(await (await POST(request())).json(), { error: 'not_configured' });
  process.env.OPENAI_API_KEY = 'test-key-not-real';
  for (const body of [null, [], 'bad']) assert.equal((await POST(request(body))).status, 400);
  assert.equal((await POST(new Request('http://localhost/api/recipes', { method: 'POST', body: '{' }))).status, 400);
  assert.deepEqual(await (await POST(request({ have: ['unknown'] }))).json(), { recipes: [] });
});

test('provider failures return safe distinct errors without exposing provider messages', async () => {
  for (const [status, code, error, expectedStatus] of [
    [401, 'invalid_api_key', 'authentication', 503],
    [403, 'permission_denied', 'authentication', 503],
    [404, 'model_not_found', 'model_unavailable', 502],
    [429, 'insufficient_quota', 'quota_exceeded', 429],
    [429, 'rate_limit_exceeded', 'rate_limited', 429],
    [500, 'server_error', 'upstream', 502],
  ]) {
    globalThis.fetch = async () => Response.json({ error: { code, message: 'Private provider details' } }, { status });
    const response = await POST(request());
    assert.equal(response.status, expectedStatus);
    assert.deepEqual(await response.json(), { error });
  }
});

test('refusals, incomplete output and malformed recipes cannot become successful cached results', async () => {
  for (const [body, error] of [
    [{ status: 'incomplete', output: [] }, 'incomplete'],
    [{ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'No' }] }] }, 'refused'],
    [completed('{'), 'invalid_response'],
    [completed(JSON.stringify({ recipes: [] })), 'invalid_response'],
    [completed(JSON.stringify({ recipes: [null, { title: 'Invalid' }] })), 'invalid_response'],
    [{ status: 'completed', output: [] }, 'invalid_response'],
  ]) {
    globalThis.fetch = async () => Response.json(body);
    const response = await POST(request());
    assert.ok(response.status >= 400);
    assert.deepEqual(await response.json(), { error });
  }
});

test('timeouts, connection failures, and invalid HTTP JSON remain recoverable', async () => {
  for (const [failure, error, status] of [
    [new DOMException('Timeout', 'TimeoutError'), 'timeout', 504],
    [new TypeError('Private network details'), 'failed', 502],
    [new SyntaxError('Bad JSON'), 'invalid_response', 502],
  ]) {
    globalThis.fetch = async () => { throw failure; };
    const response = await POST(request());
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { error });
  }
});

test('request cancellation also cancels the upstream request', async () => {
  const controller = new AbortController();
  controller.abort();
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.signal.aborted, true);
    throw options.signal.reason;
  };
  const response = await POST(new Request('http://localhost/api/recipes', {
    method: 'POST', body: JSON.stringify({ have: ['eggs'] }), signal: controller.signal,
  }));
  assert.equal(response.status, 502);
});
