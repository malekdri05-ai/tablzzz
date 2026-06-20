"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getTables() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { data: null, error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return { data: null, error: "No restaurant profile found" };

  const { data, error } = await supabase
    .from("tables")
    .select("*")
    .eq("restaurant_id", profile.restaurant_id)
    .order("section", { ascending: true })
    .order("sort_order", { ascending: true });

  return { data, error: error?.message };
}

export async function createTable(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return { error: "No restaurant profile found" };

  const name = formData.get("name") as string;
  const section = formData.get("section") as string || "Main";
  const capacity = parseInt(formData.get("capacity") as string) || 4;

  const { error } = await supabase
    .from("tables")
    .insert({
      restaurant_id: profile.restaurant_id,
      name,
      section,
      capacity,
    });

  if (error) return { error: error.message };

  revalidatePath("/admin/tables");
  return { success: true };
}

export async function deleteTable(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("tables")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/tables");
  return { success: true };
}
