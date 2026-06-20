"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getMenuData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { categories: [], items: [], error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant_id) return { categories: [], items: [], error: "No restaurant profile found" };

  const [categoriesRes, itemsRes] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("restaurant_id", profile.restaurant_id).order("sort_order", { ascending: true }),
    supabase.from("menu_items").select("*").eq("restaurant_id", profile.restaurant_id).order("sort_order", { ascending: true }),
  ]);

  return {
    categories: categoriesRes.data || [],
    items: itemsRes.data || [],
    error: categoriesRes.error?.message || itemsRes.error?.message,
    restaurant_id: profile.restaurant_id
  };
}

export async function createCategory(formData: FormData) {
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

  const { error } = await supabase
    .from("menu_categories")
    .insert({
      restaurant_id: profile.restaurant_id,
      name,
    });

  if (error) return { error: error.message };

  revalidatePath("/admin/menu");
  return { success: true };
}

export async function createMenuItem(formData: FormData) {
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
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category_id = formData.get("category_id") as string;
  const dietary_tag = formData.get("dietary_tag") as string;
  const is_available = formData.get("is_available") === "true";
  
  // Handle image upload
  const image = formData.get("image") as File;
  let image_url = null;

  if (image && image.size > 0) {
    const fileExt = image.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${profile.restaurant_id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("menu-images")
      .upload(filePath, image);

    if (uploadError) {
      return { error: `Image upload failed: ${uploadError.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from("menu-images")
      .getPublicUrl(filePath);
      
    image_url = publicUrlData.publicUrl;
  }

  const { error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: profile.restaurant_id,
      category_id,
      name,
      description,
      price,
      dietary_tag: dietary_tag || null,
      is_available,
      image_url,
    });

  if (error) return { error: error.message };

  revalidatePath("/admin/menu");
  return { success: true };
}

export async function deleteMenuItem(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("menu_items").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/menu");
  return { success: true };
}
