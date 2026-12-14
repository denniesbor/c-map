# C-MAP

C-MAP is the C-SWIM Mapping and Annotation Platform. It is a web application
for mapping and annotating electricity transmission infrastructure from
satellite and aerial imagery.

The application supports component-level characterization of substations.
Users can record transformers, circuit breakers, transmission connections,
controls, reactors, isolation assets, and alternative-energy infrastructure.
The resulting data can support geomagnetically induced current screening and
first-order GIC estimation during geomagnetic storms.

C-MAP is part of the
[Coupled Space Weather Impact Model](https://github.com/denniesbor/C-SWIM)
ecosystem.

For the mapping method, see Bor, Oughton, Peters, et al. (2026) in *Space Weather*. For the national grid application, see Oughton, Bor, et al. (2026) in *AGU Advances*. [Mapping paper](https://doi.org/10.1029/2026SW005166) · [Grid impact paper](https://doi.org/10.1029/2026AV002367)

## Repository layout

- `frontend/` contains the React and Vite interface.
- `backend/` contains the FastAPI application and tests.
- `compose.yaml` runs PostgreSQL and the backend.

## Requirements

- Docker with Docker Compose
- Node.js and npm
- A Google Maps browser key with Maps JavaScript API enabled
- A C-MAP account

Use the credentials provided by the application administrator.

## Local setup

### 1. Configure the backend

From the repository root:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` before starting the stack. Replace the example database
password and secret key. Keep `DATABASE_URL`, `POSTGRES_USER`,
`POSTGRES_PASSWORD`, and `POSTGRES_DB` consistent.

A local secret key can be generated with:

```bash
openssl rand -hex 32
```

The example CORS configuration allows the local frontend origin
`http://localhost:5175`.

### 2. Configure the frontend

```bash
cp frontend/.env.example frontend/.env.local
```

Set `VITE_GOOGLE_MAPS_API_KEY` to a Google Maps browser key. Keep
`VITE_API_URL=http://localhost:8000` for local development.

For a restricted Google Maps key, allow this website referrer:

```text
http://localhost:5175/*
```

The key should allow Maps JavaScript API. The application also requests the
Places library. Restart Vite after changing an environment file.

### 3. Start PostgreSQL and FastAPI

```bash
docker compose up -d --build
docker compose ps
curl http://localhost:8000/health
```

Compose waits for PostgreSQL, prepares the database, and starts FastAPI on
`http://localhost:8000`.

### 4. Start the frontend

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5175`. Vite is pinned to port 5175 and exits when that
port is already occupied.

## Annotator workflow

1. Select **Sign in** and enter an existing username and password.
2. Select a region and substation from the controls above the map.
3. Use the substation filters when reviewing original, new, or updated data.
4. Keep **Show Transmission Lines** enabled when connected-line context is
   needed.
5. Keep **Add/Edit Substation Labels** enabled to place or edit components.
6. Select a component type, add it to the map, and adjust its position and
   attributes.
7. Select **Done Adding Markers** when placement is complete.
8. Select **Save Markers** and choose whether to download GeoJSON, send the
   replacement to the database, or do both.

Saving to the database replaces the complete marker set for the selected
substation. Saving an empty set requires **Allow Save When Empty**. Use that
option only when every saved marker for the selected substation should be
removed.

The footer provides authenticated CSV and GeoJSON exports of the configured
mapping dataset. It also provides the public source substation and
transmission-line downloads.

## Verification

Run the backend tests:

```bash
cd backend
uv sync --frozen
uv run pytest -q
```

Build the frontend:

```bash
cd frontend
npm ci
npm run build
```

## Common operations

View backend logs:

```bash
docker compose logs -f backend
```

Stop the application while preserving PostgreSQL data:

```bash
docker compose down
```

## Troubleshooting

### Login fails with a CORS error

The browser origin must exactly match an entry in `CORS_ORIGINS`. Local Vite
uses `http://localhost:5175`. Recreate the backend container after changing
`backend/.env`.

### Google Maps does not load

Confirm that `VITE_GOOGLE_MAPS_API_KEY` is present in `frontend/.env.local`,
Maps JavaScript API is enabled, billing is active, and the browser referrer is
allowed when key restrictions are enabled. Restart Vite, then hard-refresh the
page. The map displays a specific loading error when the Google callback fails.

### The backend is running but not ready

Check `http://localhost:8000/health` and inspect the service logs:

```bash
docker compose logs backend db
```

Readiness requires database access and the application schema.

## Deployment notes

The GitHub Pages workflow builds the frontend with the backend URL supplied by
`VITE_API_URL`. It reads the Google Maps key from the repository secret named
`GOOGLE_MAPS_API_KEY`.

Production deployment must provide a strong backend secret, private database
credentials, the exact production frontend CORS origin, and the export files
under `backend/data/`. Never commit `.env` files, database dumps, or production
exports.

## Citation

If you use C-MAP, cite the component-level mapping paper and the relevant
C-SWIM application papers.

### Component-level mapping methodology

```bibtex
@article{bor2026components,
  author = {Bor, D. K. and Oughton, E. J. and Peters, E. A. and Rivera, N. and Gaunt, C. T. and Weigel, R. S. and Wiltberger, M.},
  title = {Systematic Component-Level Characterization of Electricity Transmission Infrastructure for Space Weather Risk Assessment},
  journal = {Space Weather},
  year = {2026},
  volume = {24},
  number = {9},
  pages = {e2026SW005166},
  doi = {10.1029/2026SW005166},
  url = {https://doi.org/10.1029/2026SW005166}
}
```

### C-SWIM framework

```bibtex
@article{oughton2026risks,
  author = {Oughton, E. J. and Bor, D. K. and Weigel, R. S. and Gaunt, C. T. and Dogan, R. and Huang, L. and Love, J. J. and Wiltberger, M.},
  title = {Major Space Weather Risks Identified via Coupled Physics-Engineering-Economic Modeling},
  journal = {AGU Advances},
  year = {2026},
  volume = {7},
  number = {6},
  pages = {e2026AV002367},
  doi = {10.1029/2026AV002367},
  url = {https://doi.org/10.1029/2026AV002367}
}
```

### Gannon storm observations

```bibtex
@article{wilkerson_gic_related_2026,
  title = {{GIC}-{Related} {Observations} {During} the {May} 2024 {Geomagnetic} {Storm} in the {United} {States}},
  volume = {24},
  number = {5},
  pages = {e2025SW004758},
  year = {2026},
  doi = {10.1029/2025SW004758},
  url = {https://doi.org/10.1029/2025SW004758},
  journal = {Space Weather},
  author = {Wilkerson, L. A. and Weigel, R. S. and Thomas, D. and Bor, D. and Oughton, E. J. and Gaunt, C. T. and Balch, C. C. and Wiltberger, M. J. and Pulkkinen, A.}
}
```
