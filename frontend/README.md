# FRAME frontend

Customer-facing Next.js UI for the Movie Reservation Spring Boot API.

## Run locally

Start the backend from the repository root:

```bash
./mvnw spring-boot:run
```

In a second terminal, start this application:

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`.

The default API target is `http://localhost:8080`. To change it, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL`.

## Quality checks

```bash
pnpm exec tsc --noEmit
pnpm run build
pnpm audit --prod
```

The UI uses locally owned shadcn-style primitives in `components/ui`. External-package review requirements are recorded in `../docs/frontend-mvp-plan.md`.
