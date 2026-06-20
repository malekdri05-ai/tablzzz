import { getTables } from "@/app/actions/tables";
import { TableClient } from "./table-client";

export default async function TablesPage() {
  const { data: tables, error } = await getTables();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter">Table Management</h1>
          <p className="text-muted-foreground">Manage your restaurant layout and seating capacity.</p>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100">
          Failed to load tables: {error}
        </div>
      ) : (
        <TableClient initialTables={tables || []} />
      )}
    </div>
  );
}
