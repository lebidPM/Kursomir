# Курсомір 💱

[![CI](https://github.com/lebidPM/Kursomir/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lebidPM/Kursomir/actions/workflows/ci.yml)

**Де в моєму місті найвигідніше купити або продати валюту, прямо зараз?**

Вебзастосунок, який порівнює курси банків і обмінників міст України та показує найвигідніший варіант. Його розробляють ШІ-агенти (Claude Code) під керівництвом Project Manager за повним циклом SDLC і з управлінням проєктом за PMBOK 7.

> 🚧 Статус: Спринт 0 · Реліз MVP заплановано на 07.02.2027 · [Дорожня мапа](docs/03-planning/roadmap-and-sprints.md)

---

## Для рекрутера: що показує цей проєкт

| Компетенція PM | Де подивитися |
|---|---|
| Discovery, бізнес-кейс, аналіз конкурентів | [business-case.md](docs/01-initiation/business-case.md) |
| Скоуп, цілі, віхи | [project-charter.md](docs/01-initiation/project-charter.md) |
| Вимоги → user stories → критерії приймання | [PRD.md](docs/02-requirements/PRD.md), [беклог](backlog/) |
| Архітектурні рішення | [ADR-001 Збір даних](docs/02-requirements/adr/ADR-001-data-collection.md), [ADR-002 Стек](docs/02-requirements/adr/ADR-002-tech-stack.md) |
| Задачі для ШІ-агентів | [ai-development-policy.md](docs/03-planning/ai-development-policy.md), [CLAUDE.md](CLAUDE.md), [шаблон issue](.github/ISSUE_TEMPLATE/ai_task.md) |
| SDLC: Git, код-рев'ю, тести, CI/CD, середовища, релізи | [quality-plan.md](docs/03-planning/quality-plan.md) |
| Agile: планування, оцінка, ретро | [roadmap-and-sprints.md](docs/03-planning/roadmap-and-sprints.md), [спринти](docs/04-delivery/) |
| Ризики | [risk-register.md](docs/03-planning/risk-register.md) |
| Вимірювання ефекту ШІ | [metrics.md](docs/05-measurement/metrics.md) |

Повна карта документації за сферами виконання PMBOK 7: [docs/README.md](docs/README.md)

## Як це працює

```
GitHub Actions (за розкладом) ──► збирач ──► API НБУ / monobank / ПриватБанк
                                    │──────► сайти обмінників ──► HTML-парсер або Claude (витягує курси за JSON-схемою)
                                    ▼
                         валідація ──► Supabase (Postgres) ◄── Next.js на Vercel ◄── користувач
```

**Стек:** TypeScript · Next.js · Tailwind · Supabase · Vercel · GitHub Actions · Claude API · Vitest · Playwright

## Локальний запуск

_Буде додано в спринті 0 (US-01)._

## Ліцензія

MIT
