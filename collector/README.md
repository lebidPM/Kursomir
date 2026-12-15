# collector

Збирач курсів валют: отримує курси з API банків (monobank, ПриватБанк, НБУ) і сайтів обмінників та записує їх у базу даних.

Планована структура:

- `adapters/` — адаптери джерел (`monobank.ts`, `privatbank.ts`, `nbu.ts`, `html.ts`, `llm.ts`)
- `fixtures/` — збережені відповіді API та HTML-зразки для тестів

Правила збору — див. `docs/02-requirements/adr/ADR-001-data-collection.md`.
