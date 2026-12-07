# tempo-api

Backend aplikacji Tempo: rezerwacje na zajęcia grupowe i karnety. TypeScript 5.6, Node 22, Fastify 5, Drizzle ORM i PostgreSQL, Vitest, pnpm.

- src/bookings: rezerwacje na zajęcia, routes.ts (HTTP), cancel.ts, service.ts (dostęp do danych)
- src/db: schemat Drizzle i klient

## Sprawdzanie zmian
pnpm lint && pnpm typecheck && pnpm test

## Konwencje
- Gałąź nazywamy według klucza ticketu: feature/TEMPO-123-short-name.
- Każdy warunek ticketu ma test w *.test.ts obok kodu.
- Do bazy odwołujemy się tylko przez service.ts, nie z routes.ts.
- Pola odpowiedzi API mają format camelCase.
