"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getStaff() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { data: null, error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id, role")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return { data: null, error: "No restaurant profile found" };
  if (profile.role !== "owner") return { data: null, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("restaurant_id", profile.restaurant_id)
    .order("created_at", { ascending: false });

  return { data, error: error?.message };
}

export async function inviteStaff(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id, role")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id || profile.role !== "owner") return { error: "Unauthorized" };

  const email = formData.get("email") as string;
  const name = formData.get("name") as string;
  const role = formData.get("role") as string;

  // In a real app, we would send an invite email via Supabase Auth Admin.
  // For the MVP, we can simulate creation by directly inserting a user, 
  // or just require the user to signup and then the owner updates their role.
  // We'll create a dummy user record that can be linked later, or use admin auth.
  
  // Note: Standard Supabase client cannot create auth users directly without admin keys.
  // So we'll just insert a dummy 'users' row and assume the user signs up with the same email.
  // A Postgres trigger or application logic will link auth_id later.

  const { error } = await supabase
    .from("users")
    .insert({
      restaurant_id: profile.restaurant_id,
      email,
      name,
      role,
      is_active: true
    });

  if (error) return { error: error.message };

  revalidatePath("/admin/staff");
  return { success: true };
}

export async function removeStaff(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };
  
  const { data: profile } = await supabase.from("users").select("role").eq("auth_id", user.id).single();
  if (profile?.role !== "owner") return { error: "Unauthorized" };

  const { error } = await supabase.from("users").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/staff");
  return { success: true };
}
