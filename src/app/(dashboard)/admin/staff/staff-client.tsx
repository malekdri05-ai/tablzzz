"use client";

import { useState } from "react";
import { inviteStaff, removeStaff } from "@/app/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash, UserCircle, CircleDashed } from "@phosphor-icons/react";

type Staff = {
  id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export function StaffClient({ initialStaff }: { initialStaff: Staff[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleInvite(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await inviteStaff(formData);
    if (result.error) setError(result.error);
    else setIsAdding(false);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (confirm("Remove this staff member?")) {
      await removeStaff(id);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus weight="bold" /> Invite Staff
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion animate-in fade-in zoom-in-95 duration-200">
          <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-6">
            <h3 className="text-xl font-semibold mb-4">Invite New Staff</h3>
            <form action={handleInvite} className="grid sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Name</label>
                <Input name="name" placeholder="John Doe" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Email</label>
                <Input name="email" type="email" placeholder="john@restaurant.com" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Role</label>
                <select
                  name="role"
                  className="flex h-12 w-full rounded-2xl border border-border bg-card px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core"
                >
                  <option value="waiter">Waiter</option>
                  <option value="cashier">Cashier</option>
                  <option value="kitchen">Kitchen Staff</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <div className="flex gap-2 h-12">
                <Button type="button" variant="ghost" onClick={() => setIsAdding(false)} disabled={loading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Inviting..." : "Invite"}
                </Button>
              </div>
            </form>
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
          </div>
        </div>
      )}

      {initialStaff.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-[2rem] border border-border shadow-diffusion">
          <CircleDashed size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No staff found</h3>
          <p className="text-muted-foreground mt-1">Start by inviting your team.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {initialStaff.map(member => (
            <div key={member.id} className="group relative rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion hover:-translate-y-1 transition-all duration-300">
              <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-5 flex items-center gap-4">
                <UserCircle size={48} weight="duotone" className="text-primary opacity-80" />
                <div>
                  <h4 className="font-semibold text-lg leading-none">{member.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{member.email}</p>
                  <span className="inline-block mt-2 px-2 py-1 bg-muted rounded-md text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {member.role}
                  </span>
                </div>
              </div>
              {member.role !== "owner" && (
                <button 
                  onClick={() => handleDelete(member.id)}
                  className="absolute -top-2 -right-2 bg-red-100 text-red-600 h-8 w-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm hover:bg-red-600 hover:text-white"
                >
                  <Trash size={16} weight="bold" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
