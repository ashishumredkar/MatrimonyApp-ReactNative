# MatrimonyApp

Production-ready Indian matrimonial app built with **React Native CLI** + **TypeScript (strict)**.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Environments](#environments)
4. [Local Setup](#local-setup)
5. [Demo Mode](#demo-mode)
6. [Real-time Chat — WebSocket](#real-time-chat--websocket)
7. [State Management](#state-management)
8. [i18n](#i18n)
9. [Design System](#design-system)
10. [Scripts](#scripts)
11. [Build Pipeline](#build-pipeline)
12. [GitHub Secrets Reference](#github-secrets-reference)
13. [Security](#security)

---

## Tech Stack

| Concern | Library |
|---|---|
| Framework | React Native 0.85 (New Architecture) |
| Language | TypeScript 5.8 — strict mode |
| Navigation | React Navigation v7 (native stack + bottom tabs) |
| Global State | Zustand v5 + Immer + MMKV persist |
| Server State | TanStack Query v5 + MMKV offline cache |
| **Realtime / Chat** | **Native WebSocket — `chatWebSocketService` singleton** |
| Forms | React Hook Form + Zod |
| Backend | Firebase (Auth, Firestore, Storage, FCM, RemoteConfig, Analytics, Perf) |
| i18n | i18next v23 + react-i18next (EN / HI / MR) |
| HTTP | Axios + interceptors + silent token refresh |
| Persistent Storage | react-native-mmkv (encrypted) |
| Images | react-native-fast-image + blurhash |
| Animations | Reanimated v4 + Gesture Handler |
| Payments | Razorpay |
| Monitoring | Sentry |
| Testing | Jest + RNTL + Detox |
| CI/CD | GitHub Actions + Fastlane |
| Package Manager | **yarn** |

---

## Project Structure

```
MatrimonyApp/
├── .github/
│   └── workflows/
│       ├── ci.yml          # PR gate — lint, typecheck, unit tests
│       └── build.yml       # Build & distribute (dev / sqa / prod)
├── android/
│   └── app/build.gradle    # Product flavours: dev, sqa, prod
├── fastlane/
│   ├── Fastfile            # iOS + Android lanes per environment
│   └── Appfile             # Bundle IDs per environment
├── src/
│   ├── api/                # Axios client, token storage, all domain APIs
│   ├── components/ui/      # Design system (Button, TextInput, Avatar, Toast…)
│   ├── constants/          # MMKV keys, React Query keys, app-wide constants
│   ├── data/               # Demo fixtures + seedDemoData
│   ├── hooks/              # Custom hooks (network, permissions, chat socket…)
│   │   └── useChatSocket.ts
│   ├── navigation/         # RootNavigator, AuthNavigator, MainTabNavigator
│   ├── screens/
│   │   ├── auth/           # Login, OTP Verify, Language Bootstrap
│   │   ├── onboarding/     # 8-step profile wizard
│   │   ├── discovery/      # Swipeable feed
│   │   ├── profile/        # Profile detail, edit, full-screen photos
│   │   ├── interests/      # Received / Sent / Shortlisted
│   │   ├── matches/        # Mutual matches
│   │   ├── messaging/      # ConversationList, ChatRoom
│   │   ├── subscription/   # Paywall, Razorpay
│   │   ├── settings/       # All settings screens
│   │   └── safety/         # Verify, Report, Block, Safety tips
│   ├── services/
│   │   └── chatWebSocketService.ts   # WS singleton
│   ├── store/              # All Zustand stores
│   ├── theme/              # Tokens, colors (light/dark), typography, ThemeContext
│   └── utils/
│       ├── i18n/           # i18next config + 14 namespaces × 3 locales
│       ├── storage.ts      # MMKV singleton + Query persister
│       ├── logger.ts       # Console in dev / Sentry in prod
│       └── formatters.ts   # Pure formatting utilities
├── .env                    # Local overrides (gitignored)
├── .env.example            # Template for all env vars
├── .env.dev                # Dev environment template
├── .env.sqa                # SQA environment template
├── .env.prod               # Production environment template
├── App.tsx                 # Root component — all providers + WS lifecycle
└── package.json
```

---

## Environments

The app supports three named environments, each with its own API endpoints,
Firebase project, app identifier, and signing config.

| Environment | Purpose | Android ID | iOS Bundle ID | Build output |
|---|---|---|---|---|
| `dev` | Local / feature development | `com.matrimonyapp.dev` | `com.matrimonyapp.dev` | APK |
| `sqa` | QA / staging server | `com.matrimonyapp.sqa` | `com.matrimonyapp.sqa` | APK |
| `prod` | Production / stores | `com.matrimonyapp` | `com.matrimonyapp` | AAB / IPA |

### Env file layout

```
.env           ← local dev copy (gitignored, copy from .env.dev)
.env.example   ← all keys with empty values — always committed
.env.dev       ← dev defaults (committed, real secrets left blank)
.env.sqa       ← sqa defaults (committed, real secrets left blank)
.env.prod      ← prod defaults (committed, real secrets left blank)
```

Real secret values are **never committed**. They live in GitHub Secrets as
`ENV_FILE_DEV`, `ENV_FILE_SQA`, and `ENV_FILE_PROD` (see
[GitHub Secrets Reference](#github-secrets-reference)).

### Key env vars

| Variable | Description |
|---|---|
| `USE_DEMO_DATA` | `true` — in-app fixtures, no backend; `false` — call real API |
| `USE_LOCAL_BACKEND` | `true` — use `API_BASE_URL` in dev; `false` — fall back to demo in `__DEV__` |
| `API_BASE_URL` | REST API base URL |
| `WS_BASE_URL` | WebSocket base URL (`ws://` local, `wss://` remote) |
| `APP_ENV` | `development` \| `staging` \| `production` |
| `BUNDLE_ID` | iOS/Android app identifier for this environment |
| `FIREBASE_*` | Firebase project credentials |
| `SENTRY_DSN` | Sentry project DSN |
| `MMKV_ENCRYPTION_KEY` | Min 16 chars, unique per environment |

---

## Local Setup

### Prerequisites

- Node 20+, Yarn (via Corepack), Ruby 3.2, Xcode 16+, Android Studio Ladybug
- JDK 17 (`brew install --cask temurin@17` on macOS)

### 1 — Install dependencies

```bash
corepack enable
yarn install

# iOS only — install CocoaPods
cd ios && bundle exec pod install && cd ..
```

### 2 — Configure the environment

```bash
# Copy the dev template as your local override
cp .env.dev .env
```

Open `.env` and fill in any values marked empty (Firebase keys, etc.).
The app runs in **demo mode** by default (`USE_DEMO_DATA=true`) — no backend
or Firebase credentials required. See [Demo Mode](#demo-mode).

To switch to the local API later: `yarn demo:disable` then `yarn start:reset`.

### 3 — Run

```bash
yarn android        # Android emulator / device
yarn ios            # iOS simulator / device
yarn start          # Metro bundler only (if already running a device build)
yarn start:reset    # Metro with cleared cache
```

---

## Demo Mode

The app ships with rich seeded data for UI development and stakeholder demos.
Demo vs API mode is controlled by **two flags in `.env`** (inlined at build time
by `react-native-dotenv`):

| Variable | Demo mode | API mode |
|---|---|---|
| `USE_DEMO_DATA` | `true` | `false` |
| `USE_LOCAL_BACKEND` | `false` | `true` |

Effective behaviour is computed in `src/constants/apiMode.ts`:

```typescript
export const isDemoDataMode = USE_DEMO_DATA || (__DEV__ && !USE_LOCAL_BACKEND);
```

In a **dev build**, both flags matter: setting only `USE_DEMO_DATA=false` while
leaving `USE_LOCAL_BACKEND=false` still runs demo fixtures.

### Toggle with yarn scripts

```bash
yarn demo:enable    # fixtures — no backend required
yarn demo:disable   # local API — start matrimony-api first
yarn demo:status    # print current .env flags and effective mode
```

Each command updates `.env` and reminds you to restart Metro. **Always run
`yarn start:reset` after toggling** so Babel re-reads the env file.

| Mode | Login | Data source | Chat |
|---|---|---|---|
| Demo (`demo:enable`) | Any 6-digit OTP | In-app fixtures via `seedDemoData` | Simulated replies |
| API (`demo:disable`) | Phone OTP against backend | `matrimony-api` (or remote URL) | Real WebSocket |

When switching from demo to API, clear app storage or log out once so old
demo tokens and cached fixtures are not reused.

### Local API URLs (after `yarn demo:disable`)

| Device | `API_BASE_URL` | `WS_BASE_URL` |
|---|---|---|
| Android emulator | `http://10.0.2.2:3000/v1` | `ws://10.0.2.2:3000/v1` |
| iOS simulator | `http://localhost:3000/v1` | `ws://localhost:3000/v1` |
| Physical device | `http://<your-LAN-IP>:3000/v1` | `ws://<your-LAN-IP>:3000/v1` |

Start the study backend from the repo root:

```bash
cd ../matrimony-api && npm run dev   # http://localhost:3000/v1/health
```

---

## Real-time Chat — WebSocket

### Architecture

```
App.tsx (AppShell)
  └── useEffect watches isAuthenticated
        ├── true  → chatWsService.connect()   [prod only, no-op in __DEV__]
        └── false → chatWsService.disconnect()

chatWebSocketService          src/services/chatWebSocketService.ts
  Singleton managing the raw WebSocket:
  ├── wss://<WS_BASE_URL>/ws/chat?token=<jwt>
  ├── Ping every 25 s (keeps connection alive through proxies)
  ├── Exponential back-off reconnect — 1 s → 30 s, max 10 attempts
  └── Fan-out incoming frames to all useChatSocket subscribers

useChatSocket(matchId)        src/hooks/useChatSocket.ts
  React hook consumed by ChatRoomScreen:
  ├── __DEV__: seeds from DEMO_CHAT_MESSAGES, simulates bot replies
  └── prod   : subscribes to service, filters by matchId, sends via WS
```

### Backend contract

Your server must accept an `Upgrade` request at:

```
GET /v1/ws/chat?token=<bearer_jwt>
```

**Frames the client sends:**

```jsonc
// Send a message
{ "type": "message", "matchId": "match_001", "id": "msg_<tempId>", "text": "Hello!" }

// Keepalive
{ "type": "ping" }
```

**Frames the server must send:**

```jsonc
// Deliver an incoming message
{
  "type": "message",
  "id": "srv_generated_id",
  "matchId": "match_001",
  "senderId": "user_002",      // must match authStore.user.id on the other side
  "text": "Hello back!",
  "createdAt": "2026-06-01T09:45:00.000Z"
}

// Acknowledge a client message
{ "type": "ack", "id": "msg_<tempId>" }

// Respond to ping
{ "type": "pong" }
```

### Testing the WebSocket locally

#### Step 1 — Enable API mode and start the backend

```bash
yarn demo:disable
yarn start:reset
cd ../matrimony-api && npm run dev
```

Rebuild the app so `isDemoDataMode` is false and the real WebSocket client runs.

#### Step 2 — Smoke-test against a real socket server

Run a minimal echo server:

```js
// ws-test-server.js  →  node ws-test-server.js
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 3000, path: '/v1/ws/chat' });

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    const frame = JSON.parse(raw);
    if (frame.type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong' }));
    } else if (frame.type === 'message') {
      ws.send(JSON.stringify({ type: 'ack', id: frame.id }));
      setTimeout(() => ws.send(JSON.stringify({
        type: 'message', id: `echo_${Date.now()}`,
        matchId: frame.matchId, senderId: 'user_002',
        text: `Echo: ${frame.text}`,
        createdAt: new Date().toISOString(),
      })), 500);
    }
  });
});
console.log('WS listening on ws://localhost:3000/v1/ws/chat');
```

Then build a **release** variant (so `__DEV__ = false`) and point `.env` at
your local server:

```
# .env
WS_BASE_URL=ws://10.0.2.2:3000/v1   # Android emulator
# or
WS_BASE_URL=ws://localhost:3000/v1  # iOS simulator
```

```bash
# Android release on emulator
npx react-native run-android --variant release

# iOS release on simulator
npx react-native run-ios --mode Release
```

Watch Metro / Logcat for:
```
[ChatWS] Connected
[ChatWS] Closed (code=…)  ← triggers reconnect if unexpected
```

#### Step 3 — Production checklist

- [ ] `WS_BASE_URL` uses `wss://` (TLS) — never `ws://` in prod.
- [ ] Reverse proxy (nginx / ALB) passes `Upgrade: websocket` and
      `Connection: Upgrade` headers.
- [ ] JWT is verified by the server on connection.
- [ ] Server/proxy idle timeout > 60 s (client pings every 25 s).
- [ ] On token expiry the server closes with code `4001`; the client will
      reconnect and use the refreshed token automatically.

---

## State Management

| Store | What it manages | Persisted |
|---|---|---|
| `authStore` | User, isAuthenticated, isLoading | ✅ MMKV |
| `subscriptionStore` | Tier, entitlements, expiry | ✅ MMKV |
| `discoveryFilterStore` | Filter preferences | ✅ MMKV |
| `themeStore` | Color scheme, language, font size | ✅ MMKV |
| `pendingMutationStore` | Offline mutation queue | ✅ MMKV |
| `chatDraftStore` | Per-conversation message drafts | ✅ MMKV |
| `onboardingStore` | Multi-step wizard progress | ✅ MMKV |
| `notificationStore` | Unread count | ✗ memory |

---

## i18n

- **14 namespaces:** `common`, `auth`, `onboarding`, `discovery`, `profile`,
  `interests`, `matches`, `messaging`, `notifications`, `subscription`,
  `settings`, `safety`, `errors`, `accessibility`
- **3 locales:** `en` (source), `hi`, `mr`
- Typed via `i18next` module augmentation — `t()` has full IDE autocomplete.
- Language persisted in MMKV; device locale auto-detected on first launch.
- Typography switches to `NotoSansDevanagari` for hi/mr.

```bash
yarn validate:translations   # Checks key parity across all 3 locales
```

---

## Design System

| Token | Value |
|---|---|
| Primary | Saffron `#E8572A` |
| Accent | Deep Maroon `#8B1A1A` |
| Background | Warm White `#FFF8F3` |
| Dark mode | Full dark palette |

Components: `Button`, `TextInput`, `CachedImage`, `Avatar`, `Badge`,
`Skeleton`, `Toast`, `ProgressBar`, `EmptyState`, `Chip`, `Divider`,
`NetworkStatusBanner`

---

## Scripts

```bash
# Development
yarn start                   # Start Metro on port 8082
yarn start:reset             # Metro with cleared bundle cache
yarn android                 # Run on Android emulator / device
yarn ios                     # Run on iOS simulator / device

# Quality
yarn lint                    # ESLint (0 warnings allowed)
yarn lint:fix                # ESLint with auto-fix
yarn typecheck               # tsc --noEmit
yarn format                  # Prettier

# Testing
yarn test                    # Jest unit tests
yarn test:coverage           # Jest + coverage report

# E2E (Detox — requires Metro on port 8082)
yarn e2e:build:ios           # Build iOS simulator app for Detox
yarn e2e:build:android       # Build Android dev debug + androidTest APKs
yarn test:e2e:ios            # Run Detox suite on iOS simulator
yarn test:e2e:android        # Run Detox suite on Android emulator

# Validation
yarn validate:translations   # Check i18n key parity across en/hi/mr
yarn validate:env            # Check .env completeness against .env.example

# Demo / API mode (.env flags — restart Metro after toggling)
yarn demo:enable             # USE_DEMO_DATA=true,  USE_LOCAL_BACKEND=false
yarn demo:disable            # USE_DEMO_DATA=false, USE_LOCAL_BACKEND=true
yarn demo:status             # Print current mode

# Maintenance
yarn clean                   # react-native clean (clears Metro + Gradle caches)
```

---

## E2E Testing (Detox)

Detox drives the app in **demo mode** (`USE_DEMO_DATA=true`) so no backend or Firebase
credentials are required. Tests live in [`e2e/`](e2e/) and use stable `testID`s from
[`src/constants/testIds.ts`](src/constants/testIds.ts) instead of translated labels.

### Prerequisites

| Platform | Requirement |
|---|---|
| Both | Node 20+, `.env` copied from `.env.dev` (demo mode enabled) |
| iOS | Xcode 16+, iPhone 16 Pro simulator (matches `.detoxrc.js`) |
| Android | Android Studio, JDK 17, AVD **`Pixel_8_API_34`** |

### One-time build

```bash
cp .env.dev .env               # demo fixtures — any 6-digit OTP works
yarn e2e:build:ios             # or yarn e2e:build:android
```

Android builds the **dev** product flavor (`app-dev-debug.apk` + androidTest APK).

### Run loop

Use two terminals:

```bash
# Terminal 1 — Metro on port 8082 (required for debug builds)
yarn start

# Terminal 2 — run one or both suites
yarn test:e2e:ios
yarn test:e2e:android

# Run a single spec
yarn test:e2e:ios e2e/smoke.auth.e2e.ts
yarn test:e2e:ios e2e/coreFlow.e2e.ts
```

### Test suites

| File | Coverage |
|---|---|
| `e2e/smoke.auth.e2e.ts` | Language → login → OTP → onboarding step 1 |
| `e2e/coreFlow.e2e.ts` | Full demo journey through discover, interests, matches, chat |

Shared helpers: `e2e/helpers/auth.ts`, `e2e/helpers/onboarding.ts`, `e2e/helpers/launch.ts`.

### Troubleshooting

| Symptom | Fix |
|---|---|
| App shows red screen / cannot connect | Start Metro first (`yarn start` on port **8082**) |
| Android APK not found | Re-run `yarn e2e:build:android` — paths target `dev/debug` flavor |
| Stale auth / onboarding state | Tests call `device.launchApp({ delete: true })` — rebuild if still stuck |
| iOS simulator name mismatch | Update `devices.simulator.device.type` in [`.detoxrc.js`](.detoxrc.js) |
| Android emulator not found | Create AVD **`Pixel_8_API_34`** or update `avdName` in `.detoxrc.js` |

Configuration: [`.detoxrc.js`](.detoxrc.js). Native Android harness:
[`android/app/src/androidTest/java/com/matrimonyapp/DetoxTest.java`](android/app/src/androidTest/java/com/matrimonyapp/DetoxTest.java).

---

## Build Pipeline

The pipeline lives at `.github/workflows/build.yml` and supports three
environments × two platforms. The CI gate (`ci.yml`) runs lint + typecheck
+ tests on every PR — the build workflow is separate and only triggered when
you actually want a distributable binary.

### Trigger options

#### Option A — Manual trigger (recommended for on-demand builds)

Go to **GitHub → Actions → Build & Distribute → Run workflow** and choose:

| Input | Options |
|---|---|
| **Target environment** | `dev` · `sqa` · `prod` |
| **Platform(s) to build** | `android` · `ios` · `all` |
| **Distribute to testers** | `true` · `false` |

#### Option B — Automatic on push

| Branch | Environment built | Distributed |
|---|---|---|
| `develop` | dev | yes — Firebase App Distribution |
| `release/**` | sqa | yes — Firebase App Distribution |
| `main` | prod | yes — Play Store internal / TestFlight (requires approval) |

> **Production gate:** Create a GitHub Environment named `prod` with required
> reviewers (Settings → Environments). The prod job will pause until an
> approver clicks "Approve and deploy".

### What each build produces

| Environment | Android | iOS | Delivery target |
|---|---|---|---|
| `dev` | `app-dev-release.apk` | AdHoc IPA | Firebase App Distribution |
| `sqa` | `app-sqa-release.apk` | AdHoc IPA | Firebase App Distribution |
| `prod` | `app-prod-release.aab` | AppStore IPA | Play Store internal · TestFlight |

All artifacts are also uploaded to GitHub Actions with 30-day retention, named
`android-<version>-<build>-<env>` and `ios-<version>-<build>-<env>`.

### Pipeline job sequence

```
setup           ← resolves env, platform, version_name, version_code
  └── validate  ← lint + typecheck + tests (gates both build jobs)
        ├── build-android   (runs on ubuntu-latest)
        └── build-ios       (runs on macos-14 with Fastlane)
              └── summary   ← writes build table to GitHub step summary
```

### First-time setup checklist

#### 1 — Prepare GitHub Environments

```
Settings → Environments → New environment
  Create: dev, sqa, prod
  Add required reviewers to "prod" only
```

#### 2 — Add all required Secrets

Go to **Settings → Secrets and Variables → Actions → New repository secret**
and add each secret listed in the [GitHub Secrets Reference](#github-secrets-reference).

#### 3 — Android keystore

```bash
# Generate a release keystore (do once, keep it safe)
keytool -genkey -v \
  -keystore release.keystore \
  -alias matrimonyapp \
  -keyalg RSA -keysize 2048 \
  -validity 10000

# Encode it for the secret
base64 -i release.keystore | pbcopy   # macOS — paste into ANDROID_KEYSTORE_BASE64
```

#### 4 — iOS certificates via Fastlane match

```bash
# One-time: initialise the private certs repo (run locally with your Apple ID)
bundle exec fastlane match init

# Create AdHoc profiles for dev + sqa
bundle exec fastlane match adhoc  --app_identifier com.matrimonyapp.dev
bundle exec fastlane match adhoc  --app_identifier com.matrimonyapp.sqa

# Create AppStore profile for prod
bundle exec fastlane match appstore --app_identifier com.matrimonyapp
```

#### 5 — Populate per-environment .env secrets

Each secret must contain the **full text** of the corresponding env file with
real keys filled in. Example for `ENV_FILE_DEV`:

```
API_BASE_URL=https://dev-api.matrimonyapp.com/v1
WS_BASE_URL=wss://dev-api.matrimonyapp.com/v1
FIREBASE_API_KEY=AIzaSy...
FIREBASE_PROJECT_ID=matrimonyapp-dev
...
```

Store each as a GitHub Secret: `ENV_FILE_DEV`, `ENV_FILE_SQA`, `ENV_FILE_PROD`.

#### 6 — Running your first build

```
GitHub → Actions → Build & Distribute → Run workflow
  environment : dev
  platform    : android
  distribute  : false
```

Watch the run — if it succeeds, the APK appears under **Artifacts**. Then
enable `distribute: true` to push to Firebase testers.

### Local Fastlane builds

You can also invoke Fastlane directly from your machine (useful for debugging
a lane without waiting for CI):

```bash
# Install gems
bundle install

# Android
bundle exec fastlane android dev    # dev APK
bundle exec fastlane android sqa    # sqa APK
bundle exec fastlane android prod   # prod AAB

# iOS
bundle exec fastlane ios dev        # dev IPA → Firebase
bundle exec fastlane ios sqa        # sqa IPA → Firebase
bundle exec fastlane ios prod       # prod IPA → TestFlight
```

Required env vars for local Fastlane runs:

```bash
export KEYSTORE_PATH=android/app/release.keystore
export KEY_STORE_PASSWORD=<your-password>
export KEY_ALIAS=<your-alias>
export KEY_PASSWORD=<your-key-password>
export MATCH_PASSWORD=<your-match-passphrase>
export DISTRIBUTE=false           # set true to actually push
export BUILD_ENV=dev              # dev | sqa | prod
export VERSION_NAME=1.0.0
export VERSION_CODE=1
```

---

## GitHub Secrets Reference

Add each of these under **Settings → Secrets and Variables → Actions**.

### Environment files

| Secret | Description |
|---|---|
| `ENV_FILE_DEV` | Full text of `.env.dev` with all real values |
| `ENV_FILE_SQA` | Full text of `.env.sqa` with all real values |
| `ENV_FILE_PROD` | Full text of `.env.prod` with all real values |

### Android signing

| Secret | Description |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -i release.keystore` output |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (e.g. `matrimonyapp`) |
| `ANDROID_KEY_PASSWORD` | Key password |

### iOS signing (Fastlane match)

| Secret | Description |
|---|---|
| `MATCH_GIT_URL` | Private certs repo URL (e.g. `https://github.com/org/certs`) |
| `MATCH_GIT_BASIC_AUTH` | `base64("username:personal-access-token")` |
| `MATCH_PASSWORD` | Match encryption passphrase |
| `ASC_API_KEY_ID` | App Store Connect API key ID |
| `ASC_API_KEY_ISSUER_ID` | App Store Connect issuer ID |
| `ASC_API_KEY_CONTENT` | `base64 -i AuthKey_XXX.p8` output |

### Distribution

| Secret | Description |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Plain-text Firebase service account JSON |
| `FIREBASE_ANDROID_APP_ID_DEV` | Firebase Android app ID for dev project |
| `FIREBASE_ANDROID_APP_ID_SQA` | Firebase Android app ID for sqa project |
| `FIREBASE_IOS_APP_ID_DEV` | Firebase iOS app ID for dev project |
| `FIREBASE_IOS_APP_ID_SQA` | Firebase iOS app ID for sqa project |
| `PLAY_STORE_SERVICE_ACCOUNT_JSON` | Play Store service account JSON (plain text) |

### Optional

| Secret | Description |
|---|---|
| `CODECOV_TOKEN` | Codecov upload token (CI test coverage) |
| `SENTRY_AUTH_TOKEN` | Sentry release + dSYM upload token |

---

## Security

- Tokens stored in **encrypted MMKV** (unique key per environment, in `.env`)
- Silent JWT refresh with in-flight request queuing (zero dropped API calls)
- Inactivity auto-logout (configurable timeout)
- WebSocket auth via short-lived JWT in query-string; server closes `4001` on
  expiry and the client reconnects with a refreshed token automatically
- No hardcoded secrets — all values via `.env` / GitHub Secrets
- Proguard / R8 enabled for all Android release builds
- `transform-remove-console` Babel plugin strips all `console.*` in production
- Sentry error reporting with source maps in staging and production
