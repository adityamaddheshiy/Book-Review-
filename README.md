# Book Finder

A polished, responsive book discovery and personal reading-library application built with React and Vite. Book Finder uses the Google Books API to search and display books, then lets users organize favorites, track reading progress, take notes, set goals, and review their library.

The application also supports Firebase Authentication and Firestore synchronization. Without Firebase configuration, the public discovery and local-library features can still use browser Local Storage.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Firebase Setup](#firebase-setup)
- [Google Books API](#google-books-api)
- [Available Scripts](#available-scripts)
- [Application Routes](#application-routes)
- [Data Storage](#data-storage)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

### Discovery and Search

- Search books by title, author, ISBN, publisher, category, subject, or language.
- Browse popular categories and curated discovery sections.
- View cover artwork, authors, publishers, descriptions, ratings, categories, page counts, publication dates, and preview links.
- Use browser voice search where the Web Speech API is supported.
- Benefit from a six-hour Local Storage response cache.
- Automatically fall back to the Open Library search and cover APIs when Google Books is unavailable or rate-limited.

### Personal Reading Library

- Add and remove favorites.
- Organize books into **Want to Read**, **Currently Reading**, and **Completed**.
- Track reading progress and pages read.
- Record start and completion dates.
- Add notes and reviews.
- Keep a history of the 20 most recently viewed books.
- Import or export the reading list as JSON.
- Reset local app data from Settings.

### Insights and Preferences

- View completed, in-progress, wishlist, and page-reading statistics.
- Set a custom reading goal and monitor completion percentage.
- See favorite genres and authors.
- Switch among light, dark, and system themes.
- Enable high-contrast and reduced-motion preferences.
- Enable or disable voice search.
- Review recently searched terms.

### Accounts and Synchronization

- Sign up with email and password.
- Receive a Firebase email-verification link.
- Link a phone number through Firebase Phone Authentication and SMS verification.
- Require both verified email and a linked phone number before Firestore access.
- Synchronize favorites, reading records, settings, notes, reviews, history, and reading goals.
- Migrate existing browser-only data to the first verified account used in that browser.

## Technology Stack

| Area | Technology |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 3 |
| Routing | React Router 7 |
| HTTP requests | Axios |
| Animation | Framer Motion |
| Icons | React Icons |
| Authentication | Firebase Authentication |
| Database | Firebase Cloud Firestore |
| Book metadata | Google Books API |
| Fallback metadata | Open Library API |
| Deployment | GitHub Pages or Vercel |

## Project Structure

The repository root is the Vite application.

```text
|-- .github/workflows/deploy.yml
|-- public/                 # Static public assets and service worker
|-- src/
|   |-- components/         # Reusable UI components
|   |-- constants/          # Routes, storage keys, and filter options
|   |-- context/            # App, authentication, and toast state
|   |-- hooks/              # Reusable React hooks
|   |-- pages/              # Route-level pages
|   |-- services/           # Google Books and Open Library requests
|   |-- styles/             # Global Tailwind and CSS styles
|   |-- utils/              # Storage and helper utilities
|   |-- App.jsx             # Main route and account guard
|   |-- firebase.js         # Firebase initialization
|   `-- main.jsx            # React entry point
|-- .env.example
|-- firestore.rules
|-- package.json
|-- tailwind.config.js
|-- vite.config.js
`-- vercel.json
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- A Firebase project for account and cloud-sync features
- A Google account for optional Google Books API configuration
- A browser with JavaScript enabled

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite prints the local URL in the terminal, commonly `http://localhost:5173`.

The app can be explored before Firebase is configured. Add the Firebase values described below when account verification and cloud synchronization are required.

## Environment Configuration

Create `.env.local` in the repository root using `.env.example` as a template:

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Optional fallback key. It can also be added in Settings.
VITE_GOOGLE_BOOKS_API_KEY=
```

All Vite environment variables must use the `VITE_` prefix. Restart the development server after changing environment variables.

Firebase configuration is client-side public configuration. Do not place server secrets or service-account private keys in this file. Firebase security must be enforced with Authentication settings and Firestore rules.

## Firebase Setup

Firebase setup is required for account verification and cloud-synchronized records.

### 1. Create a Firebase project

1. Open the Firebase Console.
2. Create a project or select an existing project.
3. Register a Web app.
4. Copy the Web app configuration values into `.env.local`.

### 2. Enable Authentication providers

In **Firebase Authentication > Sign-in method**, enable:

- Email/Password
- Phone

Under **Authentication > Settings > Authorized domains**, add every domain used by the app, including:

- `localhost`
- `127.0.0.1`
- Any staging or production domain

Phone verification uses an invisible reCAPTCHA container and may require a supported Firebase plan or provider billing configuration.

### 3. Configure Firestore

1. Create a Firestore database.
2. In the Firebase Console, open **Firestore Database > Rules**.
3. Publish the rules from `firestore.rules`.

The included rules allow a user to read and write only their own `users/{uid}/appData` documents. Access additionally requires:

- A signed-in user
- The matching Firebase user ID
- A verified email address
- A linked phone number

### 4. Verification behavior

A signup:

1. Creates a Firebase user.
2. Sends an email-verification link.
3. Starts phone-number verification through reCAPTCHA and SMS.
4. Redirects the user to the verification flow until both checks are complete.

Firebase Auth does not send email OTP codes. The email link must be opened and the app should then be refreshed or reopened so the user record is reloaded.

The app does not send separate login-alert emails or SMS messages; that would require a trusted server-side notification provider.

## Google Books API

The app works with unauthenticated Google Books requests, but a personal API key can reduce shared-rate-limit failures.

1. Open the Google Cloud Console.
2. Create or select a project.
3. Enable the Google Books API.
4. Create an API key.
5. Optionally restrict it to the Google Books API and allowed browser domains.

You can provide the key in either of these ways:

- Set `VITE_GOOGLE_BOOKS_API_KEY` in `.env.local`.
- Enter the key in **Settings > Google Books API**.

The Settings value is stored in browser Local Storage and takes precedence over the environment value.

If a Google Books request fails or returns HTTP 429, the app attempts to serve a cached response. If no cache exists, it falls back to Open Library search data.

## Available Scripts

Run these commands from the repository root:

```bash
npm run dev
npm run build
npm run preview
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally for verification |

## Application Routes

| Route | Page |
| --- | --- |
| `/` | Home and discovery |
| `/search?q=...&field=...` | Search results |
| `/books/:bookId` | Book details |
| `/favorites` | Favorite books |
| `/reading-list` | Reading status and progress |
| `/statistics` | Reading analytics and goal |
| `/settings` | Preferences, API key, import/export, and reset |
| `/about` | Project and technology information |
| `/signup` | Signup and account verification |
| `/login` | Email and password login |
| Any unknown route | 404 page |

Users who are signed in but have not verified both email and phone are redirected to the verification page.

## Data Storage

### Browser-only mode

The app stores its state under `bookfinder:*` keys in Local Storage. Stored data includes favorites, reading-list records, settings, recently viewed books, search history, notes, reviews, reading goals, and API response cache entries.

Clearing browser storage or using a private browser profile may remove this data.

### Firebase mode

For a fully verified account, app data is mirrored to Local Storage and written to Firestore documents under:

```text
users/{firebaseUid}/appData/{storageKey}
```

Existing anonymous browser data is used as an initial migration source for the first Firebase account used in that browser. Firestore changes are received through real-time snapshots and update the active UI.

The app's JSON export covers the reading list only. Notes and other app sections are not included in that file.

## Deployment

### GitHub Pages

The workflow at `.github/workflows/deploy.yml` builds the Vite app and deploys it to GitHub Pages on pushes to the `main` branch.

1. In GitHub, open **Settings > Pages** and set the source to **GitHub Actions**.
2. Push changes to `main`, or start **Deploy to GitHub Pages** from the **Actions** tab.
3. Find the published URL under **Settings > Pages**.
4. To enable Firebase authentication and cloud sync, add the `VITE_FIREBASE_*` configuration values as repository Actions variables in **Settings > Secrets and variables > Actions > Variables**. Add `VITE_GOOGLE_BOOKS_API_KEY` there if needed.
5. Add the published `*.github.io` domain to Firebase Authentication's authorized domains.

The workflow creates a `404.html` fallback for React Router routes. The Vite configuration automatically uses the repository subpath for project sites and the root path for `*.github.io` user or organization sites.

### Vercel

The included `vercel.json` rewrites all routes to `index.html`, allowing React Router to handle client-side routes.

1. Import the repository as a Vercel project.
2. Set the Firebase and optional Google Books environment variables in Vercel.
3. Deploy the project.

The Firebase authorized-domain list must include the generated Vercel domain.

### Any static host

Build the application:

```bash
npm run build
```

Deploy the contents of `dist/`.

The host must rewrite unknown routes to `/index.html` for React Router paths such as `/favorites`, `/reading-list`, and `/books/:bookId`.

## Troubleshooting

### Firebase is not configured

Make sure `.env.local` exists in the repository root, contains all required Firebase values, and uses the `VITE_` prefix. Restart `npm run dev` after editing it.

### Phone verification does not start

Check that:

- The Phone provider is enabled.
- The app domain is in Firebase Authorized Domains.
- The phone number starts with a valid country code, for example `+919876543210`.
- The domain and reCAPTCHA setup are compatible with Firebase Authentication.

### Email verification is not recognized

Open the verification link in a browser using the same Firebase project and app domain, then use **Check verification** or refresh the app.

### Search requests are rate-limited

Add a Google Books API key in Settings or `.env.local`, then retry the search. Cached results may continue to be available for up to six hours.

### Direct route refresh returns 404

Configure the hosting provider to rewrite unknown routes to `index.html`. The included Vercel configuration already contains this rewrite.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused feature branch.
3. Keep changes responsive and accessible.
4. Test development and production builds.
5. Open a pull request describing the behavior and verification steps.

For Firebase-related changes, do not commit credentials or private keys.

## License

No license has been added to this repository. If you plan to publish or distribute this project, add a license file and review third-party API terms and asset usage.

