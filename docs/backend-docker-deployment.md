# Deploy the Spring Boot backend with Docker

The Docker image runs the Spring Boot API on port `8080`. It builds the JAR inside the image, so a deployment provider only needs the repository and the `Dockerfile` at the repository root.

The application uses Neon PostgreSQL; do not place database credentials in the image or source code. Configure them as environment variables in the deployment provider instead.

## Required environment variables

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://<neon-host>/<database>?sslmode=require
SPRING_DATASOURCE_USERNAME=<neon-user>
SPRING_DATASOURCE_PASSWORD=<neon-password>
JWT_SECRET=<long-random-secret>
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
APP_FRONTEND_BASE_URL=https://movie-reservation.tuyisengetito3.workers.dev
APP_PAYMENT_CURRENCY=usd
```

`APP_FRONTEND_BASE_URL` must be the deployed frontend URL because the backend uses it for Stripe Checkout success and cancel return URLs.

## Build and run locally

```bash
docker build -t movie-reservation-api .

docker run --rm --publish 8080:8080 --env-file .env movie-reservation-api
```

This starts the API at `http://localhost:8080`. The `.env` file is excluded from the Docker build context and is not copied into the image.

## Host configuration

For Render, Koyeb, Cloud Run, or an Oracle VM:

- Choose **Dockerfile** as the build method.
- Set the Dockerfile path to `Dockerfile`.
- Expose or route traffic to port `8080`. When a host supplies a `PORT` variable, Spring Boot automatically listens on that port instead.
- Add the required variables in the provider's secret/environment-variable settings.
- Do not run `flyway:migrate` separately: Flyway runs at Spring Boot startup using the configured database connection.

After the backend receives a public HTTPS URL, update the frontend deployment build variable:

```text
NEXT_PUBLIC_API_URL=https://<your-backend-domain>
```

Redeploy the frontend after changing that variable because `NEXT_PUBLIC_API_URL` is embedded into the Next.js build.
