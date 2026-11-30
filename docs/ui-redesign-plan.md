# UI redesign plan: the rest of the site

Status: **planned, not built.** The home page is done and live (commit 01648e7, 1 Dec 2026). This file is the design brief for every other page. Nothing here is implemented until the owner says so. When that happens: build on a branch, show it, then merge (same as the home page and the analysis page).

## 1. The look (already proven on the home page)

- **Night base.** One continuous dark page (`#0b0907`) with drifting oxblood and gold colour, a faint grid and grain. Text is `surface` / `dark-body` / `dark-soft`. Gold is the action colour; teal means success or live; oxblood is for warnings and emphasis.
- **Glass cards**, never flat boxes. `glass-dark` / `glass-solid`, a light running round the edge (`beam`, with `beam-teal` and `beam-rose` variants), and a soft 3D tilt under the mouse (`Tilt3D`).
- **Headings rise in word by word** (`RevealWords`), with the key phrase in gold using `*asterisks*`.
- **One signature moment per page.** Every page gets one thing you can touch or watch (a quiz, a 3D object, a pinned scroll), not ten small effects. The home page has three: the 3D exam, the pinned journey, the try-3-questions mock.
- **Honest content.** No invented numbers, testimonials, percentiles or scarcity. Illustrations are labelled "Illustration". The sample questions are ours and say so.

## 2. The shared kit (do this first, once)

Promote what the home page built from `src/components/site/home-fx/` into `src/components/fx/` so every page imports the same pieces:

| Piece | What it is |
|---|---|
| `PageShell` | Dark backdrop, cursor light, section dots (rail), `overflow-x-clip` |
| `RevealWords`, `Reveal` | Word-by-word headings, fade-up blocks |
| `Tilt3D`, `Spot`, `.beam`, `.glass-dark`, `.glass-solid` | Cards |
| `Journey` | Pinned scroll storyteller: pass steps, get a 3D deck. Reuse for How it works, Guidance, XAT |
| `Carousel3D` | The turning ring of cards. Reuse for packages and mentors |
| `TryMock` pattern | A real mini interaction with the real marking. Reuse for XAT Decision Making and the guidance quiz |
| `Cube`, `Drift`, `Kinetic`, `Magnetic`, `Particles`, `Count`, `HeroStage` | Decoration and motion |
| `MobileDock` | Bottom main-action bar on phones |

Rules for every page: only `transform` and `opacity` animate; every loop sleeps when off screen; reduced motion gets a still page with all content intact; one `PageShell` per page; no horizontal scroll at 375px; run `next build` before merging; check LCP on a mid-range phone.

**Header and footer:** make the dark header the default for every public page (today it is dark only on `/`). Add a **Cmd-K** command palette on desktop ("Take a free mock", "Book a call", "XAT mocks", "FAQ") and a thin page-transition fade between routes.

## 3. Pages, in the order I would do them

### 1. `/start` (the ad landing page). Highest value, most care.
Traffic here costs money, so it stays fast and the form stays above the fold on a phone.
- **Signature:** after the email is typed, an envelope on screen opens and the login-link card slides out as the real email is sent (the real "Check your inbox" state, made visual). The 3-step orbit (link, password, mock) turns slowly beside it.
- Dark night page, the 3D mini-exam from the home hero scaled down, founder note as the dark glass card, the "what you get" four as Spot cards.
- Keep: the quick-start form logic, Meta Pixel events, `?fbclid` and campaign capture, the sign-up for existing accounts.
- No heavy particles on this page (LCP). Aurora and grain only.
- Measure: `start_quick_submit` rate against the current page. Ship behind the old page for a few days if possible.

### 2. `/mocks` (SNAP) and `/xat-mocks`. The shop shelf.
- **Signature (SNAP):** the paper as a **3D exploded stack**: four section layers (English, Reasoning, Quant & DI, and so on) separate as you scroll, each showing its question count and time. Then the 10 mocks as a **deck of cards** that flip to show live or "opens on date". The 5-pack or 10-pack toggle morphs the price per mock with a count animation.
- **Signature (XAT):** a real **Decision Making question** you can answer (5 options, a rationale, the marking rule for blanks), plus the Part 1 / Part 2 clock drawn as a two-part timeline. XAT is the part students fear, so show it.
- Sticky buy bar on phones. Prices and packs come from the catalog, unchanged.

### 3. `/guidance` (the 1:1 calls). Direct revenue.
- **Signature:** a **"Which call is for me?" quiz** (3 questions: where are you, what's stuck, how much time) that ends on 15, 30 or 45 minutes with one gold button. Reuses the `TryMock` pattern.
- A 3D Zoom window with the call agenda ticking in, the "pick two 2-hour windows" step drawn as a day strip, price and duration cards with the running-light border.
- Strong dark call-to-action at the end; matches the promo email template.

### 4. `/packages` and `/services`. The catalogue.
- **Signature:** the products as a **constellation** grouped by journey stage (Practice, Plan, Convert), or the `Carousel3D` ring on a phone-friendly fallback. Filter chips (Mocks, Calls, Interview prep) re-arrange it.
- A sticky compare strip: pick two products, see them side by side. "Coming soon" products are visibly locked (the same locked-card look as the journey).

### 5. `/how-it-works`. A natural fit for the pinned `Journey`.
- Six steps (sign up, free mock, analysis, plan, call, convert) each with a live mini visual. Mostly reuse; low effort.

### 6. `/login` and `/signup`. Calm, not crazy.
- Split screen: the slow 3D exam on the left (desktop only), the form on the right. Password versus login-link as two clear tabs. Nothing that delays the form. Keep every auth flow exactly as is.

### 7. `/checkout`. Trust, not show.
- Order summary as one tilting glass card, a clean stepper, the trust lines (secure payment, refund rule in plain words). **No** new motion on the payment fields. Razorpay and coupon logic untouched.

### 8. `/about`, `/mentors`, `/results`, `/become-a-mentor`, `/faq`, `/contact`
- **About:** the scroll-drawn timeline already there, on the night base, with the portrait floating.
- **Mentors:** the `Carousel3D` ring of people. **Only** real mentors and real facts.
- **Results:** be careful. No percentiles until there is a real sample. Until then: an **interactive sample analysis explorer** (the real new analysis page, on synthetic data, labelled) is the honest proof.
- **Become a mentor:** unify with the new look; the referral numbers stay off the page.
- **FAQ:** instant search, grouped categories, the dark accordion from the home page.
- **Contact:** a message that visibly flies into an inbox on send; an honest reply-time line.

### 9. The student portal (after login)
Keep it calm and fast: students sit exams here. Motion is for orientation and reward.
- **Dashboard ("mission control"):** one big **next action** card (resume a running mock, start the next mock, book the review call), a progress ring across their mocks, a tiny timeline of what they did. A small celebration when they finish a mock.
- **Mocks list:** mocks as cartridges with state glows (not started, running, done) and the score on the done ones.
- **Result page:** already redesigned. Possible add-on: a shareable score card image.
- **Dark and light themes** both supported (the portal has a toggle today).
- **Never touch:** the exam runner (`/exam/[slug]`) and its timing, scoring and submission. Live students use it. At most, polish the start and submit screens, and only after a separate review.

### 10. Admin. Last, optional.
Utility first. A few tasteful upgrades only: the dashboard stat cards and the running-mocks list. No 3D.

## 4. Order and effort (rough)

1. Extract the shared kit and make the dark header the default (small).
2. `/start`, then `/mocks` and `/xat-mocks`, then `/guidance` (the three that make money).
3. `/packages`, `/services`, `/how-it-works`, `/login`, `/checkout`.
4. About, mentors, results, FAQ, contact, become-a-mentor.
5. Student dashboard and mocks list.
6. Admin touches, only if wanted.

Each step: branch, build, screenshots, owner review, then merge. Roughly one to two sittings per numbered page group.

## 5. Risks and how I handle them

- **Speed.** Ad traffic is mostly phones. Budget: no layout shift, the hero text paints before any script, loops sleep off screen, fewer particles and blurs on small screens.
- **Taste fatigue.** One loud moment per page, calm elsewhere. The portal stays quiet.
- **Honesty.** Illustrations are labelled; sample data is synthetic; no made-up proof.
- **Regressions.** Business logic (prices, checkout, auth, exams, scoring) is never edited in a design pass. Only presentation files change.
- **Measure.** Every key button already has a `data-track`; compare click rates before and after each page ships.

## 6. Questions for the owner before building

- Should the dark header and footer become the default for all public pages?
- `/start`: OK to run old and new side by side for a few days to compare?
- Is a Cmd-K palette and page transitions wanted, or too much?
- Any page that should stay calm and light on purpose?
