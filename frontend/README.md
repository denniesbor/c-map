# C-MAP frontend

React and Vite interface for mapping components within US electrical
substations. Backend requests use `VITE_API_URL` through the shared Axios
client.

Authentication uses the backend JWT login and current-user routes. The compact
sign-in panel updates login and logout state without reloading the page.

## Run locally

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Set a browser restricted Google Maps key in `.env.local`. Local development
uses `http://localhost:8000` for the API. The Pages workflow uses
`https://denniesbor.com`. Vite serves local development on
`http://localhost:5175`.

Build with `npm run build`.
