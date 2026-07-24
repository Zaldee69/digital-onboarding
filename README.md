# Digital Onboarding — Tilaka Starsign

A client-side, multi-step company registration wizard for **Starsign** (Tilaka Nusa Teknologi's digital-signature/e-Stamp platform). Users fill out company data, upload legal documents, designate PIC/admin contacts, pick a subscription package, and confirm payment — all without a backend; the entire flow runs in the browser against an in-memory store.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19 |
| Styling | Tailwind CSS v4 |
| UI primitives | [shadcn](https://ui.shadcn.com)-style components on top of [`@base-ui/react`](https://base-ui.com) |
| State | [Zustand](https://github.com/pmndrs/zustand) — single store, one slice per wizard step |
| Forms & validation | [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) (`@hookform/resolvers/zod`) |
| Icons / toasts | [lucide-react](https://lucide.dev), [sonner](https://sonner.emilkowal.ski) |
| Unit tests | [Vitest](https://vitest.dev) + Testing Library (jsdom) |
| E2E tests | [Playwright](https://playwright.dev) (Chromium, Firefox, WebKit) |

> **Note on Next.js version**: this repo intentionally pins a Next.js release whose APIs may differ from older training data / tutorials. Before touching anything under `app/`, check the docs shipped in `node_modules/next/dist/docs/` rather than assuming a familiar API — see `AGENTS.md`.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it immediately redirects to `/register`, the only real route in the app.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js dev server (Turbopack) |
| `npm run build` | Production build (also runs the TypeScript project check) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (includes the React Compiler / `react-hooks` rule set) |
| `npm test` | Run unit tests once (Vitest) |
| `npm run test:coverage` | Unit tests with coverage (80% threshold on `lib/`, `store/`, `components/`) |
| `npm run test:e2e` | Run the full Playwright suite (spins up a **production** build automatically) |
| `npm run test:e2e:ui` | Same, in Playwright's interactive UI mode |

## Project structure

```
app/
  page.tsx              → redirects "/" to "/register"
  register/page.tsx      → the wizard shell: renders the active step + the modal chain
  layout.tsx              → root layout, loads TopBar + global font/metadata

components/
  layout/                → TopBar, ProgressSteps (the 4-step progress bar)
  steps/
    step1/                → Data Perusahaan (company info)
    step2/                → Dokumen Pendukung (legal documents + optional e-Stamp)
    step3/                → PIC & Admin (contacts, conditionally e-Stamp identities)
    step4/                → Persetujuan (package selection, ToS agreement, summary)
  modals/                 → TnCModal → OrderSummaryModal → TotalPriceModal → SuccessModal
  shared/                 → FormField, FileUpload, RadioPill, SectionCard, NavigationButtons, InfoBox
  ui/                     → shadcn-style primitives (button, input, select, dialog, checkbox, …)
  ConfirmationPage.tsx    → final screen shown after the modal chain completes

store/
  useOnboardingStore.ts   → the single Zustand store (see "State management" below)

lib/
  schemas.ts              → Zod schemas + field-order constants, one per step
  validations.ts          → framework-agnostic helpers (email/URL/file validation, keystroke filters)
  utils.ts                → formatting (Rupiah), order-total math, registration ID, clipboard helper

types/onboarding.ts        → domain types + static data (PACKAGES, PROVINCES, SECTORS, STEPS)

e2e/                       → Playwright suite (see "Testing" below)
tests/                     → Vitest unit tests for store/utils/validations
```

## Architecture

### The wizard flow

`app/register/page.tsx` owns two pieces of top-level UI state: `currentStep` (1–4, persisted in the store) and `modal` (`"none" | "tnc" | "summary" | "total" | "success"`, local `useState`). Only **one step component is ever mounted at a time** — the wrapper div is keyed on `currentStep`, so switching steps fully remounts the next one.

```
Step 1 → Step 2 → Step 3 → Step 4 → TnC Modal → Order Summary → Total Price → Success → Confirmation Page
 (company)  (docs)   (PIC)   (package + ToS)
```

Each step's "Lanjutkan" button runs that step's form validation; only on success does it call `nextStep()`. `ProgressSteps` lets users jump back to any **already-completed** step (`step <= currentStep`) but blocks jumping ahead.

### State management

One Zustand store (`store/useOnboardingStore.ts`) holds four slices — `step1` (CompanyData), `step2` (DocumentsData), `step3` (PicAdminData), `step4` (ApprovalData) — plus `currentStep` and `registrationId`. There is **no persistence** (no localStorage/backend): refreshing the page resets everything.

The store is the cross-component source of truth: Step 4's summary table, the success modal, and the confirmation page all read previous steps' data directly from it. This matters for how forms are wired (next section) — every keystroke in a step form is synced back into the store immediately, not just on submit, so that:
- other components always see current data, and
- navigating away mid-edit and back preserves what was typed.

### Forms & validation

Each step component (`components/steps/step{1,2,3}/index.tsx`) uses `react-hook-form` with a Zod schema from `lib/schemas.ts` via `zodResolver`. The pattern per step:

```ts
const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
  resolver: zodResolver(stepSchema),
  defaultValues: stepN,       // seeded from the store on mount
  mode: "onBlur",
  reValidateMode: "onChange",
});

useEffect(() => {
  const subscription = watch((value) => updateStepN(value));
  return () => subscription.unsubscribe();
}, [watch, updateStepN]);
```

- Plain `<Input>`/`<Textarea>` fields use `register()`. Fields with a keystroke filter (`textCharsOnly`, `numbersOnly` from `lib/validations.ts`) override `onChange` to mutate the DOM value in place before delegating to the registered handler.
- Non-native widgets — the Select, RadioPill groups, and every FileUpload — are wired via `Controller`, since they're controlled components rather than real `<input>` elements.
- Boolean toggles with no backing DOM element (`eStampEnabled`, `bukanDirektur`, `picIsDirektur`) are read/written via `useWatch`/`setValue` rather than `register`/`Controller`.
- Step 3's schema is a **factory** (`makeStep3Schema(eStampEnabled)`) because several of its rules depend on `step2.eStampEnabled`, a cross-step value.
- Submit-time scroll-to-first-error reuses `scrollToFirstError` (`lib/validations.ts`) by first re-sorting Zod's error object into each step's declared `STEPn_FIELD_ORDER`, since object-level `.superRefine()` issues aren't emitted in form order.

### The e-Stamp conditional flow

e-Stamp is the app's main branching path. Enabling it in Step 2 (`step2.eStampEnabled`) unlocks:
- two additional required documents in Step 2, and a paid-verification choice (Tilaka vs. Client — Tilaka adds `TILAKA_VERIFICATION_FEE` to the final total, `lib/utils.ts`),
- two additional identity sections in Step 3 ("Direktur e-Stamp", "PIC e-Stamp"), with two sub-toggles:
  - **"PIC Perusahaan adalah Direktur e-Stamp"** — copies PIC name/email into the Direktur fields and disables them; edits to PIC name/email while this is on keep live-syncing into the (disabled) Direktur fields.
  - **"Saya bukan Direktur"** — requires a Surat Kuasa (power of attorney) upload.

Disabling e-Stamp in Step 2 clears its own file fields **and** calls `resetStep3EStampFields()` on the store, so stale identity data from a previous enable/disable cycle can't silently resurface and pass validation if e-Stamp is turned back on.

### The modal chain

After Step 4, submission flows through four modals rendered in `app/register/page.tsx` (all four are always mounted; each opens based on the `modal` state):

1. **TnCModal** — the "Setuju" button stays disabled until the user scrolls the terms to the bottom.
2. **OrderSummaryModal** — package list, discount code, payment method.
3. **TotalPriceModal** — tax/admin/platform/e-Stamp-fee breakdown, final total.
4. **SuccessModal** — generates `registrationId` (`lib/utils.ts`), shown with a copy-to-clipboard button.

Closing the success modal replaces the whole page with `ConfirmationPage`.

## Testing

### Unit tests (Vitest)

```bash
npm test              # run once
npm run test:coverage # with coverage thresholds
```

Covers `lib/validations.ts`, `lib/utils.ts`, and `store/useOnboardingStore.ts` (`tests/*.test.ts`). Vitest is configured (`vite.config.ts`) to exclude `e2e/**`, since Playwright specs also match the default `*.spec.ts` glob.

### End-to-end tests (Playwright)

```bash
npm run test:e2e
```

`playwright.config.ts` builds and serves a **production** build for the test run (`next build && next start`), not `next dev` — dev mode's Fast Refresh overhead caused real, reproducible event-timing flakiness under WebKit during development of this suite.

| Spec | Covers |
|---|---|
| `full-flow.spec.ts` | Every field, including optional ones, Step 1 → Confirmation Page in one continuous run |
| `happy-path.spec.ts` | Minimal path without e-Stamp, end-to-end |
| `estamp-flow.spec.ts` | Minimal path with e-Stamp enabled, end-to-end |
| `step1-validation.spec.ts` | Required/format validation on Step 1 |
| `step2-validation.spec.ts` | Required/length validation on Step 2, e-Stamp docs required when enabled |
| `step3-validation.spec.ts` | Required validation on Step 3 (with and without e-Stamp), "PIC adalah Direktur e-Stamp" auto-fill/live-sync |
| `step-navigation.spec.ts` | Initial render state, progress-bar navigation, back-button, in-progress-edit persistence |
| `package-selection.spec.ts` | Step 4 package quantity stepper, multi-package totals |
| `helpers.ts` | Shared fill-a-step helpers reused across specs |

Playwright drives the UI purely by element `id`, ARIA role, and visible Indonesian text — any change to those in the step components is a breaking change for the suite.

## Conventions

- No comments explaining *what* code does — only *why*, for non-obvious constraints (see existing files for the expected density).
- Validation rules and their exact error strings live in `lib/schemas.ts`; don't reintroduce hand-rolled per-component validation.
- Keep the Zustand store as the single cross-component source of truth — if a new step field needs to be read elsewhere, read it from the store, not by prop-drilling from a step component.
