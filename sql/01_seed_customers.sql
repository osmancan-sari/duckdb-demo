-- Seed file run automatically by the postgres container on first start.
-- Loads a customers reference table that DuckDB will query via the
-- postgres extension during the demo.

CREATE TABLE IF NOT EXISTS customers (
    customer_id   INTEGER PRIMARY KEY,
    customer_name TEXT    NOT NULL,
    country       TEXT    NOT NULL,
    signup_date   DATE    NOT NULL
);

-- 1000 deterministic customers across 5 countries.
INSERT INTO customers (customer_id, customer_name, country, signup_date)
SELECT
    gs                                                    AS customer_id,
    'Customer-' || lpad(gs::text, 4, '0')                 AS customer_name,
    (ARRAY['TR','DE','US','UK','FR'])[1 + (gs % 5)]       AS country,
    DATE '2023-01-01' + ((gs * 7) % 700) * INTERVAL '1 day' AS signup_date
FROM generate_series(1, 1000) AS gs
ON CONFLICT (customer_id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_customers_country ON customers(country);
