import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("*, restaurant:restaurants(*)")
    .eq("auth_id", user.id)
    .single();

  if (!profile?.restaurant) {
    redirect("/setup");
  }

  return (
    <div className="flex h-[100dvh] bg-muted/30 overflow-hidden">
      <Sidebar role={profile.role} restaurantName={profile.restaurant.name} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar user={profile} restaurant={profile.restaurant} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
