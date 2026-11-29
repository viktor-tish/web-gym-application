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

App will be available at [http://localhost:5173](http://localhost:3000).

## Documentation

- [Project Plan](docs/project-plan.md)
- [Component Architecture](docs/component-architecture.md)
