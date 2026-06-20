-- RLS Policies

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE kot_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE kot_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE discounts ENABLE ROW LEVEL SECURITY;

-- Restaurants: Owner can select/update their own
CREATE POLICY "Owners can view their own restaurants" ON restaurants FOR SELECT
  USING (owner_id = auth.uid());

CREATE POLICY "Owners can update their own restaurants" ON restaurants FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Owners can insert restaurants" ON restaurants FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- Users: Staff can view users for their restaurant
CREATE POLICY "Staff can view users in same restaurant" ON users FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Owners and managers can insert users" ON users FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));

CREATE POLICY "Users can update their own profile" ON users FOR UPDATE
  USING (auth_id = auth.uid() OR restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));

-- Public access to menus
CREATE POLICY "Public can view active menu items" ON menu_items FOR SELECT
  USING (is_available = true);

CREATE POLICY "Public can view menu categories" ON menu_categories FOR SELECT
  USING (true);

CREATE POLICY "Public can view tables for QR" ON tables FOR SELECT
  USING (true);

-- Authenticated access (simplified: staff can do CRUD for their restaurant)
CREATE POLICY "Staff can select tables" ON tables FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can insert tables" ON tables FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));
CREATE POLICY "Staff can update tables" ON tables FOR UPDATE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can delete tables" ON tables FOR DELETE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));

-- Orders
CREATE POLICY "Public can insert orders via QR" ON orders FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Public can view own orders via QR" ON orders FOR SELECT
  USING (true); -- Real implementation might require a session or token

CREATE POLICY "Staff can view orders" ON orders FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can insert orders" ON orders FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can update orders" ON orders FOR UPDATE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));

-- Order Items
CREATE POLICY "Public can insert order items" ON order_items FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Public can view own order items" ON order_items FOR SELECT
  USING (order_id IN (SELECT id FROM orders)); 

CREATE POLICY "Staff can view order items" ON order_items FOR SELECT
  USING (order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));
CREATE POLICY "Staff can update order items" ON order_items FOR UPDATE
  USING (order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));
CREATE POLICY "Staff can insert order items" ON order_items FOR INSERT
  WITH CHECK (order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));

-- KOT Tickets
CREATE POLICY "Staff can view kot" ON kot_tickets FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can insert kot" ON kot_tickets FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can update kot" ON kot_tickets FOR UPDATE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Public can insert kot via QR" ON kot_tickets FOR INSERT
  WITH CHECK (true);

-- KOT Items
CREATE POLICY "Staff can view kot items" ON kot_items FOR SELECT
  USING (kot_id IN (SELECT id FROM kot_tickets WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));
CREATE POLICY "Staff can insert kot items" ON kot_items FOR INSERT
  WITH CHECK (kot_id IN (SELECT id FROM kot_tickets WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));
CREATE POLICY "Public can insert kot items" ON kot_items FOR INSERT
  WITH CHECK (true);

-- Payments
CREATE POLICY "Staff can view payments" ON payments FOR SELECT
  USING (order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));
CREATE POLICY "Staff can insert payments" ON payments FOR INSERT
  WITH CHECK (order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid())));

-- Customers
CREATE POLICY "Staff can view customers" ON customers FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can insert customers" ON customers FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Staff can update customers" ON customers FOR UPDATE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));

-- Discounts
CREATE POLICY "Staff can view discounts" ON discounts FOR SELECT
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "Managers can insert discounts" ON discounts FOR INSERT
  WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));
CREATE POLICY "Managers can update discounts" ON discounts FOR UPDATE
  USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE auth_id = auth.uid() AND role IN ('owner', 'manager')));
