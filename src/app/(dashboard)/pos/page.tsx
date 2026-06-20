import { getPosData } from "@/app/actions/orders";
import { PosClient } from "./pos-client";

export default async function PosPage() {
  const data = await getPosData();

  if (data.error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">Error loading POS</h2>
          <p className="text-muted-foreground mt-2">{data.error}</p>
        </div>
      </div>
    );
  }

  return (
    <PosClient
      initialTables={data.tables}
      initialOrders={data.orders}
      categories={data.categories}
      menuItems={data.menu}
      restaurant={data.restaurant!}
    />
  );
}
