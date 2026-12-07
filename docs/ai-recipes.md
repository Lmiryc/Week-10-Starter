# AI Recipes with OpenAI

The app calls `POST /api/recipes`. This Expo server route calls OpenAI's
[Responses API](https://developers.openai.com/api/docs/guides/structured-outputs)
with a strict JSON schema, then validates the recipes before returning them.
Ingredient selection, quantities, cooking modes, and saved recipe fallback are preserved.

## Local setup

Add these values to your ignored `.env` file:

```dotenv
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-5.4-mini
```

`OPENAI_MODEL` is optional. The default is
[`gpt-5.4-mini`](https://developers.openai.com/api/docs/models/gpt-5.4-mini).
Overrides must support the Responses API and Structured Outputs.
The old `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` settings are no longer used.

Restart Metro after changing server environment variables:

```bash
npx expo start --dev-client --clear
```

Open AI Recipes, choose ingredients and amounts, then tap **Find recipes**.
Identical successful requests are cached in the screen to avoid repeat API calls.
If a request fails, the app explains the reason, shows saved recipes, and offers
**Retry AI recipes**. OpenAI API usage is billed to the API account.

The key stays in the server route. Never use an `EXPO_PUBLIC_` prefix, put the key
in `app.config.ts`, or commit `.env`. Recipe requests use `store: false`.
This change requires no additional native modules or development build.

## Deployment

Local Expo development serves `/api/recipes` automatically, including requests
from the native app. A standalone production app also needs the Expo server
deployed, with `OPENAI_API_KEY` configured in the server's environment and the
Expo Router `origin` pointing to that deployment. Setting a mobile build secret
alone does not deploy an API server. See
[Expo API routes](https://docs.expo.dev/router/web/api-routes/).
Before a public rollout, protect the deployed endpoint with authentication and
usage limits so third parties cannot spend your API quota.

## Troubleshooting

- Not configured: set `OPENAI_API_KEY` on the server and restart it.
- Authentication: check that the OpenAI API key is valid and has permission to create responses.
- Usage limit: check API billing, credits, and project limits in the OpenAI dashboard.
- Busy: OpenAI returned a rate limit; wait briefly and retry.
- Model unavailable: check access to the configured `OPENAI_MODEL`.
- Timeout or unfinished recipes: retry; incomplete output is never cached as a success.

Run the mocked API contract tests without a real key or API charges:

```bash
npm run test:recipes
```
