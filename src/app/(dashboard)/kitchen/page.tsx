import { getKitchenOrders } from "@/app/actions/kitchen";
import { createClient } from "@/lib/supabase/server";
import { KitchenClient } from "./kitchen-client";

export default async function KitchenPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("restaurant_id, restaurants(name, currency)")
    .eq("auth_id", user.id)
    .single();

  const { data: kots, error } = await getKitchenOrders();

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">Error loading KDS</h2>
          <p className="text-muted-foreground mt-2">{error}</p>
        </div>
      </div>
    );
  }

  const restaurant = Array.isArray(profile?.restaurants)
    ? profile.restaurants[0]
    : profile?.restaurants;

  return (
    <KitchenClient
      initialKots={kots ?? []}
      restaurantId={profile?.restaurant_id ?? ""}
      restaurantName={restaurant?.name ?? "Kitchen"}
    />
  );
}
