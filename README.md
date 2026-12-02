# Web Gym Application

A simple React gym training tracker.

## Development

```bash
npm install
npm run dev
```

## Docker

Before launching the app for the first time, install the dependencies into the Docker volume:

```bash
docker compose run --rm web npm install
```

To run the application in docker container run:

```bash
docker compose up --build
```

App will be available at [http://localhost:5173](http://localhost:5173).

## Tests and production build

```bash
npm run test:run   # run all tests once
npm run lint
npm run build
npm run preview    # http://localhost:4173
```

In Docker: `docker compose run --rm web npm run test:run`. Preview runs on another port, so its mock data in `localStorage` is separate from the dev server.

## Data source

Copy `.env.example` to `.env` and restart the app after changing it.

| Variable | Values | Default |
|---|---|---|
| `VITE_DATA_SOURCE` | `mock` or `api` | `mock` |
| `VITE_API_BASE_URL` | API gateway URL | `http://localhost:8000/api/v1` |
| `VITE_MOCK_DELAY` | mock delay, ms | `600` |

### Mock mode

No backend needed. Sign in as trainee `john.smith` or trainer `alex.powers`, password `password123`. Data is kept in `localStorage`. To test error states, use the browser console:

```js
gymMock.failNext('getAll')  // next call of an operation fails
gymMock.slowNext(3000)      // slow down the next call, ms
gymMock.reset()             // restore initial data
```

### API mode

Start the backend with `CORS_ALLOWED_ORIGINS=http://localhost:5173` (add `http://localhost:4173` for preview) and set:

```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Trainees and trainers can sign in (trainer accounts come from the backend seed data). Trainings can be deleted only by a trainer on the backend, so trainees do not see «Delete» buttons. Trainers can view trainings and profile, delete trainings and change their password; creating trainings and editing profile are trainee-only.

## Documentation

- [Project Plan](docs/project-plan.md)
- [Component Architecture](docs/component-architecture.md)
