<div align="center">

# 🔨 CraftFlow

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=github&utm_campaign=craft-flow)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![CI](https://github.com/JanSzewczyk/craft-flow/actions/workflows/pr-check.yml/badge.svg)](https://github.com/JanSzewczyk/craft-flow/actions/workflows/pr-check.yml)
[![GitHub stars](https://img.shields.io/github/stars/JanSzewczyk/craft-flow?style=social)](https://github.com/JanSzewczyk/craft-flow/stargazers)

**A SaaS platform for craftsmen — create project timelines and share progress with clients via a single link**

[Product](#-product) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) •
[Documentation](#-table-of-contents)

</div>

---

## 👋 What is CraftFlow?

**Problem:** Craftsmen (carpenters, plumbers, finishers) waste time answering client questions ("What stage is my order
at?"). Documents, contracts, and job-site photos are scattered across SMS messages, emails, and chat apps.

**Solution:** CraftFlow is a simple B2B2C SaaS platform that lets a craftsman create a **project timeline** and share it
with a client via a single link. The client sees real-time progress, while the contractor manages all their jobs in one
place.

**Growth model (PLG):** Clients receive the link as Guests but are encouraged to create a free account to save their
renovation history forever. By signing up, they enter the CraftFlow ecosystem — becoming a free marketing channel.

## ✨ Product

### 🧑‍🔧 Contractor Zone (`/app/*`)

- **📋 Project Management** — Paginated job list, create new projects, and assign them to clients
- **🗓️ Project Timeline** — Add execution stages, mark them as complete, and track progress
- **📁 Files & Attachments** — Upload contracts (PDF) and photos (JPEG/PNG/WEBP); Supabase Storage serves optimized
  thumbnails
- **📄 Templates (`/app/templates`)** — Project "recipes" (e.g. "Window Installation") copied via Deep Copy — template
  changes don't affect existing projects
- **👥 Client CRM (`/app/clients`)** — Contact database; relational protection prevents deleting clients with active
  projects
- **🎨 Branding (`/app/branding`)** — Customize logo, primary color, and default email message shown in the client
  portal
- **🌙 Light & Dark Theme** — System-wide light/dark/system theme switching available across all views

### 👁️ Client View & PLG Mechanics

- **🔗 Guest View (`/status/[publicToken]`)** — Clean, read-only project view with contractor branding; a Data Mock
  Object (DMO) protects internal notes from unauthorized access
- **🚪 Authwall (PLG)** — A prompt on the timeline encouraging clients to sign up to "save their renovation history
  forever"
- **✨ Account Auto-Linking** — When a client signs up, the server searches their email across all CRM databases and
  links historical projects to their global Clerk ID
- **🖥️ Client Portal (`/client/*`)** — Registered client dashboard with active jobs and history views

### 💳 Subscriptions & Limits (Clerk Billing)

B2B subscription model with a 14-day trial:

| Plan         | Active Projects | Templates | Branding    |
| ------------ | --------------- | --------- | ----------- |
| **Basic**    | 5               | 2         | Locked      |
| **Standard** | 20              | 10        | ✅ Unlocked |
| **Premium**  | Unlimited       | Unlimited | ✅ Unlocked |

### 🏗️ Onboarding & Authorization

- **Role-based Registration** — Sign-up form assigns `publicMetadata.roles: ["contractor"]` in Clerk
- **Plan Selection** — Clerk Billing plan selection is enforced before entering the dashboard
- **Stepper State Persistence** — Onboarding progress is saved to the database, preventing data loss on refresh
- **Middleware Protection** — Middleware blocks `/app/*` for users without `onboardingComplete: true` and an active plan

### 🔐 Admin Panel

Available only after assigning the `admin` role in Clerk:

- KPI overview: number of active contractors, MRR, PLG growth
- Ability to ban a contractor account and provide technical support (Impersonate)

---

## 🛠️ Tech Stack

### 🏗️ Core

- [![Next.js](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/next?logo=nextdotjs&logoColor=white&label=Next.js)](https://nextjs.org/)
  — App Router, Turbopack, React Compiler (automatic memoization)
- [![React](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/react?logo=react&logoColor=white&label=React)](https://react.dev/)
  — React Server Components and Server Actions
- [![TypeScript](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/typescript?logo=typescript&logoColor=white&label=TypeScript)](https://www.typescriptlang.org/)
  — strict mode, `noUncheckedIndexedAccess`, `ts-reset`
- [![Tailwind CSS](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/tailwindcss?logo=tailwindcss&logoColor=white&label=Tailwind%20CSS)](https://tailwindcss.com/)
  — CSS-first configuration paired with
  [@szum-tech/design-system](https://www.npmjs.com/package/@szum-tech/design-system)
- [![Design System](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@szum-tech/design-system?label=Design%20System)](https://www.npmjs.com/package/@szum-tech/design-system)
  — Radix UI components, OKLCH design tokens, `lucide-react` icons

### 🔐 Auth & Data

- [![Clerk](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@clerk/nextjs?logo=clerk&logoColor=white&label=Clerk)](https://clerk.com/)
  — Authentication with Custom UI (hooks: `useSignIn`, `useSignUp`) and Clerk Billing for subscription plans
- [![Drizzle ORM](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/drizzle-orm?label=Drizzle%20ORM)](https://orm.drizzle.team/)
  — Type-safe SQL on PostgreSQL hosted in [Supabase](https://supabase.com/)
- [![Supabase](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@supabase/supabase-js?logo=supabase&logoColor=white&label=Supabase)](https://supabase.com/)
  — PostgreSQL hosting + Storage for project attachments
- [![Resend](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/resend?logo=resend&logoColor=white&label=Resend)](https://resend.com/) +
  [![React Email](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@react-email/components?label=React%20Email)](https://react.email/)
  — transactional emails rendered as React components
- [![React Hook Form](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/react-hook-form?logo=reacthookform&logoColor=white&label=React%20Hook%20Form)](https://react-hook-form.com/) +
  [![Zod](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/zod?logo=zod&logoColor=white&label=Zod)](https://zod.dev/)
  — form handling with schema validation

### 🔧 Infrastructure

- [![T3 Env](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@t3-oss/env-nextjs?label=T3%20Env)](https://env.t3.gg/)
  — build-time validated, type-safe environment variables
- [![LogTape](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/@logtape/logtape?label=LogTape)](https://logtape.org/)
  — structured JSON logging with request ids and redaction
- [![next-themes](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/next-themes?label=next-themes)](https://github.com/pacocoursey/next-themes)
  — light/dark/system theme switching

### 🧪 Testing & Quality

- [![Vitest](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/vitest?logo=vitest&logoColor=white&label=Vitest)](https://vitest.dev/)
  — dual-project setup: `unit` (Node) and `storybook` (Playwright/Chromium)
- [![Playwright](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/playwright?logo=playwright&logoColor=white&label=Playwright)](https://playwright.dev/)
  — E2E tests with accessibility checks via `@axe-core/playwright`
- [![Storybook](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/storybook?logo=storybook&logoColor=white&label=Storybook)](https://storybook.js.org/)
  — browser-rendered interaction tests in CSF Next format
- [![Biome](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/@biomejs/biome?logo=biome&logoColor=white&label=Biome)](https://biomejs.dev/)
  — linting and formatting (`biome.json`)
- [![mimicry-js](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/mimicry-js?label=mimicry-js)](https://www.npmjs.com/package/mimicry-js) +
  [![Faker](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/@faker-js/faker?label=Faker)](https://fakerjs.dev/)
  — typed test data builders

### 🤖 Automation

- **🚀 [GitHub Actions](https://github.com/features/actions)** — PR check (sharded test matrix), AI code review,
  automated releases
- [![semantic-release](https://img.shields.io/github/package-json/dependency-version/JanSzewczyk/craft-flow/dev/semantic-release?label=semantic-release)](https://github.com/semantic-release/semantic-release)
  — versioning and changelog on merge to `main`

---

## 📖 Table of Contents

- [✨ Product](#-product)
- [🛠️ Tech Stack](#️-tech-stack)
- [🎯 Getting Started](#-getting-started)
- [🚀 Deployment](#-deployment)
- [📃 Scripts Overview](#-scripts-overview)
- [🧪 Testing](#-testing)
- [🎨 Styling & Design System](#-styling--design-system)
- [💻 Environment Variables](#-environment-variables)
- [📝 Logging](#-logging)
- [🚀 GitHub Actions](#-github-actions)
- [🔒 Server-only Code](#-server-only-code)
- [📁 Project Structure](#-project-structure)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)
- [🙏 Acknowledgments](#-acknowledgments)
- [📧 Contact & Support](#-contact--support)

---

## 🎯 Getting Started

### 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js** 24.x or higher (CI runs on Node 24)
- **npm** package manager (the project uses `legacy-peer-deps=true` via `.npmrc`)
- **Git** for version control
- A [Clerk](https://clerk.com/) account — authentication and subscription billing
- A [Supabase](https://supabase.com/) project — PostgreSQL database and file storage
- A [Resend](https://resend.com/) account — transactional email

### 📦 Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/JanSzewczyk/craft-flow.git
cd craft-flow
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

```env
# Logging configuration
LOG_LEVEL=debug

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Resend
RESEND_API_KEY=re_xxxxxxxx
CONTACT_EMAIL_TO=your@email.com

# Supabase
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
SUPABASE_URL=https://[ref].supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxxxxx
```

#### 4. Set Up the Database

```bash
npm run db:generate
npm run db:migrate
```

#### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Deployment

Deploy to **Vercel** with a single click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=github&utm_campaign=craft-flow)

### Deployment Steps

1. Click the "Deploy with Vercel" button
2. Connect your GitHub repository
3. Configure environment variables in the Vercel dashboard
4. Deploy — your application goes live with automatic CI/CD

---

## 📃 Scripts Overview

### 🛠️ Development

| Script            | Description                             |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Start development server with Turbopack |
| `npm run build`   | Production build                        |
| `npm run start`   | Start production server                 |
| `npm run analyze` | Bundle analyzer (client, server, edge)  |

### 🗄️ Database

| Script                | Description                                     |
| --------------------- | ----------------------------------------------- |
| `npm run db:generate` | Generate Drizzle migrations from schema changes |
| `npm run db:migrate`  | Apply pending migrations                        |
| `npm run db:push`     | Push schema directly (dev only)                 |
| `npm run db:studio`   | Open Drizzle Studio GUI                         |

### 🧹 Code Quality

| Script                     | Description                          |
| -------------------------- | ------------------------------------ |
| `npm run biome:check`      | Lint, format and import-order check  |
| `npm run biome:ci`         | Same check with GitHub annotations   |
| `npm run biome:fix`        | Apply formatting and safe fixes      |
| `npm run biome:lint`       | Linter only                          |
| `npm run biome:lint:fix`   | Apply safe lint fixes                |
| `npm run biome:format`     | Formatting check only                |
| `npm run biome:format:fix` | Apply formatting                     |
| `npm run type-check`       | TypeScript type check                |

### 🧪 Testing

| Script                   | Description                                  |
| ------------------------ | -------------------------------------------- |
| `npm run test`           | Run all Vitest tests                         |
| `npm run test:coverage`  | Generate full coverage report                |
| `npm run test:unit`      | Unit tests only (with coverage)              |
| `npm run test:watch`     | Watch mode                                   |
| `npm run test:storybook` | Storybook component tests (Chromium browser) |
| `npm run test:e2e`       | Playwright E2E tests (requires build)        |
| `npm run test:e2e:ui`    | Playwright UI mode                           |

### 📚 Storybook

| Script                    | Description                  |
| ------------------------- | ---------------------------- |
| `npm run storybook:dev`   | Start Storybook on port 6006 |
| `npm run storybook:build` | Build static Storybook       |
| `npm run storybook:serve` | Serve built Storybook        |

---

## 🧪 Testing

CraftFlow has a three-layer testing infrastructure.

### 🔬 Unit Tests (Vitest — Node environment)

```bash
npm run test:unit
```

Unit tests use the `*.test.ts` pattern and run in the Node environment. Run a single file:

```bash
npx vitest run --project=unit path/to/file.test.ts
```

### 🧩 Component Tests (Vitest + Storybook — Playwright/Chromium)

```bash
npm run test:storybook
```

Storybook interaction tests run in a real Chromium browser via `@vitest/browser-playwright`. Stories use CSF Next format
with the `.test()` method:

```typescript
const meta = preview.meta({
  title: "Features/...",
  component: MyComponent,
  args: { requiredProp: defaultBuilder.one() } // required props as default meta args
});
export const Default = meta.story({});
Default.test("renders correctly", async ({ canvas }) => { ... });
```

Run a single story file:

```bash
npx vitest run --project=storybook path/to/component.stories.tsx
```

### 🎭 End-to-End Tests (Playwright)

Build the app first, then run the tests:

```bash
npm run build && npm run test:e2e
```

Playwright UI mode for debugging:

```bash
npm run test:e2e:ui
```

---

## 🎨 Styling & Design System

CraftFlow uses **[Tailwind CSS 4](https://tailwindcss.com/)** with a CSS-first configuration and the
**[Szum-Tech Design System](https://www.npmjs.com/package/@szum-tech/design-system)**, which provides:

- ✅ Ready-made components built on [Radix UI](https://www.radix-ui.com/)
- 🎨 OKLCH semantic color tokens and design tokens
- 🌙 Light, dark, and system theme switching via [next-themes](https://github.com/pacocoursey/next-themes) — applies
  across all views including the client portal
- 📖 [Component documentation](https://szum-tech-design-system.vercel.app/?path=/docs/components--docs)

### Usage

```typescript
import { Button, Card, Tooltip } from "@szum-tech/design-system";
```

Icons are provided via `lucide-react` (re-exported through the design system). Use `startIcon`/`endIcon` props on
`Button` — not children.

---

## 💻 Environment Variables

[T3 Env](https://env.t3.gg/) provides build-time validation of environment variables.

### Configuration Files

- **`data/env/server.ts`** — Server-only variables (CLERK_SECRET_KEY, RESEND_API_KEY, DATABASE_URL, SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY, LOG_LEVEL, CONTACT_EMAIL_TO)
- **`data/env/client.ts`** — Client-safe variables (must use `NEXT_PUBLIC_` prefix)

### Benefits

- ✅ Fully typed access across the entire codebase
- ✅ Build-time validation — missing variables fail fast
- ✅ Empty strings treated as `undefined`
- ✅ Skip validation in Docker builds with `SKIP_ENV_VALIDATION=true`

---

## 📝 Logging

CraftFlow uses **[LogTape](https://logtape.org/)**, configured once in `lib/logging.ts` and started from
`instrumentation.ts`. Development writes a readable console and `tmp/app.log`; everywhere else, JSON lines on
stdout/stderr.

### Usage

```typescript
import { getLogger } from "@logtape/logtape";

const log = getLogger(["app", "projects", "service"]);

log.info("Project created", { userId, projectId });
log.error("DB insert failed", { userId, operation: "createProject", errorCode: error.code });
```

### Log Levels

```bash
LOG_LEVEL=fatal     # Fatal errors only
LOG_LEVEL=error     # Errors and above
LOG_LEVEL=warning   # Warnings and above
LOG_LEVEL=info      # Info and above (default)
LOG_LEVEL=debug     # Debug messages and above
LOG_LEVEL=trace     # Everything
```

### Built-in Logging

- **Request logging** — `proxy.ts` logs the method, path (no query string, guest token masked) and user agent, returns
  the request id as `X-Request-ID` and forwards it to the app
- **Request id** — server actions, route handlers and page data loading run inside `withRequestContext`, so their lines
  carry the same `requestId`
- **Redaction** — passwords, tokens, secrets, keys, cookies and `authorization` fields are dropped at any depth from the
  production output and `tmp/app.log`
- **Error boundaries** — `app/error.tsx` and `app/global-error.tsx` use the browser console

---

## 🚀 GitHub Actions

### Available Workflows

#### 1. ✅ PR Check (`pr-check.yml`)

Runs on every pull request with the following jobs:

- 🏗️ **Build** — Verifies the project builds successfully
- 📖 **Build Storybook** — Verifies Storybook builds successfully
- 🌿 **Biome** — Linting and formatting check with GitHub inline annotations
- 🛠️ **TypeScript** — Type checking
- ♻️ **Prewarm Playwright Cache** — Installs Chromium once before the test matrix to prevent cache-save race conditions
- 🧪 **Test (shard N/4)** — **4 parallel shards** using Vitest's native `--shard=N/4` mechanism. Each shard runs an
  equal portion of unit (`*.test.ts`) and Storybook (`*.stories.tsx`) tests, with the
  [blob reporter](https://vitest.dev/guide/improving-performance#sharding) producing a coverage shard per job.
- 📊 **Coverage Report** — Merges the 4 blob shards with `vitest run --merge-reports`, generates a unified coverage
  summary, and posts it as a PR comment via
  [vitest-coverage-report-action](https://github.com/davelosert/vitest-coverage-report-action).
- 🎭 **Playwright E2E** — End-to-end test suite (Chromium)
- 🔍 **Dependency Review** — Audits dependency changes for known vulnerabilities

The matrix uses `fail-fast: false` so a failure in one shard does not cancel the remaining three — all shards always
finish and the coverage report is always generated.

#### 2. 🤖 AI Code Review (`code-review.yml`)

Automated code review on every PR via OpenAI (requires `OPENAI_API_KEY` secret).

#### 3. 🚢 Publish (`publish.yml`)

Triggered on merge to `main`:

- 📦 Determines next version via [Semantic Release](https://github.com/semantic-release/semantic-release) +
  [Conventional Commits](https://www.conventionalcommits.org/)
- 📝 Updates `CHANGELOG.md`
- 🏷️ Creates a GitHub release
- 🔢 Bumps version in `package.json`

---

## 🔒 Server-only Code

The [`server-only`](https://www.npmjs.com/package/server-only) package prevents server code from leaking into the client
bundle:

```typescript
import "server-only";

export async function getSecretData() {
  // Build-time error if imported by a Client Component
}
```

The `lib/supabase/db.ts` database client uses `server-only` — it will never reach the browser.

---

## 📁 Project Structure

```
craft-flow/
├── .claude/              # Claude Code configuration (agents, skills, hooks)
├── .github/
│   └── workflows/        # GitHub Actions (pr-check, code-review, publish)
├── .storybook/           # Storybook configuration and decorators
├── __mocks__/            # Vitest module mocks
├── app/                  # Next.js App Router
│   ├── (auth)/           # Auth pages (sign-in, sign-up, forgot-password)
│   ├── (marketing)/      # Public marketing pages
│   ├── (onboarding)/     # Onboarding flow with plan selection
│   ├── (public)/         # Public project status view (/status/[token])
│   ├── app/              # Contractor dashboard (projects, clients, templates)
│   ├── client/           # Client portal (active jobs, history)
│   └── api/              # API routes (health check)
├── components/           # Shared React components
├── constants/            # Static data and configuration
├── data/
│   └── env/              # T3 Env type-safe environment variables
├── docs/                 # Project documentation
├── drizzle/              # Generated Drizzle migrations
├── features/             # Feature-driven domain modules (self-contained)
├── lib/
│   └── supabase/         # Drizzle ORM client and central schema exports
├── public/               # Static assets (images, fonts, icons)
├── stories/              # Standalone Storybook stories (design-system docs)
├── tests/
│   ├── e2e/              # Playwright end-to-end tests
│   ├── integration/      # Storybook integration test setup
│   └── unit/             # Vitest unit tests
├── types/                # Shared TypeScript type augmentations
├── utils/                # Shared utility helpers
├── drizzle.config.ts     # Drizzle ORM configuration
├── next.config.ts        # Next.js configuration
├── playwright.config.ts  # Playwright E2E configuration
├── proxy.ts              # Request logging middleware
├── tsconfig.json         # TypeScript configuration
└── vitest.config.ts      # Vitest configuration
```

### Key Directories

- **`app/`** — App Router with route groups: `(auth)`, `(marketing)`, `(onboarding)`, `(public)` for the guest status
  view, `app/` for the contractor dashboard, and `client/` for the client portal
- **`features/{domain}/`** — 10 self-contained domain modules: `auth`, `billing`, `contact`, `contractor`, `crm`,
  `marketing`, `onboarding`, `projects`, `shared`, `templates`. Each contains its own `components/`, `schemas/`,
  `types/`, `server/db/`, `server/services/`, `server/actions/`, and `test/builders/`
- **`lib/supabase/`** — Drizzle ORM client (`db.ts`) and central schema exports (`schema.ts`) — server-only
- **`data/env/`** — T3 Env type-safe environment variable definitions
- **`tests/`** — Three test environments: unit (Node), Storybook (browser), E2E (Playwright)

### Important Configuration Files

- **`next.config.ts`** — Next.js build, React Compiler, image domains, health check rewrites
- **`drizzle.config.ts`** — ORM and migration configuration
- **`vitest.config.ts`** — Dual-project Vitest setup (unit + storybook)
- **`proxy.ts`** — Request logging middleware (not `middleware.ts`)
- **`tsconfig.json`** — TypeScript strict mode with `~/` path alias
- **`.npmrc`** — Sets `legacy-peer-deps=true` (required for the dependency tree)

---

## 🤝 Contributing

Contributions are welcome. Follow this flow:

1. Fork the repository
2. Create a branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes using [Conventional Commits](https://www.conventionalcommits.org/)
4. Push the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Make sure your code passes all tests and lint checks before opening a PR.

---

## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

CraftFlow is built with amazing open-source tools and libraries:

- [Next.js](https://nextjs.org/) — The React Framework
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS framework
- [TypeScript](https://www.typescriptlang.org/) — JavaScript with syntax for types
- [Vitest](https://vitest.dev/) — Next generation testing framework
- [Playwright](https://playwright.dev/) — E2E testing framework
- [Storybook](https://storybook.js.org/) — UI component explorer
- And many more amazing libraries!

---

## 📧 Contact & Support

Have questions, suggestions, or found an issue?

- 🐛 [Open an issue](https://github.com/JanSzewczyk/craft-flow/issues)
- ⭐ [Star this repository](https://github.com/JanSzewczyk/craft-flow)
- 👨‍💻 Check out my [GitHub profile](https://github.com/JanSzewczyk)

---

<div align="center">

**Made with ❤️ by [Szum-Tech](https://github.com/JanSzewczyk)**

If this project helped you, please consider giving it a ⭐ on GitHub!

[⬆ Back to Top](#-craftflow)

</div>
