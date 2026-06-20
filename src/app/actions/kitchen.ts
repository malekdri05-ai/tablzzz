"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function getKitchenContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id, role")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return null;

  return { supabase, user, restaurantId: profile.restaurant_id as string, role: profile.role as string };
}

// ─── Fetch all active KOTs for the kitchen ────────────────────────────────────

export async function getKitchenOrders() {
  const ctx = await getKitchenContext();
  if (!ctx) return { data: null, error: "Not authenticated" };
  const { supabase, restaurantId } = ctx;

  const { data, error } = await supabase
    .from("kot_tickets")
    .select(`
      *,
      tables(name, section),
      orders(customer_name),
      kot_items(
        id,
        order_item_id,
        order_items(id, item_name, quantity, notes, status)
      )
    `)
    .eq("restaurant_id", restaurantId)
    .in("status", ["pending", "in_progress"])
    .order("is_priority", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── Update KOT ticket status ─────────────────────────────────────────────────

export async function updateKotStatus(
  kotId: string,
  status: "in_progress" | "completed"
) {
  const ctx = await getKitchenContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const updateData: Record<string, unknown> = { status };
  if (status === "completed") {
    updateData.completed_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("kot_tickets")
    .update(updateData)
    .eq("id", kotId);

  if (error) return { error: error.message };

  // If completing, mark all order_items in this KOT as served
  if (status === "completed") {
    const { data: kotItems } = await supabase
      .from("kot_items")
      .select("order_item_id")
      .eq("kot_id", kotId);

    if (kotItems && kotItems.length > 0) {
      await supabase
        .from("order_items")
        .update({ status: "served" })
        .in("id", kotItems.map((ki) => ki.order_item_id));
    }
  }

  revalidatePath("/kitchen");
  return { success: true };
}

// ─── Update individual item status on KDS ────────────────────────────────────

export async function updateKotItemStatus(
  orderItemId: string,
  status: "in_progress" | "ready"
) {
  const ctx = await getKitchenContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { error } = await supabase
    .from("order_items")
    .update({ status })
    .eq("id", orderItemId);

  if (error) return { error: error.message };

  // If this was a "ready" update, check if all items in the KOT are ready
  // and auto-update KOT to in_progress if it was still pending
  const { data: kotItem } = await supabase
    .from("kot_items")
    .select("kot_id")
    .eq("order_item_id", orderItemId)
    .single();

  if (kotItem) {
    await supabase
      .from("kot_tickets")
      .update({ status: "in_progress" })
      .eq("id", kotItem.kot_id)
      .eq("status", "pending");
  }

  revalidatePath("/kitchen");
  return { success: true };
}

// ─── Toggle priority flag on a KOT ───────────────────────────────────────────

export async function togglePriority(kotId: string) {
  const ctx = await getKitchenContext();
  if (!ctx) return { error: "Not authenticated" };
  const { supabase } = ctx;

  const { data: kot } = await supabase
    .from("kot_tickets")
    .select("is_priority")
    .eq("id", kotId)
    .single();

  if (!kot) return { error: "KOT not found" };

  const { error } = await supabase
    .from("kot_tickets")
    .update({ is_priority: !kot.is_priority })
    .eq("id", kotId);

  if (error) return { error: error.message };

  revalidatePath("/kitchen");
  return { success: true };
}
