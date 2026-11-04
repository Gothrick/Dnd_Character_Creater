# Sheet Happens — Frontend

React 19 single-page app (Vite, Tailwind CSS) for the Sheet Happens D&D character builder. It talks to the Laravel API in `../SheetHappens-Backend`.

```bash
npm install
echo "VITE_API_URL=http://127.0.0.1:8000/api" > .env

npm run dev       # development server on http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve dist/ on http://localhost:4173
npm test          # Vitest + React Testing Library (network calls are mocked)
npm run lint      # oxlint
```

`VITE_API_URL` is baked in at build time: rebuild after changing it.

See the [project README](../README.md) for the full setup, features, and architecture.
