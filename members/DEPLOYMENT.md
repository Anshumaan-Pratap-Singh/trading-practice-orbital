# Orbital membership migration

This branch preserves the existing workspace and adds a separate server-rendered public site and server-protected workspace routes. It is deliberately not deployed to the existing GitHub Pages origin. The public branch, public release APKs and previous caches are not protected by these changes.

## Run and verify locally
Use Node.js 22+:
```sh
npm install
npm run check
npm test
node members/smoke.mjs
npm start
```
The anonymous smoke test does not require Firebase or Stripe credentials and must pass before launch. For full integration, use a Firebase test account and Stripe test mode. The existing app uses the Firebase project trading-practice-aps. Configure application default credentials for the same project. Do not commit a service account JSON file or Stripe key.

Environment variables:
- APP_ORIGIN: canonical HTTPS origin of the new server; http://localhost:3000 is the development default.
- FIREBASE_PROJECT_ID: defaults to the existing Firebase project; use the matching Firebase web client configuration if switching projects.
- GOOGLE_APPLICATION_CREDENTIALS: path to mounted service account credentials when not using a managed workload identity.
- STRIPE_SECRET_KEY: secret API key for the chosen Stripe account (test mode initially).
- STRIPE_PRICE_ID: a recurring, licensed, fixed-amount Stripe Price ID; no amount or billing period is hard-coded.
- PORT: server port (defaults to 3000).

Use a Node-capable host or a container host. The provided Dockerfile builds the protected server; configure HTTPS, a secret manager and health checks. Never expose the repository folder using a CDN/static file host or separately map the protected directories. Add the new domain to Firebase Auth authorised domains, and configure the Stripe customer portal. Verify Firebase rules restrict user progress documents to their owner. Do not store membership state in client-writable documents.

## Routes
Public: /, /features, /pricing, /login.
Verified account: /account, /checkout (POST), /payment/complete, /billing (POST).
Members: /app/dashboard, /app/trading, /app/coding, /app/lessons, /app/trainers, /app/games, /app/firms, /app/glossary. The current React workspace remains a shared application shell; navigation updates the real URL and retains existing hash-based detail routing. No independent bundle per practice section yet.

The server verifies a Firebase HTTP-only session cookie, checks revocation and verifies current account status plus an active Stripe subscription tied to the UID and configured price, or a manually granted current server-side custom claim (orbitalPremium: true). Checkout never grants access by itself. Membership results are cached for at most 15 seconds and backend failures deny protected requests. Stripe Search can take time to reflect changes; the payment confirmation page checks again. This implementation does not use a webhook or persistent checkout-session deduplication yet. For production, add durable webhook reconciliation, concurrent checkout protection, rate limits, monitoring, tax and cancellation/refund handling. Do not treat the current code as production-audited. No paid offline service worker is registered by the protected server. Browsers can still copy content legitimately delivered while entitled.

## Before commercial launch
1. Move all paid code/data into a private repository (or a new private repository) and deploy only the member server on a new origin. GitHub Pages cannot enforce this access check. Disable the old public Pages deployment and remove public release APKs/assets that embed paid content, after backing up. The original materials may already have been copied; changing visibility cannot revoke previous downloads, forks or caches. Review rights to question content, third-party code and firm logos before commercial distribution.
2. Configure the Firebase and Stripe secrets above, the actual price, currency and billing interval, and billing portal. Sign-in and payments are not activated merely by pushing this branch.
3. Run integration tests: verified unpaid user receives 403 on paid assets and redirects to pricing; paid user opens all eight tabs and reloads deep links; wrong UID/price, unpaid/canceled subscription, revoked account, logout, expired cookie and provider failures deny access. Test Google/email sign-in, sync, mobile layout, Stripe test checkout, duplicate checkout, cancellation/refund behavior, back/forward navigation and coding runtimes. The app is not protected against copying after delivery.
4. Migrate the Android build to a remote authenticated workspace that does not include the paid question or lesson assets, or use a separately designed mobile API. Do not run the current APK release pipeline for the paid branch: it packages the entire static site into a publicly downloadable archive. Existing APKs remain unchanged and unprotected by this branch.
5. Only after testing, merge/deploy through a private production repository. Preserve the original progress backup and test account migration; origin-specific browser local storage will not automatically follow the user, though existing cloud sync can help.
