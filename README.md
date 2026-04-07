# HireReel

 video-based hiring platform. Job seekers record short "WorkShot" videos showcasing their skills and personality. Companies discover talent by swiping through a vertical video feed, viewing profiles, and scheduling interviews — all inside a single mobile app.

---

## Project Structure

This is a **pnpm monorepo** with two main artifacts and a set of shared packages.

```
/
├── artifacts/
│   ├── hr-mobile/          # React Native / Expo mobile app
│   └── api-server/         # Node.js + Express REST API
├── packages/
│   ├── api-spec/           # OpenAPI spec + Orval codegen (hooks + Zod schemas)
│   ├── api-zod/            # Generated Zod validation schemas
│   └── db/                 # Drizzle ORM schema + migrations
├── pnpm-workspace.yaml
└── package.json
```

### Mobile App (`artifacts/hr-mobile/`)

```
hr-mobile/
├── app/                    # File-based routing (Expo Router)
│   ├── _layout.tsx         # Root layout — providers, fonts, auth guard
│   ├── index.tsx           # Entry point — splash + routing logic
│   ├── onboarding.tsx      # 5-step onboarding
│   ├── login.tsx           # Login screen (email / phone tabs)
│   ├── signup.tsx          # Sign up (role-aware)
│   ├── forgot-password.tsx
│   ├── otp-verification.tsx
│   ├── auth-success.tsx
│   ├── edit-profile.tsx
│   ├── add-experience.tsx
│   ├── add-education.tsx
│   ├── add-skill.tsx
│   ├── chat-conversation.tsx
│   ├── notifications.tsx
│   ├── saved.tsx
│   ├── settings/
│   ├── (employee)/         # Employee tab group
│   │   ├── _layout.tsx     # Bottom tab navigator
│   │   ├── index.tsx       # Video feed (TikTok-style)
│   │   ├── discover.tsx    # Search & discovery
│   │   ├── interviews.tsx  # Scheduled interviews
│   │   └── profile.tsx     # Employee profile
│   ├── (company)/          # Company tab group
│   │   ├── _layout.tsx
│   │   ├── index.tsx       # Dashboard
│   │   ├── talent.tsx      # Talent pool + comparison
│   │   ├── jobs.tsx        # Job listings
│   │   └── profile.tsx     # Company profile
│   ├── create/             # WorkShot creation flow
│   ├── candidate/          # Candidate detail view
│   └── profile-setup/      # Post-signup profile setup
├── components/             # Reusable UI components
│   ├── VideoCard.tsx       # Full-screen feed card
│   ├── CommentsSheet.tsx   # Bottom sheet for comments
│   ├── FiltersSheet.tsx    # Feed filter bottom sheet
│   ├── ProfilePreviewSheet.tsx
│   ├── RequestInterviewSheet.tsx
│   ├── VideoManageSheet.tsx
│   ├── AuthInput.tsx
│   ├── OTPInput.tsx
│   ├── PrimaryButton.tsx
│   └── ErrorBoundary.tsx
├── context/
│   ├── AuthContext.tsx     # Auth state + sign-in / sign-up / sign-out
│   ├── ThemeContext.tsx    # Light / Dark / System mode
│   ├── LanguageContext.tsx # i18n locale + RTL switching
│   ├── CompareContext.tsx  # Candidate comparison (up to 3)
│   └── CreateContext.tsx   # WorkShot creation state
├── hooks/
│   ├── useHireReelTheme.ts # Returns typed theme token object
│   ├── useColors.ts        # Raw color access
│   └── useSmartBack.ts     # Platform-aware back navigation
├── constants/
│   ├── theme.ts            # Brand colors, light/dark tokens
│   ├── colors.ts           # Shared color palette
│   └── storage-keys.ts     # All AsyncStorage key constants
├── i18n/
│   ├── index.ts            # i18next init (EN / FR / AR)
│   └── translations/       # en.ts, fr.ts, ar.ts (8 namespaces each)
└── assets/
    ├── images/             # Logos, profile photos, icons
    └── fonts/              # Loaded via expo-google-fonts
```

### API Server (`artifacts/api-server/`)

```
api-server/
├── src/
│   ├── index.ts            # Express app entry point
│   ├── app.ts              # App setup, middleware registration
│   ├── routes/
│   │   ├── index.ts        # Route aggregator
│   │   ├── auth.ts         # /api/auth routes
│   │   ├── users.ts        # /api/users routes
│   │   ├── profiles.ts     # /api/profiles routes
│   │   └── health.ts       # /api/health
│   ├── controllers/
│   │   └── auth.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   └── profile.service.ts
│   ├── middlewares/
│   │   └── auth.ts         # JWT session verification
│   ├── lib/
│   │   ├── supabase.ts     # Supabase client (service role)
│   │   └── logger.ts       # Pino structured logger
│   └── db/
│       └── schema.sql      # PostgreSQL schema (Supabase)
└── package.json
```

---

## Running the App

### Prerequisites

- Node.js 20+
- pnpm 9+
- Expo Go app on your phone (for physical device testing) **or** an iOS/Android simulator

```bash
npm install -g pnpm
```

### Install all dependencies

```bash
pnpm install
```

### Run the mobile app

```bash
pnpm --filter @workspace/hr-mobile run dev
```

Then scan the QR code with **Expo Go** (Android) or the Camera app (iOS).

To run on a specific platform:

```bash
pnpm --filter @workspace/hr-mobile run ios      # iOS simulator
pnpm --filter @workspace/hr-mobile run android  # Android emulator
pnpm --filter @workspace/hr-mobile run web      # Browser (limited)
```

### Run the API server

```bash
pnpm --filter @workspace/api-server run dev
```

The server starts on the port defined by the `PORT` environment variable (default varies by environment).

### Typecheck everything

```bash
pnpm run typecheck
```

---

## Environment Variables

Copy the following into a `.env` file at the repo root (or set them in your environment):

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# API server session
SESSION_SECRET=a-long-random-string
```

> The mobile app currently works without Supabase — auth is mocked via AsyncStorage. Connect real Supabase credentials when you are ready to go live.

---

## Demo Credentials

The mock auth system accepts **any email + any password of 6+ characters**. Pre-configured demo profiles:

| Role | Email | Password |
|------|-------|----------|
| Employee (Amel Yahyaoui) | `amel.yahyaoui@hirereel.dev` | any 6+ chars |
| Company (TechCorp) | `hire@techcorp.dev` | any 6+ chars |

In development mode a **DEV** button appears on the splash screen. Tap it to jump directly into any pre-filled auth state without going through the login flow.

---

## Main Features

### Employee flow
- **Onboarding** — 5-step intro with language and role selection
- **WorkShot feed** — full-screen vertical video feed with like, comment, save, share and follow
- **Discover / Search** — search by name or skill, filter by availability, view popular WorkShots
- **Interviews** — view, accept, reschedule and cancel interview requests with modal flows
- **Profile** — avatar, stats, About/WorkShots/Information tabs, editable experience, education and skills sections
- **Settings** — theme switcher (Light / Dark / System) and language selector (EN / FR / AR with RTL)

### Company flow
- **Dashboard** — metrics overview, recent applications
- **Talent pool** — swipeable candidate cards, side-by-side comparison of up to 3 candidates
- **Jobs** — post and manage job listings
- **Company profile** — editable company overview and details

### Shared
- **Chat** — 1:1 conversation screen
- **Notifications** — interview requests, new WorkShots, announcements
- **Saved** — grid and list view of saved candidates
- **Create flow** — record or pick a video, preview, edit metadata, share

---

## Important Dependencies

### Mobile (`hr-mobile`)

| Package | Purpose |
|---------|---------|
| `expo` ~54 | Core Expo SDK |
| `expo-router` ~6 | File-based navigation |
| `expo-av` | Video playback |
| `expo-camera` | WorkShot recording |
| `expo-linear-gradient` | Gradient backgrounds and avatars |
| `expo-splash-screen` | Controlled splash hide |
| `expo-image-picker` | Gallery access |
| `react-native-gesture-handler` | Swipe gestures |
| `react-native-reanimated` | High-performance animations |
| `react-native-safe-area-context` | Safe area insets |
| `react-native-screens` | Native screen containers |
| `react-native-keyboard-controller` | Keyboard-aware layouts |
| `@tanstack/react-query` | Server state management |
| `@react-native-async-storage/async-storage` | Persistent local storage |
| `i18next` + `react-i18next` | Internationalisation (EN / FR / AR) |
| `@expo-google-fonts/inter` | Inter font family |
| `@expo/vector-icons` | Feather icon set |

### API Server (`api-server`)

| Package | Purpose |
|---------|---------|
| `express` ^5 | HTTP server framework |
| `@supabase/supabase-js` | Supabase auth + database client |
| `drizzle-orm` | Type-safe ORM |
| `pino` + `pino-http` | Structured JSON logging |
| `cors` | Cross-origin request handling |
| `cookie-parser` | Session cookie parsing |
| `esbuild` | Fast TypeScript bundler |

---

## Architecture Notes

- **Auth** is currently mocked via `AsyncStorage`. Replace `AuthContext.tsx` sign-in/sign-up methods with real Supabase calls when Supabase credentials are available.
- **Theme** is driven by `ThemeContext` + `useHireReelTheme()`. Every component reads tokens directly — no prop drilling.
- **i18n** supports full RTL layout switching for Arabic via `I18nManager.forceRTL`.
- **FlatList performance**: the video feed uses `React.memo` on `VideoCard`, `getItemLayout`, `windowSize={3}`, `maxToRenderPerBatch={2}`, and `initialNumToRender={1}` for smooth 60 fps scrolling.
- **API codegen**: edit `packages/api-spec/openapi.yaml`, then run `pnpm --filter @workspace/api-spec run codegen` to regenerate typed React Query hooks and Zod schemas.
