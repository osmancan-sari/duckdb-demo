# AI Usage Disclosure

This file documents the AI tooling used while preparing the YZV 322E
Individual Tool Presentation on DuckDB, in compliance with the assignment's
disclosure requirement.

## Tool used

* **Claude Opus 4.7=** — used in a single chat session.

## What it was used for

* **Repository scaffolding**: generation of the initial folder structure,
  `docker-compose.yml`, `.env.example`, `.gitignore`, `requirements.txt`,
  and the SQL seed file.
* **Demo script drafting**: the first draft of `scripts/generate_data.py`
  and `scripts/duckdb_demo.py`, including the federated SQL query that
  joins CSV, Parquet, and PostgreSQL data.
* **README structure**: section ordering and copy-pasteable
  command blocks, following the format mandated by the assignment brief.
* **Slide deck outline**: the 10-slide structure aligned with the rubric.

## What was *not* AI-generated

* The choice of DuckDB as the presentation tool and the federated
  CSV-Parquet-Postgres demo angle.
* The course-connection mapping to the seven core YZV 322E tools.
* Initial creation of every script, command, and output included in this
  repository — each step was executed locally by me and the output verified
  before being added to the README.

## Review process

All AI-generated context was reviewed and run end-to-end before submission.
The expected output shown in the README was captured from an actual
local run of `scripts/duckdb_demo.py`, not pasted from the model.
