-- Phase 2: Performance indexes for POS + KDS real-time queries

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status 
  ON orders(restaurant_id, status);

CREATE INDEX IF NOT EXISTS idx_orders_table_id 
  ON orders(table_id);

-- Order items indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order_id 
  ON order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_status 
  ON order_items(order_id, status);

-- KOT indexes
CREATE INDEX IF NOT EXISTS idx_kot_tickets_restaurant_status 
  ON kot_tickets(restaurant_id, status);

CREATE INDEX IF NOT EXISTS idx_kot_tickets_order_id 
  ON kot_tickets(order_id);

CREATE INDEX IF NOT EXISTS idx_kot_items_kot_id 
  ON kot_items(kot_id);

-- Tables index
CREATE INDEX IF NOT EXISTS idx_tables_restaurant_id 
  ON tables(restaurant_id);

-- Menu items index
CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_available 
  ON menu_items(restaurant_id, is_available);

-- View: active orders with table info (used by POS)
CREATE OR REPLACE VIEW active_orders_view AS
SELECT
  o.id,
  o.restaurant_id,
  o.table_id,
  o.status,
  o.customer_name,
  o.customer_phone,
  o.subtotal,
  o.discount_type,
  o.discount_value,
  o.discount_amount,
  o.tax_amount,
  o.total,
  o.payment_mode,
  o.created_at,
  t.name AS table_name,
  t.section AS table_section,
  t.capacity AS table_capacity
FROM orders o
LEFT JOIN tables t ON t.id = o.table_id
WHERE o.status IN ('open', 'on_hold', 'bill_requested');
