# OrbiTrading membership hosting (staging)
This is a separate Node server, not a GitHub Pages deployment. The existing app assets remain unchanged, and this branch does not alter the live Pages or Android workflows.

## Run
Node 22+. From the repo root:
```
cd paywall
npm install
npm run check
npm start
```
Configure Application Default Credentials for Firebase project trading-practice-aps (use a service identity, not a key in the repo). Add the deployment hostname to Firebase Auth authorised domains. Environment: APP_ORIGIN (exact HTTPS origin in production), NODE_ENV=production, PORT (default 8080), STRIPE_SECRET_KEY and STRIPE_PRICE_ID (recurring price chosen by owner), optional ADMIN_UIDS (comma-separated Firebase user IDs, never emails). Configure Stripe customer portal and use test-mode credentials first. Without Stripe only explicitly configured administrator UIDs can access paid assets. Do not expose these environment values in browser code. The public pricing screen does not invent a price; checkout displays the actual amount. Paid status is retrieved server-side from Stripe, cached for 15 seconds; no client-side flag or redirect grants access.

## Deployment security checklist (mandatory before accepting money)
- The current repository is PUBLIC. Migrate source and all assets/history to a private repository or private build input. Disable the legacy public GitHub Pages deployment and remove public releases, APKs and alternate copies containing the full banks/answers. Previously downloaded content cannot be recalled. New paid content must never be committed to a public repository.
- Serve the Node application at a private-origin HTTPS host (e.g. Cloud Run with a Firebase-authorised custom hostname). Do not deploy the whole repo to any static hosting root. Only the explicit public routes are public. Disable CDN caching of authenticated responses. The protected application does not register its legacy service worker.
- Do not package paid assets in future APKs; migrate Android to the hosted authenticated experience and review its native bridge/Google login before release. Old APKs remain extractable.
- Configure Stripe test product/price, checkout and portal, then verify free/paid/cancelled users, revocation, logout, direct asset requests, browser back, and sign-in on every target device. Verify Firebase Firestore user-data rules separately; this server does not change them.
- Run browser and payment integration tests before moving production traffic. No deployment or billing account has been activated by this commit.
- Access control prevents unauthorised downloads from this server, not copying by authorised subscribers.

## Routes
Public: /, /login, /pricing, /billing. Protected: /app/dashboard, /app/trading, /app/coding, /app/lessons, /app/trainers, /app/games, /app/firms, /app/glossary. Protected assets use /app/... and require a verified Firebase session plus active matching Stripe subscription (or explicit admin UID). Existing app hash subroutes are kept to preserve its internal navigation and state.

## Sandbox product
OrbiTrading Premium: GBP 9.99/month, Stripe sandbox price `price_1UhNQW37vDDIhHvRJbLQcCpf`. Use the sandbox account's secret in the host's encrypted environment; never commit it. The billing portal is configured with end-of-period cancellation. Live pricing is not activated.
