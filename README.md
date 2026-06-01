# Warmly — React Hook Form Demo App

A small full-flow web app built to demonstrate **React Hook Form** in a real-world context. It covers user registration with validation, login with credential checking, a members dashboard, and a terms page. Everything runs in the browser — no backend, no database. User data is persisted to `localStorage`.
https://youtu.be/wmdYoKVIGNg
---

## What's inside

### Pages

| Page | Route (view state) | Description |
|---|---|---|
| Login | `login` | Sign in with an email and password you registered with |
| Register | `register` | Create a new account |
| Dashboard | `dashboard` | See all registered users in a table with stats |
| Terms | `terms` | The full terms and conditions |

### Features

- **React Hook Form** for all form state, validation, and submission — no manual `useState` for inputs
- **Draft caching** — the registration form saves progress to `localStorage` as you type (passwords excluded)
- **Auto-focus** — the first field on each form gains focus on mount
- **Duplicate email detection** — registering with an existing email shows an inline error
- **Session persistence** — refreshing the page while logged in keeps you on the dashboard
- **Simulated async submission** — a 2-second delay on registration mimics a real API call, with a loading state on the button
- **Responsive layout** — the decorative side panel hides on smaller screens

### Tech stack

- [React 18](https://react.dev)
- [React Hook Form](https://react-hook-form.com)
- [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev)

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- npm (comes with Node)

### Install and run

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd Blog-React-Hooker

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Other commands

```bash
# Type-check without building
npx tsc --noEmit

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## How to use it

1. Go to the **Register** page and create an account — fill in your name, email, a strong password, confirm it, pick a role, and accept the terms.
2. After registering you'll be redirected to **Login**. Sign in with the email and password you just used.
3. The **Dashboard** shows a table of every registered user along with a breakdown by role. Your own row is highlighted.
4. Hit **Sign out** to return to the login screen.

> All data lives in your browser's `localStorage`. Clearing site data will wipe all registered users and sessions.

---

## Project structure

```
src/
├── App.tsx              # View router — switches between pages
├── main.tsx             # React entry point
├── store.ts             # localStorage helpers for users and sessions
├── LoginForm.tsx        # Login page
├── RegistrationForm.tsx # Registration page
├── Dashboard.tsx        # Members dashboard
├── TermsPage.tsx        # Terms and conditions
└── style.css            # All styles
```
