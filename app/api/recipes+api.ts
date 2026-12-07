/**
 * POST /api/recipes — asks OpenAI for recipe ideas using the Responses API.
 *
 * Runs on the server only: OPENAI_API_KEY is read here and never sent to the app.
 * Body: { have: string[] (ingredient ids), mode: 'now' | 'plan' }
 * Returns: { recipes: Recipe[] }
 */
import { formatAmount, INGREDIENTS, MAX_AMOUNT } from '@/data/mockRecipes';
import type { Recipe } from '@/data/mockRecipes';

const OPENAI_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = 'gpt-5.4-mini';
const KNOWN_IDS = INGREDIENTS.map((i) => i.id);
// One displayed emoji can contain several code points (variation selectors, ZWJ, skin tones).
const EMOJI_SEGMENTER = new Intl.Segmenter('en', { granularity: 'grapheme' });

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['recipes'],
  properties: {
    recipes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'emoji', 'minutes', 'servings', 'ingredients', 'steps'],
        properties: {
          title: { type: 'string' },
          emoji: { type: 'string' },
          minutes: { type: 'integer' },
          servings: { type: 'integer' },
          ingredients: { type: 'array', items: { type: 'string', enum: KNOWN_IDS } },
          steps: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};

function buildPrompt(have: string[], amounts: Record<string, number>, mode: 'now' | 'plan') {
  const list = INGREDIENTS.map((i) => `${i.id} (${i.label})`).join(', ');
  const owned = have
    .map((id) => {
      const label = INGREDIENTS.find((i) => i.id === id)?.label ?? id;
      return amounts[id] ? `${label} (${formatAmount(id, amounts[id])})` : label;
    })
    .join(', ');
  const rule =
    mode === 'now'
      ? 'Every recipe must be cookable right now using ONLY the ingredients the user has.'
      : 'Recipes may use up to 2 ingredients the user does not have yet, so they can plan a shopping trip.';
  return [
    'You help people cook with rescued surplus food so it does not go to waste.',
    `The user has: ${owned}.`,
    `Known ingredient ids: ${list}.`,
    rule,
    'Assume only water, salt, black pepper, cooking oil and sugar are always available; do not list them.',
    'Any other spice or herb must come from the known ingredient ids and be listed in the recipe ingredients.',
    'Respect the amounts: a recipe must not use more of an ingredient than the user has.',
    'Size each recipe to what the amounts allow and say how many people it serves.',
    'Suggest 4 to 6 simple home recipes. For each: a short title, one food emoji, total minutes, servings,',
    'the ingredient ids it needs (only from the known list), and 2 to 5 short steps that state the amounts used.',
  ].join('\n');
}

/** Keep only well-formed recipes so a bad model answer can't break the screen. */
function clean(raw: unknown): Recipe[] {
  const list = record(raw).recipes;
  if (!Array.isArray(list)) return [];
  const out: Recipe[] = [];
  list.slice(0, 6).forEach((item: unknown, i) => {
    const r = record(item);
    const title = typeof r?.title === 'string' ? r.title.trim().slice(0, 60) : '';
    const ingredients: string[] = Array.isArray(r?.ingredients)
      ? [...new Set<string>(r.ingredients.filter((id: unknown) => typeof id === 'string' && KNOWN_IDS.includes(id)))]
      : [];
    const steps: string[] = Array.isArray(r?.steps)
      ? r.steps.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 6).map((s: string) => s.trim().slice(0, 200))
      : [];
    if (!title || ingredients.length === 0 || steps.length === 0) return;
    const minutes = Math.min(240, Math.max(1, Math.round(Number(r?.minutes) || 20)));
    const rawEmoji = typeof r.emoji === 'string' ? r.emoji.trim() : '';
    const emoji = EMOJI_SEGMENTER.segment(rawEmoji)[Symbol.iterator]().next().value?.segment ?? '🍽️';
    const servings = Math.min(12, Math.max(1, Math.round(Number(r?.servings) || 2)));
    out.push({
      id: `ai-${i}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title,
      emoji,
      minutes,
      servings,
      ingredients,
      steps,
    });
  });
  return out;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return Response.json({ error: 'not_configured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    const input: unknown = await request.json();
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return Response.json({ error: 'bad_request' }, { status: 400 });
    }
    body = record(input);
  } catch {
    return Response.json({ error: 'bad_request' }, { status: 400 });
  }
  const have = Array.isArray(body.have)
    ? [...new Set(body.have.filter((id): id is string => typeof id === 'string' && KNOWN_IDS.includes(id)))]
    : [];
  const mode = body.mode === 'plan' ? 'plan' : 'now';
  if (have.length === 0) return Response.json({ recipes: [] });

  // Only accept sensible numbers for ingredients the user actually has.
  const rawAmounts = (body.amounts && typeof body.amounts === 'object' ? body.amounts : {}) as Record<string, unknown>;
  const amounts: Record<string, number> = {};
  for (const id of have) {
    const n = Number(rawAmounts[id]);
    if (Number.isFinite(n) && n > 0 && n <= MAX_AMOUNT) amounts[id] = n;
  }

  try {
    const res = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
        input: buildPrompt(have, amounts, mode),
        text: { format: { type: 'json_schema', name: 'recipes', strict: true, schema: SCHEMA } },
        max_output_tokens: 3000,
        store: false,
      }),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]),
    });
    if (!res.ok) {
      const data = record(await res.json().catch(() => null));
      const code = record(data.error).code;
      let error = 'upstream';
      let status = 502;
      if (res.status === 429) {
        error = code === 'insufficient_quota' ? 'quota_exceeded' : 'rate_limited';
        status = 429;
      } else if (res.status === 401 || res.status === 403) {
        error = 'authentication';
        status = 503;
      } else if (res.status === 404 || code === 'model_not_found') {
        error = 'model_unavailable';
      }
      // Never log the key, prompt, or full provider response.
      console.warn(`[api/recipes] OpenAI responded ${res.status} (${error})`);
      return Response.json({ error }, { status });
    }
    const data = record(await res.json());
    if (data.status !== 'completed') {
      return Response.json({ error: data.status === 'incomplete' ? 'incomplete' : 'upstream' }, { status: 502 });
    }
    // Raw HTTP responses contain output items; output_text is an SDK convenience.
    const output = Array.isArray(data.output) ? data.output : [];
    const content = output.flatMap((item: unknown) => {
      const message = record(item);
      return message.type === 'message' && Array.isArray(message.content) ? message.content : [];
    }).map(record);
    if (content.some((part) => part.type === 'refusal')) {
      return Response.json({ error: 'refused' }, { status: 422 });
    }
    const text = content.filter((part) => part.type === 'output_text' && typeof part.text === 'string')
      .map((part) => part.text).join('');
    const recipes = clean(JSON.parse(text));
    if (recipes.length === 0) {
      return Response.json({ error: 'invalid_response' }, { status: 502 });
    }
    return Response.json({ recipes });
  } catch (e) {
    const error = e instanceof Error && e.name === 'TimeoutError' ? 'timeout'
      : e instanceof SyntaxError ? 'invalid_response' : 'failed';
    console.warn('[api/recipes] request failed:', e instanceof Error ? e.name : 'unknown');
    return Response.json({ error }, { status: error === 'timeout' ? 504 : 502 });
  }
}
