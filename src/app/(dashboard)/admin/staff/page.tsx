import { getStaff } from "@/app/actions/staff";
import { StaffClient } from "./staff-client";

export default async function StaffPage() {
  const { data: staff, error } = await getStaff();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter">Staff Management</h1>
          <p className="text-muted-foreground">Manage your team and their access levels.</p>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100">
          Failed to load staff: {error}
        </div>
      ) : (
        <StaffClient initialStaff={staff || []} />
      )}
    </div>
  );
}
