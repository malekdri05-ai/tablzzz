"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function setupRestaurant(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Not authenticated" };
  }

  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const theme_color = formData.get("theme_color") as string || "#f59e0b";
  const default_language = formData.get("default_language") as string || "fr";
  const currency = formData.get("currency") as string || "DZD";
  const receipt_header = formData.get("receipt_header") as string;
  const receipt_footer = formData.get("receipt_footer") as string;

  // 1. Create the restaurant
  const { data: restaurant, error: restaurantError } = await supabase
    .from("restaurants")
    .insert({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.floor(Math.random() * 1000),
      address,
      theme_color,
      default_language,
      currency,
      receipt_header,
      receipt_footer,
      owner_id: user.id,
    })
    .select()
    .single();

  if (restaurantError) {
    return { error: restaurantError.message };
  }

  // 2. Create the owner user record
  const { error: userError } = await supabase
    .from("users")
    .insert({
      auth_id: user.id,
      restaurant_id: restaurant.id,
      email: user.email,
      name: user.user_metadata?.name || "Owner",
      role: "owner",
    });

  if (userError) {
    // Attempt rollback
    await supabase.from("restaurants").delete().eq("id", restaurant.id);
    return { error: userError.message };
  }

  revalidatePath("/", "layout");
  redirect("/admin");
}
