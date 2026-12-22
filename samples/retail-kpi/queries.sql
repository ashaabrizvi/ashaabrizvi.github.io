-- Sales investigation on the UCI Online Retail dataset (Snowflake syntax)
-- Table: online_retail(invoice_no, stock_code, quantity, unit_price, customer_id, country, invoice_ts)

-- Product sales only: no duplicates, cancellations, fees or postage
CREATE OR REPLACE TEMP VIEW sales AS
SELECT DISTINCT *, quantity * unit_price AS line_value
FROM online_retail
WHERE invoice_no NOT LIKE 'C%'
  AND quantity > 0 AND unit_price > 0
  AND REGEXP_LIKE(stock_code, '^[0-9]{5}.*');

-- 1. As reported: full November vs December
SELECT DATE_TRUNC('month', invoice_ts) AS month,
       SUM(line_value) AS revenue,
       COUNT(DISTINCT invoice_ts::DATE) AS trading_days,
       MAX(invoice_ts) AS last_order
FROM sales
WHERE invoice_ts >= '2011-11-01'
GROUP BY 1 ORDER BY 1;

-- 2. Same days: the 1st to the 9th of each month
SELECT DATE_TRUNC('month', invoice_ts) AS month,
       SUM(line_value) AS revenue,
       COUNT(DISTINCT invoice_no) AS orders,
       SUM(line_value) / COUNT(DISTINCT invoice_no) AS avg_order_value
FROM sales
WHERE invoice_ts >= '2011-11-01' AND DAY(invoice_ts) <= 9
GROUP BY 1 ORDER BY 1;

-- 3. Large orders that were cancelled in full
SELECT s.invoice_no, c.invoice_no AS cancelled_by, s.line_value,
       DATEDIFF('minute', s.invoice_ts, c.invoice_ts) AS minutes_to_cancel
FROM sales s
JOIN online_retail c
  ON c.invoice_no LIKE 'C%'
 AND c.stock_code = s.stock_code
 AND c.customer_id = s.customer_id
 AND c.quantity = -s.quantity
 AND c.invoice_ts >= s.invoice_ts
WHERE s.line_value > 10000
ORDER BY s.line_value DESC;
