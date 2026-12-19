# Look-parity screenshots

Playwright `toHaveScreenshot` gate for the Panda → vanilla-extract port. The
decision and route set are recorded on issues #274 and #276; this directory is
the harness only.

## What is compared

| id             | path                            | template         |
| -------------- | ------------------------------- | ---------------- |
| `home`         | `/`                             | static           |
| `about`        | `/about`                        | static           |
| `signin`       | `/signin`                       | static           |
| `signup`       | `/signup`                       | static           |
| `listing`      | `/3d-models`                    | static           |
| `model-detail` | `/3d-models/abstract-sculpture` | Model detail     |
| `category`     | `/3d-models/categories/art`     | category listing |

Viewports: `mobile` 390×844, `tablet` 768×1024, `desktop` 1280×800 — inside the
Panda `mobile` (35rem) and `tablet` (62.5rem) bands, not on the line. Seven
routes × three viewports = 21 full-page goldens in
`__screenshots__/<project>/<route>.png`.

This is not the Lighthouse route set. `scripts/perf/lighthouse/routes.mjs` stays
locked for perf runs. `playwright.config.ts` ignores `**/look-parity/**`, so
`bun run test:e2e` still runs only the functional specs.

## Goldens are Linux-only

The app ships system font stacks, no webfonts (ADR 0002), so the same markup
paints differently on mac, Fedora and Ubuntu. Goldens are captured **only**
inside the pinned Playwright image from `.github/workflows/look-parity.yml`
which must match `@playwright/test`. A local capture is not a baseline — do
not commit one.

Regenerate after a deliberate visual change — always on Actions, never on a
developer machine:

1. Add the `look-parity:regenerate` label to the PR. **Look parity goldens**
   runs and uploads the `look-parity-goldens` artifact. The dispatch alternative
   captures the ref you select, not your PR: pick the branch you want captured,
   since dispatching the default branch regenerates main.
2. Download the artifact and replace `__screenshots__/` with its contents.
3. Commit, push, remove the label. The next `Look parity` run compares against
   the new set.

The gate and regeneration are **separate workflows**, and that is deliberate.
`Look parity` (`screenshots`) only compares, on code events plus push; it never
runs on label events, so a label edit cannot cancel a compare and replace it
with a skipped check that reports success. `Look parity goldens` (`goldens`) is a
tool: it regenerates, it never compares, and nothing gates on its check.

## What is neutralised before the capture

- **Animations and transitions** — `animations: disabled` in the config plus a
  `STILL_STYLES` style tag that clears `animation`, `animation-timeline`,
  `animation-range` and `transition`, so neither a CSS animation nor a
  scroll-driven one can be mid-flight.
- **Content images** — every `main img` is masked: catalog card media, model
  detail media and the marketing hero collages on `/` and `/about`. Masks paint
  over the copy that overlays the home hero at 390px, which is accepted — the
  copy is still compared on `/about` and at tablet/desktop, where it is not over
  the collage.
- **Catalog data** — `scripts/look-parity/seed-fixture.ts` builds a throwaway
  libSQL file from the committed migrations with fixed ids and like counts.
  `bun run db:seed` is unusable here: it needs pre-existing users and randomises
  authors and likes, and like counts are rendered in cards and rank the home
  "Most liked" row.
- **Clock and locale** — the job runs `TZ=UTC` with `locale: "en-US"` and
  `timezoneId: "UTC"`; model detail dates come from the fixture, not `now`.

## Run it locally (verification only)

The server runs on the host; only the browser needs the pinned image. CI does
the same split — install, seed, build and `bun run start` on the runner, then
`docker run` the pinned image for Playwright — because the egress firewall's TLS
interception makes downloads inside the image fail.

```bash
export VARLOCK_ENV=test
export TURSO_DATABASE_URL=file:./.tmp/look-parity/catalog.sqlite
export TZ=UTC

bun scripts/look-parity/seed-fixture.ts
# Keep the runner's node command available to Turbopack's child loaders.
bun ./node_modules/next/dist/bin/next build
bun run start   # in another terminal

docker run --rm --network host --ipc=host \
  -v "$PWD":/work -w /work \
  --user "$(id -u):$(id -g)" -e HOME=/tmp/home \
  -e LOOK_PARITY_BASE_URL=http://127.0.0.1:3000 \
  "$(awk '$1 == "LOOK_PARITY_IMAGE:" {print $2}' .github/workflows/look-parity.yml)" \
  bash -lc 'mkdir -p /tmp/home && ./node_modules/.bin/playwright test -c playwright.look-parity.config.ts'
```

Failures write actual/diff images and a trace to `test-results/` (gitignored).

## Out of scope

Not-found, error and loading surfaces, signed-in chrome, `cursor`/`query`
listing variants, and extra devices.
