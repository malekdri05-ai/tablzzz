"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ─── Shared helper ───────────────────────────────────────────────────────────

async function getRestaurantContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id, role, restaurants(tax_rate, tax_name, currency)")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return null;

  const restaurant = Array.isArray(profile.restaurants)
    ? profile.restaurants[0]
    : profile.restaurants;

  return {
    supabase,
    user,
    restaurantId: profile.restaurant_id as string,
    role: profile.role as string,
    taxRate: (restaurant?.tax_rate as number) ?? 19,
    taxName: (restaurant?.tax_name as string) ?? "TVA",
    currency: (restaurant?.currency as string) ?? "DZD",
  };
}

// ─── Recalculate order totals ─────────────────────────────────────────────────

async function recalculateOrder(
  supabase: Awaited<ReturnType<typeof createClient>>,
  orderId: string,
  taxRate: number
) {
  const { data: items } = await supabase
    .from("order_items")
    .select("quantity, unit_price")
    .eq("order_id", orderId);

  if (!items) return;

  const subtotal = items.reduce(
    (sum, i) => sum + i.quantity * i.unit_price,
    0
  );

  const { data: order } = await supabase
    .from("orders")
    .select("discount_type, discount_value")
    .eq("id", orderId)
    .single();

  let discountAmount = 0;
  if (order?.discount_type === "flat") {
    discountAmount = Math.min(order.discount_value, subtotal);
  } else if (order?.discount_type === "percent") {
    discountAmount = subtotal * (order.discount_value / 100);
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (taxRate / 100);
  const total = taxableAmount + taxAmount;

  await supabase
    .from("orders")
    .update({
      subtotal: Math.round(subtotal * 100) / 100,
      discount_amount: Math.round(discountAmount * 100) / 100,
      tax_amount: Math.round(taxAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
    })
    .eq("id", orderId);
}

// ─── Fetch data for POS screen ────────────────────────────────────────────────

export async function getPosData() {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated", tables: [], menu: [], categories: [], orders: [], restaurant: null };

  const { supabase, restaurantId, taxRate, taxName, currency } = ctx;

  const [tablesRes, categoriesRes, itemsRes, ordersRes] = await Promise.all([
    supabase
      .from("tables")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("section")
      .order("sort_order"),
    supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("sort_order"),
    supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_available", true)
      .order("sort_order"),
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("restaurant_id", restaurantId)
      .in("status", ["open", "on_hold", "bill_requested"])
      .order("created_at"),
  ]);

  return {
    tables: tablesRes.data ?? [],
    categories: categoriesRes.data ?? [],
    menu: itemsRes.data ?? [],
    orders: ordersRes.data ?? [],
    restaurant: { taxRate, taxName, currency, restaurantId },
    error: null,
  };
}

// ─── Create or open an existing order for a table ────────────────────────────

export async function createOrOpenOrder(tableId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, restaurantId } = ctx;

  // Check for existing open order
  const { data: existing } = await supabase
    .from("orders")
    .select("*")
    .eq("table_id", tableId)
    .eq("restaurant_id", restaurantId)
    .in("status", ["open", "on_hold", "bill_requested"])
    .single();

  if (existing) return { data: existing };

  // Create new order
  const { data, error } = await supabase
    .from("orders")
    .insert({
      restaurant_id: restaurantId,
      table_id: tableId,
      status: "open",
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Set table to occupied
  await supabase
    .from("tables")
    .update({ status: "occupied" })
    .eq("id", tableId);

  revalidatePath("/pos");
  return { data };
}

// ─── Add item to order ────────────────────────────────────────────────────────

export async function addItemToOrder(
  orderId: string,
  menuItemId: string,
  quantity: number,
  notes?: string
) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, taxRate } = ctx;

  const { data: item } = await supabase
    .from("menu_items")
    .select("name, price")
    .eq("id", menuItemId)
    .single();

  if (!item) return { error: "Menu item not found" };

  const { error } = await supabase.from("order_items").insert({
    order_id: orderId,
    menu_item_id: menuItemId,
    item_name: item.name,
    quantity,
    unit_price: item.price,
    notes: notes ?? null,
    status: "pending",
  });

  if (error) return { error: error.message };

  await recalculateOrder(supabase, orderId, taxRate);
  revalidatePath("/pos");
  return { success: true };
}

// ─── Remove item from order ───────────────────────────────────────────────────

export async function removeItemFromOrder(orderItemId: string, orderId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, taxRate } = ctx;

  const { error } = await supabase
    .from("order_items")
    .delete()
    .eq("id", orderItemId);

  if (error) return { error: error.message };

  await recalculateOrder(supabase, orderId, taxRate);
  revalidatePath("/pos");
  return { success: true };
}

// ─── Update item quantity ─────────────────────────────────────────────────────

export async function updateItemQty(
  orderItemId: string,
  orderId: string,
  quantity: number
) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, taxRate } = ctx;

  if (quantity <= 0) {
    return removeItemFromOrder(orderItemId, orderId);
  }

  const { error } = await supabase
    .from("order_items")
    .update({ quantity })
    .eq("id", orderItemId);

  if (error) return { error: error.message };

  await recalculateOrder(supabase, orderId, taxRate);
  revalidatePath("/pos");
  return { success: true };
}

// ─── Update item notes ────────────────────────────────────────────────────────

export async function updateItemNotes(orderItemId: string, notes: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { error } = await supabase
    .from("order_items")
    .update({ notes })
    .eq("id", orderItemId);

  if (error) return { error: error.message };
  return { success: true };
}

// ─── Send to kitchen ──────────────────────────────────────────────────────────

export async function sendToKitchen(orderId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, restaurantId } = ctx;

  // Fetch the order for table_id
  const { data: order } = await supabase
    .from("orders")
    .select("table_id")
    .eq("id", orderId)
    .single();

  if (!order) return { error: "Order not found" };

  // Get pending items
  const { data: pendingItems } = await supabase
    .from("order_items")
    .select("id")
    .eq("order_id", orderId)
    .eq("status", "pending");

  if (!pendingItems || pendingItems.length === 0)
    return { error: "No pending items to send" };

  // Create KOT ticket
  const { data: kot, error: kotError } = await supabase
    .from("kot_tickets")
    .insert({
      order_id: orderId,
      restaurant_id: restaurantId,
      table_id: order.table_id,
      status: "pending",
    })
    .select()
    .single();

  if (kotError) return { error: kotError.message };

  // Link items to KOT
  const kotItems = pendingItems.map((item) => ({
    kot_id: kot.id,
    order_item_id: item.id,
  }));

  await supabase.from("kot_items").insert(kotItems);

  // Mark order items as sent_to_kitchen
  await supabase
    .from("order_items")
    .update({ status: "sent_to_kitchen" })
    .in("id", pendingItems.map((i) => i.id));

  // Ensure order is open
  await supabase
    .from("orders")
    .update({ status: "open" })
    .eq("id", orderId);

  revalidatePath("/pos");
  revalidatePath("/kitchen");
  return { success: true, kotId: kot.id };
}

// ─── Apply discount ───────────────────────────────────────────────────────────

export async function applyDiscount(
  orderId: string,
  type: "flat" | "percent" | null,
  value: number
) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase, taxRate } = ctx;

  await supabase
    .from("orders")
    .update({
      discount_type: type,
      discount_value: value,
    })
    .eq("id", orderId);

  await recalculateOrder(supabase, orderId, taxRate);
  revalidatePath("/pos");
  return { success: true };
}

// ─── Hold order ───────────────────────────────────────────────────────────────

export async function holdOrder(orderId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { data: order } = await supabase
    .from("orders")
    .select("table_id")
    .eq("id", orderId)
    .single();

  await supabase
    .from("orders")
    .update({ status: "on_hold" })
    .eq("id", orderId);

  if (order?.table_id) {
    await supabase
      .from("tables")
      .update({ status: "on_hold" })
      .eq("id", order.table_id);
  }

  revalidatePath("/pos");
  return { success: true };
}

// ─── Request bill ─────────────────────────────────────────────────────────────

export async function requestBill(orderId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { data: order } = await supabase
    .from("orders")
    .select("table_id")
    .eq("id", orderId)
    .single();

  await supabase
    .from("orders")
    .update({ status: "bill_requested" })
    .eq("id", orderId);

  if (order?.table_id) {
    await supabase
      .from("tables")
      .update({ status: "bill_requested" })
      .eq("id", order.table_id);
  }

  revalidatePath("/pos");
  return { success: true };
}

// ─── Checkout ─────────────────────────────────────────────────────────────────

export async function checkoutOrder(
  orderId: string,
  paymentMode: string,
  amountPaid?: number
) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { data: order } = await supabase
    .from("orders")
    .select("table_id, total")
    .eq("id", orderId)
    .single();

  if (!order) return { error: "Order not found" };

  // Insert payment record
  await supabase.from("payments").insert({
    order_id: orderId,
    mode: paymentMode,
    amount: amountPaid ?? order.total,
  });

  // Close the order
  await supabase
    .from("orders")
    .update({
      status: "paid",
      payment_mode: paymentMode,
      closed_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  // Reset table to free
  if (order.table_id) {
    await supabase
      .from("tables")
      .update({ status: "free" })
      .eq("id", order.table_id);
  }

  revalidatePath("/pos");
  revalidatePath("/admin");
  return { success: true };
}

// ─── Cancel order ─────────────────────────────────────────────────────────────

export async function cancelOrder(orderId: string) {
  const ctx = await getRestaurantContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { data: order } = await supabase
    .from("orders")
    .select("table_id")
    .eq("id", orderId)
    .single();

  await supabase
    .from("orders")
    .update({ status: "cancelled", closed_at: new Date().toISOString() })
    .eq("id", orderId);

  if (order?.table_id) {
    await supabase
      .from("tables")
      .update({ status: "free" })
      .eq("id", order.table_id);
  }

  revalidatePath("/pos");
  return { success: true };
}
