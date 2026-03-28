# SixHealth

React + Vite frontend for a headless WordPress CMS. The app consumes the WordPress REST API, renders posts safely, and is ready for deployment on Vercel.

## Tech Stack

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- React Helmet Async
- DOMPurify

## Environment Setup

Create a `.env` file from `.env.example`:

```env
VITE_API_URL=/api/wp/wp-json/wp/v2
```

## Local Development

```bash
npm install
npm run dev
```

The app will run at `http://localhost:5173`.

## Production Build

```bash
npm run build
```

## Vercel Deployment

1. Import the repository into Vercel.
2. Set the environment variable `VITE_API_URL`.
3. Deploy as a standard Vite static app.
4. Keep the included `api/wp/[...path].js` proxy so Vercel can fetch the `http://` WordPress CMS from the server side and expose it as `/api/wp/*`.
5. Keep `vercel.json` so client-side routes like `/post/:slug` resolve correctly.

## Project Structure

```text
src/
  components/
    blog/
    common/
    layout/
  hooks/
  lib/
  pages/
  services/
  utils/
```

## What Improved

- WordPress fetching is centralized in `src/services/api.ts`.
- Production API traffic now goes through a Vercel API proxy at `/api/wp/*` to avoid mixed-content and CORS issues with the `http://` WordPress origin.
- Post list and post detail loading logic now live in reusable hooks.
- Shared loader, error state, SEO, and error boundary components reduce duplication.
- Blog pages now support the production route `/post/:slug`.
- HTML from WordPress is sanitized before rendering to reduce XSS risk.
- Page-level code splitting is enabled with `React.lazy`.
