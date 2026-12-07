# tempo-api: repozytorium szkoleniowe przypadku C26

Tempo to fikcyjna sieć klubów fitness. Aplikacja pozwala klientom zapisywać się na zajęcia grupowe i zarządzać karnetem. Repozytorium odtwarza przypadek C26 (M3T3, theory-1 i theory-2): kod, ticket, PR #431 i workflow przeglądu AI z obu części teorii.

## Gałęzie

| Gałąź | Co zawiera |
| --- | --- |
| `main` | Stan przed TEMPO-731. Workflow z theory-2: `ai-review.yml` (dwa joby: przegląd tylko z odczytem i publikacja) i `ai-review-skip.yml` (ręczne pominięcie dla PR-ów z forków) |
| `theory-1` | To samo, ale `ai-review.yml` to workflow z theory-1: jeden job, dwa przejścia, komentarze przy wierszach przez narzędzie akcji, Claude GitHub App |
| `feature/TEMPO-731-cancel-refund` | PR #431 z przypadku, od `main` |
| `feature/TEMPO-731-cancel-refund-t1` | Ten sam diff, od `theory-1` |

## Tickety

W prawdziwym projekcie ticket znajduje się w trackerze, a krok „Zbierz dane wejściowe” pobiera go stamtąd. Żeby uprościć konfigurację, tickety są tu zapisane w `.jira/`: jeden plik na ticket, na przykład `.jira/TEMPO-731.md`.

Krok pobiera klucz z nazwy gałęzi i czyta plik z gałęzi bazowej PR-a. Dlatego PR nie może zmienić ticketu, według którego jest sprawdzany. Jeśli w nazwie gałęzi nie ma klucza albo nie ma pliku ticketu, job kończy się błędem przed wywołaniem modelu.

## Jak uruchomić przegląd we własnym forku

Potrzebujesz klucza Anthropic API. Utwórz go w Claude Console (platform.claude.com) w osobnym workspace z miesięcznym limitem.

1. Zrób fork repozytorium. Odznacz „Copy the `main` branch only”: potrzebne są wszystkie gałęzie.
2. W forku otwórz kartę Actions i włącz workflow.
3. Dodaj sekret: Settings → Secrets and variables → Actions → New repository secret, nazwa `ANTHROPIC_API_KEY`.
4. Sprawdź etykiety `ai-review`, `ai-review-skip` i `docs`. Jeśli ich nie ma, utwórz je:

   ```bash
   gh label create ai-review --repo <twój-login>/c26-tempo-pl
   gh label create ai-review-skip --repo <twój-login>/c26-tempo-pl
   gh label create docs --repo <twój-login>/c26-tempo-pl
   ```

5. Dla workflow z theory-1 zainstaluj Claude GitHub App (github.com/apps/claude) w forku i ustaw `theory-1` jako gałąź domyślną: Settings → General → Default branch. Akcja z aplikacją porównuje plik workflow z wersją w gałęzi domyślnej i przy niezgodności jest pomijana: kroki są zielone, a status `AI review` to „PR nie został sprawdzony”. Dla workflow z theory-2 przywróć `main` jako gałąź domyślną: ten workflow działa z tokenem joba i nie potrzebuje aplikacji.
6. Dodaj regułę dla gałęzi `main` i `theory-1`: wymagane sprawdzenie `AI review` i „Require conversation resolution before merging”.
7. Otwórz PR wewnątrz swojego forka:
   - theory-2: baza `main`, gałąź `feature/TEMPO-731-cancel-refund`;
   - theory-1: baza `theory-1`, gałąź `feature/TEMPO-731-cancel-refund-t1`.

   W interfejsie webowym jako bazę wybierz swój fork. Nie wybieraj tego repozytorium. Dla `gh` najpierw wykonaj `gh repo set-default <twój-login>/c26-tempo-pl`:

   ```bash
   gh pr create --base main --head feature/TEMPO-731-cancel-refund --label ai-review --fill
   ```

PR z forka do tego repozytorium nie uruchamia przeglądu: takie uruchomienia nie mają dostępu do sekretów (theory-2).

## Ręczne pominięcie dla PR-ów z forków

Etykieta `ai-review-skip` na PR-ze z forka działa przez `ai-review-skip.yml` na zdarzeniu `pull_request_target`. W publicznym repozytorium GitHub domyślnie blokuje to zdarzenie. Żeby workflow się uruchamiał, utwórz politykę:

1. Settings → Actions → Policies → New policy.
2. Enforcement status: Active.
3. Add target → ścieżka `.github/workflows/ai-review-skip.yml`. Usuń kryterium „All workflows”: Restrict events dopuszcza tylko wybrane zdarzenia, a bez tej zmiany ograniczenie objęłoby wszystkie workflow.
4. Restrict events → tylko `pull_request_target`.

`ai-review-skip.yml` nie pobiera niczego z gałęzi PR-a i ma tylko `statuses: write`, więc dopuszczenie dla niego tego zdarzenia jest bezpieczne.

## Model i koszt

Workflow ustawiają `--model claude-opus-5-5`: do przeglądu zalecamy Opus. Żeby oszczędzić, ustaw `claude-sonnet-5-5` albo `claude-haiku-5-5`. Zmieniaj wiersz `--model` w pliku `.github/workflows/ai-review.yml` w gałęzi bazowej (`main` albo `theory-1`) swojego forka. Nie zmieniaj go w gałęzi PR-a: wtedy zmiana workflow trafi do diffu, który czyta agent.

Każde przejście ma limit `--max-budget-usd 1`, a przegląd składa się z dwóch przejść.

## Różnice względem przypadku

- W przypadku repozytorium jest prywatne. To repozytorium jest publiczne: na GitHub Free reguły gałęzi działają tylko w repozytoriach publicznych.
- Tickety znajdują się w `.jira/` zamiast w Jirze. Nie ma sekretów Jiry.
- Nie ma testów integracyjnych ani bazy staging: `ci.yml` uruchamia typecheck, lint i testy jednostkowe.

## Sprawdzanie zmian

```bash
corepack enable
pnpm install
pnpm lint && pnpm typecheck && pnpm test
```
