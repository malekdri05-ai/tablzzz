import { getMenuData } from "@/app/actions/menu";
import { MenuClient } from "./menu-client";

export default async function MenuPage() {
  const { categories, items, error } = await getMenuData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter">Menu Management</h1>
          <p className="text-muted-foreground">Manage your categories and menu items.</p>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100">
          Failed to load menu: {error}
        </div>
      ) : (
        <MenuClient initialCategories={categories || []} initialItems={items || []} />
      )}
    </div>
  );
}
