"use client";

import { useState } from "react";
import { createCategory, createMenuItem, deleteMenuItem } from "@/app/actions/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash, Image as ImageIcon, CheckCircle, CircleDashed } from "@phosphor-icons/react";
import Image from "next/image";

type Category = { id: string; name: string; sort_order: number };
type MenuItem = { 
  id: string; 
  category_id: string; 
  name: string; 
  description: string; 
  price: number; 
  image_url: string | null;
  dietary_tag: string | null;
  is_available: boolean;
};

export function MenuClient({ initialCategories, initialItems }: { initialCategories: Category[], initialItems: MenuItem[] }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(initialCategories[0]?.id || null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  
  const [loadingCat, setLoadingCat] = useState(false);
  const [loadingItem, setLoadingItem] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddCategory(formData: FormData) {
    setLoadingCat(true);
    setError(null);
    const result = await createCategory(formData);
    if (result.error) setError(result.error);
    else setIsAddingCategory(false);
    setLoadingCat(false);
  }

  async function handleAddItem(formData: FormData) {
    setLoadingItem(true);
    setError(null);
    const result = await createMenuItem(formData);
    if (result.error) setError(result.error);
    else setIsAddingItem(false);
    setLoadingItem(false);
  }

  async function handleDeleteItem(id: string) {
    if (confirm("Delete this menu item?")) {
      await deleteMenuItem(id);
    }
  }

  const filteredItems = initialItems.filter(item => item.category_id === activeCategory);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar: Categories */}
      <div className="w-full lg:w-64 flex-shrink-0 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">Categories</h3>
          <Button variant="ghost" size="icon" onClick={() => setIsAddingCategory(true)}>
            <Plus size={20} />
          </Button>
        </div>

        {isAddingCategory && (
          <div className="rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion animate-in fade-in slide-in-from-top-2">
            <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-4">
              <form action={handleAddCategory} className="space-y-3">
                <Input name="name" placeholder="New Category" required autoFocus />
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingCategory(false)} className="flex-1">Cancel</Button>
                  <Button type="submit" size="sm" disabled={loadingCat} className="flex-1">Save</Button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {initialCategories.length === 0 && !isAddingCategory && (
            <div className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-2xl border border-border text-center">
              No categories yet
            </div>
          )}
          {initialCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 border ${
                activeCategory === cat.id 
                  ? "bg-primary text-white border-transparent shadow-[0_4px_14px_0_rgba(245,158,11,0.39)]" 
                  : "bg-card border-border hover:bg-muted text-foreground"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Items */}
      <div className="flex-1 space-y-6">
        {activeCategory ? (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold tracking-tight">Items</h3>
              {!isAddingItem && (
                <Button onClick={() => setIsAddingItem(true)} className="gap-2">
                  <Plus weight="bold" /> Add Item
                </Button>
              )}
            </div>

            {isAddingItem && (
              <div className="rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion animate-in fade-in zoom-in-95 duration-200">
                <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-6">
                  <h3 className="text-lg font-semibold mb-4">New Menu Item</h3>
                  <form action={handleAddItem} className="space-y-4">
                    <input type="hidden" name="category_id" value={activeCategory} />
                    <input type="hidden" name="is_available" value="true" />
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium ml-1">Name</label>
                        <Input name="name" placeholder="Double Cheeseburger" required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium ml-1">Price</label>
                        <Input name="price" type="number" step="0.01" placeholder="950" required />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Description</label>
                      <Input name="description" placeholder="Short description of the item" />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium ml-1">Dietary Tag</label>
                        <select
                          name="dietary_tag"
                          className="flex h-12 w-full rounded-2xl border border-border bg-card px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core"
                        >
                          <option value="">None</option>
                          <option value="veg">Vegetarian</option>
                          <option value="vegan">Vegan</option>
                          <option value="non_veg">Non-Veg</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium ml-1">Photo</label>
                        <Input name="image" type="file" accept="image/*" />
                      </div>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                      <Button type="button" variant="ghost" onClick={() => setIsAddingItem(false)} disabled={loadingItem}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={loadingItem}>
                        {loadingItem ? "Saving..." : "Save Item"}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {filteredItems.length === 0 && !isAddingItem ? (
              <div className="text-center py-24 bg-card rounded-[2rem] border border-border shadow-diffusion">
                <CircleDashed size={48} className="mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">No items</h3>
                <p className="text-muted-foreground mt-1">Add items to this category.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredItems.map(item => (
                  <div key={item.id} className="group relative rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion hover:-translate-y-1 transition-all duration-300 flex">
                    <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core flex w-full overflow-hidden">
                      {item.image_url ? (
                        <div className="w-24 h-full flex-shrink-0 relative bg-muted">
                          <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-24 h-full flex-shrink-0 bg-muted/50 flex items-center justify-center text-muted-foreground">
                          <ImageIcon size={24} />
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-center">
                        <h4 className="font-semibold text-base leading-tight mb-1">{item.name}</h4>
                        <p className="text-sm text-primary font-bold">{item.price}</p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.description}</p>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteItem(item.id)}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-600 h-8 w-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm hover:bg-red-600 hover:text-white"
                    >
                      <Trash size={16} weight="bold" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm border border-dashed border-border rounded-[2rem] p-8">
            Select or create a category to view items
          </div>
        )}
      </div>
    </div>
  );
}
