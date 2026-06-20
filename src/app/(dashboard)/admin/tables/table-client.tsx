"use client";

import { useState } from "react";
import { createTable, deleteTable } from "@/app/actions/tables";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash, Armchair, CircleDashed } from "@phosphor-icons/react";

type Table = {
  id: string;
  name: string;
  section: string;
  capacity: number;
  status: string;
};

export function TableClient({ initialTables }: { initialTables: Table[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Group tables by section
  const sections = Array.from(new Set(initialTables.map(t => t.section)));

  async function handleAdd(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await createTable(formData);
    if (result.error) {
      setError(result.error);
    } else {
      setIsAdding(false);
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this table?")) {
      await deleteTable(id);
    }
  }

  return (
    <div className="space-y-8">
      {/* Action Bar */}
      <div className="flex justify-end">
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus weight="bold" /> Add Table
          </Button>
        )}
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion animate-in fade-in zoom-in-95 duration-200">
          <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-6">
            <h3 className="text-xl font-semibold mb-4">New Table</h3>
            <form action={handleAdd} className="grid sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Table Name</label>
                <Input name="name" placeholder="e.g. T1" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Section</label>
                <Input name="section" placeholder="e.g. Terrace" defaultValue="Main" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium ml-1">Capacity</label>
                <Input name="capacity" type="number" min="1" defaultValue="4" required />
              </div>
              <div className="flex gap-2 h-12">
                <Button type="button" variant="ghost" onClick={() => setIsAdding(false)} disabled={loading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
          </div>
        </div>
      )}

      {/* Grid */}
      {initialTables.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-[2rem] border border-border shadow-diffusion">
          <CircleDashed size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No tables found</h3>
          <p className="text-muted-foreground mt-1">Start by adding your first table.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {sections.map(section => (
            <div key={section}>
              <h2 className="text-lg font-semibold tracking-tight mb-4 px-2">{section}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {initialTables.filter(t => t.section === section).map(table => (
                  <div key={table.id} className="group relative rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion hover:-translate-y-1 transition-all duration-300">
                    <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-5 flex flex-col items-center justify-center text-center h-32">
                      <Armchair size={32} weight="duotone" className="text-primary mb-2 opacity-80" />
                      <span className="font-bold text-lg">{table.name}</span>
                      <span className="text-xs text-muted-foreground mt-1">{table.capacity} Seats</span>
                    </div>
                    <button 
                      onClick={() => handleDelete(table.id)}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-600 h-8 w-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm hover:bg-red-600 hover:text-white"
                    >
                      <Trash size={16} weight="bold" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
