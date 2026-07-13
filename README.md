# QA Automation Portfolio — Playwright + TypeScript

A small, real, runnable test suite built to practice — and later show off — the skills in a typical SDET/QA automation posting: Playwright + TypeScript, CI/CD, cross-browser/mobile coverage, REST API testing, and a public GitHub repo you can talk through in an interview.

Targets two public, free, no-signup demo services:
- **UI**: [saucedemo.com](https://www.saucedemo.com) (Swag Labs) — an e-commerce demo built specifically for test automation practice.
- **API**: [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com) — a free fake REST API (posts, comments, albums, users). Write endpoints (POST/PUT/DELETE) return realistic responses but don't actually persist data — fine for asserting the contract, which is what these tests do.

## Setup

```bash
npm install
npx playwright install --with-deps   # downloads browser binaries
npm test                             # runs everything
```

Other useful scripts (see `package.json`):

```bash
npm run test:ui        # only the SauceDemo UI suite
npm run test:api       # only the API suite (no browser, fast)
npm run test:headed    # watch the browser while it runs
npm run test:report    # open the last HTML report
npm run codegen        # record new SauceDemo interactions
```

## Structure

```
playwright.config.ts     # 5 projects: chromium / firefox / webkit / mobile-chrome / api
pages/                    # Page Object Model — one class per SauceDemo screen
  LoginPage.ts
  InventoryPage.ts
  CartPage.ts
tests/ui/                 # browser tests, run against all 4 UI projects
  login.spec.ts
  checkout.spec.ts
tests/api/                # request-only tests, run against the api project
  posts.spec.ts
  users.spec.ts
.github/workflows/
  playwright.yml          # CI: install, run, upload report on failure
```

## How this maps to the job requirements

**Playwright (TypeScript)** — `pages/` is a Page Object Model: locators and actions live on the page class, assertions live in the spec files. Locators use `data-test` attributes (SauceDemo exposes these specifically for automation) rather than CSS classes, which is the more resilient pattern. `login.spec.ts` and `checkout.spec.ts` cover a full user journey (login → add to cart → checkout → order confirmation) plus negative cases (locked-out user, bad password, empty form).

**CI/CD** — `.github/workflows/playwright.yml` installs dependencies, installs browsers, runs the suite on every push/PR to `main`, and uploads the report as a build artifact so a failure is debuggable from the Actions tab without re-running locally. The config's `reporter` switches to the mergeable `blob` format when `CI` is set — the format you'd need if this suite ever grew large enough to need `--shard`.

**Cross-browser / cross-platform** — `playwright.config.ts` defines 5 projects: chromium, firefox, webkit (Safari's engine), and a `mobile-chrome` project using device emulation (viewport, touch, user agent) for mobile *web*. Worth knowing for an interview: Playwright emulates mobile web, not native iOS/Android apps — that's a different tool (Appium).

**REST API testing** — `tests/api/*.spec.ts` uses Playwright's built-in `request` fixture, no browser launched. Covers status codes, response shape (`toMatchObject`), relational data (comments belong to a post, albums belong to a user), a 404 case, and a basic response-time assertion.

**Open-source / GitHub portfolio** — push this repo to your own GitHub, keep the CI badge green, and you have a talking point for every bullet above. Suggested next step: open a couple of small, real PRs to an existing open-source testing tool (docs fix, a failing example, a small feature) — that's what "contributions to open-source testing tooling" usually means to an interviewer, more than a solo repo does.

## Verification status

The full suite was executed locally on Windows 11 (2026-07-12): **38/38 tests passed** in ~20 seconds — all 28 UI tests across chromium, firefox, webkit, and mobile-chrome, plus all 10 API tests.

- `npx tsc --noEmit` passes with zero errors.
- The `data-test` selectors in `pages/*.ts` matched SauceDemo's live markup with no fixes needed.
- The JSONPlaceholder response shapes asserted in `tests/api/*.spec.ts` (fields, nesting, status codes) match the live API, including the 404 case and the response-time check.

Not yet verified: the GitHub Actions workflow (`.github/workflows/playwright.yml`). It triggers on push/PR to `main`, so it gets its first real run once this repo is pushed to GitHub.

To reproduce:

```bash
npm install
npx playwright install --with-deps
npm test
```

If SauceDemo's markup ever changes and a selector breaks, `npx playwright codegen https://www.saucedemo.com` shows the current attributes to compare against the hand-written page objects — reading codegen output against your own locators is a normal part of the job.
