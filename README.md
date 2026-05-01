# DuckDB — Federated Analytics Across CSV, Parquet, and PostgreSQL

> **YZV 322E — Applied Data Engineering | Spring 2026**
> Individual Tool Presentation by **Osmancan Sarı** · Student ID 150230728
> İstanbul Technical University — Department of AI and Data Engineering

This repository accompanies a 10–15 minute tool presentation on **DuckDB**,
an in-process analytical SQL engine. The demo joins three storage formats
in a single query — a CSV file, a Parquet file, and a PostgreSQL table —
to demonstrate why DuckDB has become a popular glue layer in modern data
engineering pipelines.

---

## 1. What is this tool?

DuckDB is an embedded, columnar OLAP database engine — think "SQLite for
analytics." It runs in-process (no server, no daemon), reads Parquet, CSV,
and JSON natively, and can query remote PostgreSQL tables via its
`postgres` extension. It is well suited as a fast local analytics engine,
a Python ETL accelerator, and a federated query layer over heterogeneous
data sources.

## 2. Prerequisites

| Component       | Version tested | Notes                                         |
| --------------- | -------------- | --------------------------------------------- |
| Operating system| Linux / macOS / WSL2 | Native Windows also works              |
| Python          | 3.10 or newer  | `python --version` to verify                  |
| Docker          | 24.0 or newer  | `docker --version`                            |
| Docker Compose  | v2.x           | bundled with Docker Desktop                   |
| Git             | any            | for cloning the repo                          |

Roughly 200 MB of disk is needed (postgres image + generated sample data).

## 3. Installation

Run every command from the project root.

### 3.1 Clone and enter the repository

```bash
git clone https://github.com/osmancan-sari/duckdb-demo.git
cd duckdb-demo
```

### 3.2 Configure environment variables

```bash
cp .env.example .env
```

The defaults already match `docker-compose.yml`, so no edits are needed
for a local run.

### 3.3 Start PostgreSQL

```bash
docker compose up -d
```

The seed script in `sql/01_seed_customers.sql` runs automatically on the
container's first start and loads 1 000 customers into a `customers` table.

Wait until the container is healthy:

```bash
docker compose ps
# postgres should show "(healthy)"
```

> **Note on port 5432**: If you already run a local PostgreSQL service on
> port 5432 (common on Windows), this demo maps the container to host
> port **5433** instead. The `.env.example` and `docker-compose.yml`
> reflect this. No action needed if you have no local Postgres.

### 3.4 Create a Python virtual environment and install dependencies

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3.5 Generate the sample data files

```bash
python scripts/generate_data.py
```

This creates:

* `data/orders.csv` — 50 000 fictional sales orders
* `data/products.parquet` — 50 product rows in columnar Parquet format

Both files are deterministic (`random.seed(42)`), so the demo's numerical
output is reproducible.

## 4. Running the example

```bash
python scripts/duckdb_demo.py
```

What this script does, in order:

1. Opens an in-process DuckDB connection (no server starts).
2. Installs and loads the `postgres` extension.
3. `ATTACH`es the running PostgreSQL container as a read-only catalog.
4. Reports row counts from all three sources.
5. Runs a single SQL query that joins the CSV, Parquet, and Postgres
   tables and aggregates revenue by country and product category.
6. Writes the aggregated result to `output/country_category_revenue.parquet`.

## 5. Expected output

```
========================================================================
1. Connecting to DuckDB (in-process, no server)
========================================================================
   DuckDB version: 1.1.3

========================================================================
2. Loading the postgres extension
========================================================================
   Postgres attached as catalog 'pg' (read-only)

========================================================================
3. Source row counts (one engine, three formats)
========================================================================
   CSV  (orders)              50,000 rows
   Parquet (products)             50 rows
   Postgres (customers)        1,000 rows

========================================================================
4. Federated analytical query
========================================================================
   Query executed in   69.4 ms

   country  category        orders        revenue
   -------- -------------- -------- --------------
   DE       Books            1,891   1,970,421.75
   FR       Books            1,813   1,856,692.32
   US       Books            1,850   1,844,720.68
   TR       Books            1,813   1,836,854.15
   UK       Books            1,700   1,748,985.59
   TR       Sports           2,242   1,504,880.41
   TR       Apparel          2,279   1,492,684.61
   FR       Apparel          2,220   1,466,724.00
   FR       Sports           2,202   1,449,304.71
   DE       Sports           2,156   1,442,708.26

========================================================================
5. Persisting result to Parquet (ETL sink)
========================================================================
   wrote country_category_revenue.parquet (1.7 KB)

========================================================================
Demo complete.
========================================================================
```

A reference screenshot is saved at `docs/expected_output.png`.

### 5.1 Inspect the persisted result

```bash
python -c "import duckdb; print(duckdb.query(\"SELECT * FROM 'output/country_category_revenue.parquet' LIMIT 5\"))"
```

## 6. Cleaning up

```bash
docker compose down -v   # stop the container and remove its volume
```

## 7. Course connection

The demo intentionally exercises three of the seven core tools covered in
YZV 322E in a single pipeline:

| Course tool         | How DuckDB connects to it                                |
| ------------------- | -------------------------------------------------------- |
| **Docker**          | PostgreSQL runs as a containerized service via Compose.  |
| **PostgreSQL**      | DuckDB attaches and reads the `customers` table directly.|
| **Python ETL**      | DuckDB itself is the ETL engine; result is written back as Parquet. |
| *(optional)* Airflow | The same script can be wrapped in a `PythonOperator` task. |

In a typical Airflow DAG, DuckDB plays the role of a lightweight
in-process transformation step that replaces ad-hoc Pandas code with
declarative SQL — ideal for medium-sized analytical workloads where
spinning up Spark would be overkill.

## 8. Repository layout

```
duckdb-demo/
├── README.md                  ← this file
├── docker-compose.yml         ← Postgres service definition
├── .env.example               ← environment variable template
├── requirements.txt           ← Python dependencies
├── .gitignore
├── AI_USAGE.md                ← AI tool usage disclosure
├── sql/
│   └── 01_seed_customers.sql  ← runs on first container start
├── scripts/
│   ├── generate_data.py       ← creates orders.csv & products.parquet
│   └── duckdb_demo.py         ← the federated demo
├── data/                      ← generated at runtime (gitignored)
└── output/                    ← persisted query results (gitignored)
```

## 9. AI usage disclosure

See [`AI_USAGE.md`](AI_USAGE.md) for full details on which AI tools were
used during the preparation of this assignment and for what purposes.

## 10. References

* DuckDB official documentation — <https://duckdb.org/docs/>
* DuckDB PostgreSQL extension — <https://duckdb.org/docs/extensions/postgres>
* DuckDB Foundation overview — <https://duckdb.org/foundation/>
* "DuckDB: an Embeddable Analytical Database", Mark Raasveldt & Hannes
  Mühleisen, *SIGMOD* 2019 — <https://duckdb.org/pdf/SIGMOD2019-demo-duckdb.pdf>
* PostgreSQL Docker image — <https://hub.docker.com/_/postgres>
