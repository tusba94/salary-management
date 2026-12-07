# Requirements: ACME Salary Management

## Goal
Replace the HR team's Excel sheets with a web app where an HR Manager manages
salaries for ~10,000 employees across countries.

## Persona
HR Manager (single role). Needs fast lookup and safe edits.

## Scope (MVP)
1. **Employees**: list (paginated), search (name/email/employee ID), filter (country, department, job title), create, edit, view.
2. **Salary**: set/update an employee's salary in its own currency; every change is kept as history with an effective date. Current salary = latest effective record not in the future.
3. **Seed**: script creating 10,000 realistic employees with salary history.
4. **Quality**: fast deterministic tests (models, requests, UI), indexed queries, CI-friendly.

## Deliberately left out (and why)
| Item | Reason |
|---|---|
| Authentication / roles | Single persona; an auth layer adds no insight into the core problem. Assume an authenticated HR user; API is structured so auth can be added as a before_action. |
| Currency conversion | Needs FX-rate source and as-of semantics, which is a product decision. Each salary stays in its original currency, so amounts are never silently mixed. |
| Payroll, tax, bonuses, equity | Different domain (compensation vs. payroll). |
| Excel import/export | Seed covers initial load; worth a follow-up once core is validated. |
| Delete employees | Hard delete destroys salary audit trail; use an `active` flag / termination date instead. |
| Approval workflows, audit of who changed | Single user; salary history already records what and when. |

## Key decisions
- Rails API + SQLite, React (Vite, TypeScript) UI. Separate salary_records table (append-only history).
- Server-side pagination, search and filters with DB indexes.
- Money stored as integer minor units + ISO currency code (no floats).
- Assumptions (pending HR confirmation): salary history with effective dates; original currency; no login.

## Non-functional
List/search of 10k rows < 200 ms locally; tests run in seconds.
