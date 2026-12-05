# AUTOMODO FLOW — AI MVP 0.2

A deployable starter for AUTOMODO FLOW: AI reply drafting, enquiry analysis, follow-up planning and workflow design.

## What is included
- `public/index.html`: responsive product interface
- `src/worker.js`: Cloudflare Worker API proxy; keeps the model API key server-side
- `wrangler.jsonc`: Cloudflare deployment configuration
- `package.json`: Wrangler development tooling

## Requirements
- A Cloudflare account
- A Groq developer account and API key (free-tier access and rate limits depend on provider policy/account)
- Node.js installed on your computer

## Run locally
1. Extract this ZIP.
2. Open a terminal in the extracted `automodo_flow_ai` folder.
3. Run `npm install`.
4. Run `npx wrangler secret put GROQ_API_KEY` and paste your Groq key when prompted.
5. Run `npm run dev`.
6. Open the local URL Wrangler prints.

## Deploy
1. Run `npx wrangler login`.
2. Run `npx wrangler secret put GROQ_API_KEY`.
3. Run `npm run deploy`.
4. Wrangler prints the public `workers.dev` URL.

Do not put the Groq key in `public/index.html`, commit it to Git, or share it in chat. Set `GROQ_MODEL` in `wrangler.jsonc` to a model available to your Groq account if the default is unavailable.

## Important limitations
- AI calls are real only after `GROQ_API_KEY` is configured and the app is run/deployed through the Worker.
- The browser stores saved AI outputs locally. There is no multi-user login, cloud database, tenant isolation, team access, billing, email/WhatsApp integration, or automatic external actions yet.
- Add authentication, per-user data isolation, abuse prevention/rate limiting, usage metering, privacy policy and security review before inviting public users.
- Do not treat generated output as automatically sent or executed.
- Free provider limits can change. Check current provider terms and rate limits before launch.

## Zero-capital note
Cloudflare Workers currently documents a Free tier with 100,000 requests/day, subject to limits. AI inference may have free-tier limits or paid usage. Keep usage capped and monitor the provider dashboard. This is an MVP deployment route, not a guarantee of permanently free commercial operation.
