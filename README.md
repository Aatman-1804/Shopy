# Shopy

Shopy is a React storefront with Supabase authentication and PostgreSQL persistence for carts, wishlists, and orders.

## Setup

Create `.env.local` in this directory:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
PORT=3000
```

Start the backend and frontend in separate terminals:

```sh
npm run server
npm run dev
```

Open the Vite URL shown in the terminal. Vite proxies `/api` requests to Express on port `3000`.

## Available Commands

```sh
npm run dev
npm run server
```
