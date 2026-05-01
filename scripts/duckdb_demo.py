"""
DuckDB demo: federate CSV + Parquet + PostgreSQL in a single SQL query.

This script demonstrates DuckDB's core value proposition for data
engineering workflows: an embedded analytical engine that can join
operational data living in heterogeneous systems without any ETL
copy step.

Pipeline:
  +-----------+        +-------------+        +--------------+
  | orders.csv|        |products.    |        |  PostgreSQL  |
  |  50k rows |        |parquet      |        |  customers   |
  +-----+-----+        +------+------+        +-------+------+
        |                     |                       |
        \\                    |                      /
         \\___________________DuckDB__________________/
                              |
                       analytical SQL
                              |
                     +--------v--------+
                     |  result tables  |
                     |   + Parquet     |
                     +-----------------+

Run from project root:
    python scripts/duckdb_demo.py
"""

import os
import time
from pathlib import Path

import duckdb

# ---------------------------------------------------------------------------
# Configuration (env-driven, with sensible defaults that match docker-compose)
# ---------------------------------------------------------------------------
PG_HOST = os.getenv("POSTGRES_HOST", "localhost")
PG_PORT = os.getenv("POSTGRES_PORT", "5433")
PG_USER = os.getenv("POSTGRES_USER", "demo")
PG_PASSWORD = os.getenv("POSTGRES_PASSWORD", "demo")
PG_DB = os.getenv("POSTGRES_DB", "demo")

ROOT = Path(__file__).resolve().parent.parent
ORDERS_CSV = ROOT / "data" / "orders.csv"
PRODUCTS_PARQUET = ROOT / "data" / "products.parquet"
OUTPUT_DIR = ROOT / "output"
OUTPUT_DIR.mkdir(exist_ok=True)


def banner(text: str) -> None:
    print("\n" + "=" * 72)
    print(text)
    print("=" * 72)


def main() -> None:
    # -----------------------------------------------------------------
    # 1. Spin up an in-process DuckDB connection.
    #    No server, no daemon -- everything runs inside this Python process.
    # -----------------------------------------------------------------
    banner("1. Connecting to DuckDB (in-process, no server)")
    con = duckdb.connect()
    print(f"   DuckDB version: {duckdb.__version__}")

    # -----------------------------------------------------------------
    # 2. Install + load the postgres extension so DuckDB can read
    #    PostgreSQL tables directly. This is the magic that lets us
    #    federate three different storage formats.
    # -----------------------------------------------------------------
    banner("2. Loading the postgres extension")
    con.execute("INSTALL postgres;")
    con.execute("LOAD postgres;")

    pg_conn_str = (
        f"host={PG_HOST} port={PG_PORT} dbname={PG_DB} "
        f"user={PG_USER} password={PG_PASSWORD}"
    )
    con.execute(
        f"ATTACH '{pg_conn_str}' AS pg (TYPE postgres, READ_ONLY);"
    )
    print("   Postgres attached as catalog 'pg' (read-only)")

    # -----------------------------------------------------------------
    # 3. Inspect the three data sources from a single SQL session.
    # -----------------------------------------------------------------
    banner("3. Source row counts (one engine, three formats)")
    counts = con.execute(
        f"""
        SELECT 'CSV  (orders)'      AS source, COUNT(*) AS rows
        FROM   read_csv_auto('{ORDERS_CSV}')
        UNION ALL
        SELECT 'Parquet (products)' AS source, COUNT(*) AS rows
        FROM   read_parquet('{PRODUCTS_PARQUET}')
        UNION ALL
        SELECT 'Postgres (customers)' AS source, COUNT(*) AS rows
        FROM   pg.public.customers;
        """
    ).fetchall()
    for src, rows in counts:
        print(f"   {src:<24} {rows:>8,} rows")

    # -----------------------------------------------------------------
    # 4. The headline query: join all three sources in one shot.
    #    Revenue per country per category, top buckets only.
    # -----------------------------------------------------------------
    banner("4. Federated analytical query")
    query = f"""
        WITH joined AS (
            SELECT
                c.country,
                p.category,
                o.quantity * p.unit_price AS revenue
            FROM        read_csv_auto('{ORDERS_CSV}')       o
            JOIN        read_parquet('{PRODUCTS_PARQUET}')  p USING (product_id)
            JOIN        pg.public.customers                 c USING (customer_id)
        )
        SELECT
            country,
            category,
            COUNT(*)              AS order_count,
            ROUND(SUM(revenue),2) AS total_revenue
        FROM   joined
        GROUP  BY country, category
        ORDER  BY total_revenue DESC
        LIMIT  10;
    """

    t0 = time.perf_counter()
    rows = con.execute(query).fetchall()
    elapsed = time.perf_counter() - t0

    print(f"   Query executed in {elapsed*1000:6.1f} ms")
    print(f"\n   {'country':<8} {'category':<14} {'orders':>8} {'revenue':>14}")
    print(f"   {'-'*8} {'-'*14} {'-'*8} {'-'*14}")
    for country, category, n, rev in rows:
        print(f"   {country:<8} {category:<14} {n:>8,} {rev:>14,.2f}")

    # -----------------------------------------------------------------
    # 5. Persist the result back as a Parquet file.
    #    Demonstrates DuckDB's role as a glue layer in an ETL pipeline.
    # -----------------------------------------------------------------
    banner("5. Persisting result to Parquet (ETL sink)")
    out_path = OUTPUT_DIR / "country_category_revenue.parquet"
    con.execute(
        f"""
        COPY ({query.replace(';','')})
        TO '{out_path}' (FORMAT 'parquet');
        """
    )
    size_kb = out_path.stat().st_size / 1024
    print(f"   wrote {out_path.name} ({size_kb:.1f} KB)")

    con.close()
    banner("Demo complete.")


if __name__ == "__main__":
    main()
