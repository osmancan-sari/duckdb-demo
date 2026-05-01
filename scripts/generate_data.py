"""
Generate sample data for the DuckDB demo.

Creates:
  - data/orders.csv      : 50,000 sales orders (raw CSV from a fictional ERP)
  - data/products.parquet: product catalog (analytical Parquet file)

These mimic two common data engineering scenarios:
  1. Operational system exports (CSV)
  2. Columnar analytical files (Parquet)

The customers table is loaded into PostgreSQL separately via SQL seed.
"""

import os
import random
from datetime import datetime, timedelta

import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

random.seed(42)

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
os.makedirs(DATA_DIR, exist_ok=True)

# ----- products.parquet (50 products) ------------------------------------
categories = ["Electronics", "Books", "Apparel", "Home", "Sports"]
products = []
for pid in range(1, 51):
    products.append(
        {
            "product_id": pid,
            "product_name": f"Product-{pid:03d}",
            "category": random.choice(categories),
            "unit_price": round(random.uniform(5.0, 500.0), 2),
        }
    )
products_df = pd.DataFrame(products)
pq.write_table(
    pa.Table.from_pandas(products_df),
    os.path.join(DATA_DIR, "products.parquet"),
)
print(f"wrote products.parquet  -> {len(products_df):>7} rows")

# ----- orders.csv (50,000 orders over 2 years) ---------------------------
N_ORDERS = 50_000
N_CUSTOMERS = 1_000  # must match Postgres seed
start = datetime(2024, 1, 1)

orders = []
for oid in range(1, N_ORDERS + 1):
    orders.append(
        {
            "order_id": oid,
            "customer_id": random.randint(1, N_CUSTOMERS),
            "product_id": random.randint(1, 50),
            "quantity": random.randint(1, 5),
            "order_date": (start + timedelta(days=random.randint(0, 729))).date().isoformat(),
        }
    )
orders_df = pd.DataFrame(orders)
orders_df.to_csv(os.path.join(DATA_DIR, "orders.csv"), index=False)
print(f"wrote orders.csv        -> {len(orders_df):>7} rows")

print("\nSample data generation complete.")
