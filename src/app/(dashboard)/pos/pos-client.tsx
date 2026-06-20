"use client";

import { useState, useCallback, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Armchair, Plus, Minus, Trash, PaperPlaneTilt,
  Receipt, CookingPot, X, MagnifyingGlass,
  CheckCircle, Clock, Warning, Leaf, Flame,
  ArrowLeft, Tag, CurrencyDollar, Percent,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { usePosRealtime } from "./use-realtime";
import {
  createOrOpenOrder,
  addItemToOrder,
  removeItemFromOrder,
  updateItemQty,
  updateItemNotes,
  sendToKitchen,
  applyDiscount,
  holdOrder,
  requestBill,
  checkoutOrder,
  cancelOrder,
} from "@/app/actions/orders";

// ─── Types ────────────────────────────────────────────────────────────────────

type TableStatus = "free" | "occupied" | "on_hold" | "bill_requested";

type TableRow = {
  id: string;
  name: string;
  section: string;
  capacity: number;
  status: TableStatus;
  sort_order: number;
};

type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  notes: string | null;
  status: string;
};

type Order = {
  id: string;
  table_id: string;
  status: string;
  subtotal: number;
  discount_type: string | null;
  discount_value: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
  order_items: OrderItem[];
};

type MenuItem = {
  id: string;
  name: string;
  price: number;
  description: string | null;
  category_id: string;
  dietary_tag: string | null;
  image_url: string | null;
  is_available: boolean;
};

type Category = {
  id: string;
  name: string;
  sort_order: number;
};

type Restaurant = {
  taxRate: number;
  taxName: string;
  currency: string;
  restaurantId: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(amount: number, currency: string) {
  return `${currency} ${amount.toFixed(2)}`;
}

const tableStatusVariant: Record<TableStatus, "free" | "occupied" | "on_hold" | "bill_requested"> = {
  free: "free",
  occupied: "occupied",
  on_hold: "on_hold",
  bill_requested: "bill_requested",
};

const dietaryIcon = (tag: string | null) => {
  if (tag === "veg" || tag === "vegan") return <Leaf size={12} weight="fill" className="text-green-500" />;
  if (tag === "non_veg") return <Flame size={12} weight="fill" className="text-red-500" />;
  return null;
};

// ─── Component ────────────────────────────────────────────────────────────────

interface PosClientProps {
  initialTables: TableRow[];
  initialOrders: Order[];
  categories: Category[];
  menuItems: MenuItem[];
  restaurant: Restaurant;
}

export function PosClient({
  initialTables,
  initialOrders,
  categories,
  menuItems,
  restaurant,
}: PosClientProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // State
  const [tables, setTables] = useState<TableRow[]>(initialTables);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showCheckout, setShowCheckout] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [paymentMode, setPaymentMode] = useState("cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percent">("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesValue, setNotesValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Realtime refresh
  const refresh = useCallback(() => {
    startTransition(() => router.refresh());
  }, [router]);

  usePosRealtime({ restaurantId: restaurant.restaurantId, onUpdate: refresh });

  // Derived
  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;
  const activeOrder = orders.find((o) => o.id === activeOrderId) ?? null;

  const filteredMenu = menuItems.filter((item) => {
    const matchesCat = selectedCategory === "all" || item.category_id === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const pendingItemsCount = activeOrder?.order_items.filter(
    (i) => i.status === "pending"
  ).length ?? 0;

  // ─── Helpers ─────────────────────────────────────────────────────────────

  function showToast(msg: string, type: "success" | "error" = "success") {
    setToast({ msg, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }

  async function run<T>(
    fn: () => Promise<{ error?: string } & T>,
    successMsg?: string
  ) {
    setLoading(true);
    const result = await fn();
    setLoading(false);
    if (result.error) {
      showToast(result.error, "error");
    } else if (successMsg) {
      showToast(successMsg);
    }
    return result;
  }

  // ─── Table selection ──────────────────────────────────────────────────────

  async function handleSelectTable(table: TableRow) {
    setSelectedTableId(table.id);

    // Find existing order for this table
    const existing = orders.find((o) => o.table_id === table.id);
    if (existing) {
      setActiveOrderId(existing.id);
      return;
    }

    if (table.status === "free") {
      const result = await run(
        () => createOrOpenOrder(table.id),
        undefined
      ) as { data?: Order; error?: string };
      if (result.data) {
        setActiveOrderId(result.data.id);
        // Optimistically update table status
        setTables((prev) =>
          prev.map((t) => (t.id === table.id ? { ...t, status: "occupied" } : t))
        );
      }
    }
  }

  function handleDeselectTable() {
    setSelectedTableId(null);
    setActiveOrderId(null);
    setShowMenu(false);
  }

  // ─── Add item ─────────────────────────────────────────────────────────────

  async function handleAddItem(item: MenuItem) {
    if (!activeOrderId) return;
    await run(
      () => addItemToOrder(activeOrderId, item.id, 1),
      undefined
    );
  }

  // ─── Qty controls ─────────────────────────────────────────────────────────

  async function handleQty(orderItem: OrderItem, delta: number) {
    if (!activeOrderId) return;
    const newQty = orderItem.quantity + delta;
    await run(() => updateItemQty(orderItem.id, activeOrderId, newQty), undefined);
  }

  // ─── Remove item ──────────────────────────────────────────────────────────

  async function handleRemoveItem(orderItem: OrderItem) {
    if (!activeOrderId) return;
    await run(
      () => removeItemFromOrder(orderItem.id, activeOrderId),
      "Item removed"
    );
  }

  // ─── Notes ───────────────────────────────────────────────────────────────

  function openNotes(item: OrderItem) {
    setEditingNotes(item.id);
    setNotesValue(item.notes ?? "");
  }

  async function saveNotes() {
    if (!editingNotes) return;
    await run(() => updateItemNotes(editingNotes, notesValue), "Note saved");
    setEditingNotes(null);
  }

  // ─── Send to kitchen ──────────────────────────────────────────────────────

  async function handleSendToKitchen() {
    if (!activeOrderId) return;
    await run(() => sendToKitchen(activeOrderId), "Sent to kitchen! 🍳");
  }

  // ─── Discount ─────────────────────────────────────────────────────────────

  async function handleApplyDiscount() {
    if (!activeOrderId) return;
    const val = parseFloat(discountValue);
    if (isNaN(val) || val < 0) return;
    await run(
      () => applyDiscount(activeOrderId, val === 0 ? null : discountType, val),
      "Discount applied"
    );
    setShowDiscount(false);
    setDiscountValue("");
  }

  // ─── Hold ─────────────────────────────────────────────────────────────────

  async function handleHold() {
    if (!activeOrderId) return;
    await run(() => holdOrder(activeOrderId), "Order held");
    handleDeselectTable();
  }

  // ─── Request bill ─────────────────────────────────────────────────────────

  async function handleRequestBill() {
    if (!activeOrderId) return;
    await run(() => requestBill(activeOrderId), "Bill requested");
  }

  // ─── Checkout ─────────────────────────────────────────────────────────────

  async function handleCheckout() {
    if (!activeOrderId) return;
    const paid = amountPaid ? parseFloat(amountPaid) : undefined;
    await run(
      () => checkoutOrder(activeOrderId, paymentMode, paid),
      "✅ Order closed!"
    );
    setShowCheckout(false);
    setAmountPaid("");
    handleDeselectTable();
  }

  // ─── Cancel ──────────────────────────────────────────────────────────────

  async function handleCancel() {
    if (!activeOrderId) return;
    if (!confirm("Cancel this order? This cannot be undone.")) return;
    await run(() => cancelOrder(activeOrderId), "Order cancelled");
    handleDeselectTable();
  }

  // ─── Sections ─────────────────────────────────────────────────────────────

  const sections = Array.from(new Set(tables.map((t) => t.section)));

  const change =
    paymentMode === "cash" && amountPaid && activeOrder
      ? parseFloat(amountPaid) - activeOrder.total
      : null;

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full gap-4 -m-4 md:-m-8 p-4 md:p-6 overflow-hidden">

      {/* ── Left: Table Grid ───────────────────────────────────────────── */}
      <div
        className={cn(
          "flex flex-col gap-4 transition-all duration-300",
          selectedTableId ? "w-[380px] min-w-[340px] hidden lg:flex" : "flex-1"
        )}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">POS Terminal</h1>
            <p className="text-sm text-muted-foreground">
              {tables.filter((t) => t.status !== "free").length}/{tables.length} tables occupied
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 pr-1">
          {sections.map((section) => (
            <div key={section}>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 px-1">
                {section}
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {tables
                  .filter((t) => t.section === section)
                  .map((table) => (
                    <button
                      key={table.id}
                      onClick={() => handleSelectTable(table)}
                      className={cn(
                        "relative rounded-[1.5rem] border p-1 transition-all duration-300 hover:-translate-y-0.5 text-left group",
                        selectedTableId === table.id
                          ? "border-primary shadow-[0_4px_20px_0_rgba(245,158,11,0.3)]"
                          : "border-border shadow-diffusion hover:border-primary/40",
                        table.status === "bill_requested" && "animate-pulse-slow"
                      )}
                    >
                      <div
                        className={cn(
                          "rounded-[calc(1.5rem-0.25rem)] p-4 flex flex-col items-center gap-2 h-28 justify-center shadow-inner-core",
                          table.status === "free" && "bg-card",
                          table.status === "occupied" && "bg-amber-50 dark:bg-amber-950/20",
                          table.status === "on_hold" && "bg-blue-50 dark:bg-blue-950/20",
                          table.status === "bill_requested" && "bg-red-50 dark:bg-red-950/20"
                        )}
                      >
                        <Armchair
                          size={28}
                          weight="duotone"
                          className={cn(
                            "transition-colors",
                            table.status === "free" && "text-muted-foreground",
                            table.status === "occupied" && "text-amber-600",
                            table.status === "on_hold" && "text-blue-600",
                            table.status === "bill_requested" && "text-red-600"
                          )}
                        />
                        <span className="font-bold text-sm leading-none">{table.name}</span>
                        <Badge
                          variant={tableStatusVariant[table.status]}
                          pulse={table.status === "bill_requested" || table.status === "occupied"}
                        />
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}

          {tables.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Armchair size={48} className="text-muted-foreground mb-4" weight="duotone" />
              <p className="text-muted-foreground">No tables configured yet.</p>
              <p className="text-sm text-muted-foreground mt-1">Go to Admin → Tables to add tables.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Active Bill Panel ───────────────────────────────────── */}
      {selectedTableId && (
        <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">

          {/* Bill header */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleDeselectTable}
              className="lg:hidden h-10 w-10 rounded-2xl border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h2 className="text-xl font-semibold tracking-tight">
                {selectedTable?.name}
                <span className="text-muted-foreground font-normal text-base ml-2">— {selectedTable?.section}</span>
              </h2>
              <p className="text-sm text-muted-foreground">{selectedTable?.capacity} seats</p>
            </div>
            <Badge
              variant={tableStatusVariant[selectedTable?.status ?? "free"]}
              pulse={selectedTable?.status === "bill_requested" || selectedTable?.status === "occupied"}
            />
          </div>

          {/* Order items */}
          <div className="flex-1 rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion overflow-hidden flex flex-col">
            <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core flex-1 flex flex-col overflow-hidden">

              {/* Items list */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {!activeOrder || activeOrder.order_items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <CookingPot size={40} weight="duotone" className="text-muted-foreground mb-3" />
                    <p className="text-muted-foreground font-medium">No items yet</p>
                    <p className="text-sm text-muted-foreground mt-1">Tap "Add Items" to start the order</p>
                  </div>
                ) : (
                  activeOrder.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-start gap-3 rounded-2xl p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{item.item_name}</span>
                          <span className={cn(
                            "text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full",
                            item.status === "pending" && "bg-zinc-100 text-zinc-500",
                            item.status === "sent_to_kitchen" && "bg-blue-100 text-blue-600",
                            item.status === "in_progress" && "bg-amber-100 text-amber-600",
                            item.status === "ready" && "bg-green-100 text-green-600",
                            item.status === "served" && "bg-zinc-100 text-zinc-400",
                          )}>
                            {item.status === "pending" ? "New" :
                             item.status === "sent_to_kitchen" ? "Kitchen" :
                             item.status === "in_progress" ? "Cooking" :
                             item.status === "ready" ? "Ready" : "Served"}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-muted-foreground mt-0.5 italic">"{item.notes}"</p>
                        )}
                        <button
                          onClick={() => openNotes(item)}
                          className="text-xs text-primary/70 hover:text-primary mt-0.5 transition-colors"
                        >
                          {item.notes ? "Edit note" : "+ Add note"}
                        </button>
                      </div>

                      {/* Qty controls */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleQty(item, -1)}
                          disabled={loading}
                          className="h-7 w-7 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-red-100 hover:text-red-600 transition-all disabled:opacity-40"
                        >
                          <Minus size={14} weight="bold" />
                        </button>
                        <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                        <button
                          onClick={() => handleQty(item, 1)}
                          disabled={loading}
                          className="h-7 w-7 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-green-100 hover:text-green-600 transition-all disabled:opacity-40"
                        >
                          <Plus size={14} weight="bold" />
                        </button>
                      </div>

                      {/* Price + delete */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="font-semibold text-sm">
                          {fmt(item.quantity * item.unit_price, restaurant.currency)}
                        </span>
                        <button
                          onClick={() => handleRemoveItem(item)}
                          disabled={loading}
                          className="h-6 w-6 rounded-lg flex items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-red-600 hover:bg-red-100 transition-all"
                        >
                          <Trash size={13} weight="bold" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Totals */}
              {activeOrder && activeOrder.order_items.length > 0 && (
                <div className="border-t border-border px-5 py-4 space-y-1.5">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{fmt(activeOrder.subtotal, restaurant.currency)}</span>
                  </div>
                  {activeOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>
                        Discount ({activeOrder.discount_type === "percent"
                          ? `${activeOrder.discount_value}%`
                          : activeOrder.discount_value})
                      </span>
                      <span>− {fmt(activeOrder.discount_amount, restaurant.currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{restaurant.taxName} ({restaurant.taxRate}%)</span>
                    <span>{fmt(activeOrder.tax_amount, restaurant.currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-1 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">{fmt(activeOrder.total, restaurant.currency)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => setShowMenu(true)}
              disabled={loading}
            >
              <Plus weight="bold" size={16} /> Add Items
            </Button>

            <Button
              className="gap-2"
              onClick={handleSendToKitchen}
              disabled={loading || pendingItemsCount === 0}
            >
              <PaperPlaneTilt weight="bold" size={16} />
              Send to Kitchen
              {pendingItemsCount > 0 && (
                <span className="ml-1 bg-white/20 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                  {pendingItemsCount}
                </span>
              )}
            </Button>

            <Button
              variant="outline"
              className="gap-2"
              onClick={() => setShowDiscount(true)}
              disabled={loading || !activeOrder || activeOrder.order_items.length === 0}
            >
              <Tag weight="bold" size={16} /> Discount
            </Button>

            <Button
              variant="outline"
              className="gap-2"
              onClick={handleHold}
              disabled={loading || !activeOrder}
            >
              <Clock weight="bold" size={16} /> Hold
            </Button>

            <Button
              variant="outline"
              className="gap-2 col-span-2 border-amber-200 text-amber-700 hover:bg-amber-50"
              onClick={handleRequestBill}
              disabled={loading || !activeOrder || activeOrder.order_items.length === 0}
            >
              <Warning weight="bold" size={16} /> Request Bill
            </Button>

            <Button
              className="gap-2 col-span-2 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => setShowCheckout(true)}
              disabled={loading || !activeOrder || activeOrder.order_items.length === 0}
            >
              <CheckCircle weight="bold" size={18} /> Checkout
            </Button>

            <Button
              variant="ghost"
              className="gap-2 col-span-2 text-red-500 hover:bg-red-50 hover:text-red-600"
              onClick={handleCancel}
              disabled={loading || !activeOrder}
            >
              <X weight="bold" size={16} /> Cancel Order
            </Button>
          </div>
        </div>
      )}

      {/* ── Menu Drawer ────────────────────────────────────────────────── */}
      {showMenu && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setShowMenu(false)}
          />
          <div className="relative ml-auto w-full max-w-md h-full bg-card border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="text-lg font-semibold">Add Items</h3>
              <button
                onClick={() => setShowMenu(false)}
                className="h-9 w-9 rounded-2xl border border-border flex items-center justify-center hover:bg-muted transition-all"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Search */}
            <div className="px-4 pt-4 pb-2">
              <div className="relative">
                <MagnifyingGlass size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search items…"
                  className="pl-9"
                />
              </div>
            </div>

            {/* Category tabs */}
            <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-none">
              <button
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200",
                  selectedCategory === "all"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200",
                    selectedCategory === cat.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Items grid */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 grid grid-cols-2 gap-3 content-start mt-2">
              {filteredMenu.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleAddItem(item)}
                  disabled={loading}
                  className="group relative rounded-2xl border border-border bg-card p-4 text-left hover:border-primary/50 hover:shadow-md transition-all duration-200 disabled:opacity-50"
                >
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <span className="font-semibold text-sm leading-snug line-clamp-2">{item.name}</span>
                    {dietaryIcon(item.dietary_tag)}
                  </div>
                  {item.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{item.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-bold text-primary text-sm">
                      {fmt(item.price, restaurant.currency)}
                    </span>
                    <span className="h-6 w-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                      <Plus size={14} weight="bold" />
                    </span>
                  </div>
                </button>
              ))}
              {filteredMenu.length === 0 && (
                <div className="col-span-2 text-center py-12 text-muted-foreground text-sm">
                  No items found
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Item Notes Modal ───────────────────────────────────────────── */}
      <Modal
        open={editingNotes !== null}
        onClose={() => setEditingNotes(null)}
        title="Order Note"
        size="sm"
      >
        <div className="space-y-4">
          <Textarea
            value={notesValue}
            onChange={(e) => setNotesValue(e.target.value)}
            placeholder="e.g. No onions, extra spicy…"
            className="min-h-[100px]"
            autoFocus
          />
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setEditingNotes(null)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={saveNotes} disabled={loading}>
              Save Note
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Discount Modal ─────────────────────────────────────────────── */}
      <Modal
        open={showDiscount}
        onClose={() => setShowDiscount(false)}
        title="Apply Discount"
        size="sm"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDiscountType("percent")}
              className={cn(
                "flex items-center justify-center gap-2 p-3 rounded-2xl border font-medium text-sm transition-all",
                discountType === "percent"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40"
              )}
            >
              <Percent size={16} /> Percentage
            </button>
            <button
              onClick={() => setDiscountType("flat")}
              className={cn(
                "flex items-center justify-center gap-2 p-3 rounded-2xl border font-medium text-sm transition-all",
                discountType === "flat"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40"
              )}
            >
              <CurrencyDollar size={16} /> Flat Amount
            </button>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium ml-1">
              {discountType === "percent" ? "Percentage (%)" : `Amount (${restaurant.currency})`}
            </label>
            <Input
              type="number"
              min="0"
              max={discountType === "percent" ? "100" : undefined}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder={discountType === "percent" ? "e.g. 10" : "e.g. 500"}
              autoFocus
            />
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => {
              setShowDiscount(false);
              setDiscountValue("");
            }}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleApplyDiscount}
              disabled={loading || !discountValue}
            >
              Apply
            </Button>
          </div>
          {(activeOrder?.discount_amount ?? 0) > 0 && (
            <button
              onClick={() => {
                if (activeOrderId) applyDiscount(activeOrderId, null, 0);
                setShowDiscount(false);
              }}
              className="w-full text-sm text-red-500 hover:text-red-600 text-center py-1"
            >
              Remove discount
            </button>
          )}
        </div>
      </Modal>

      {/* ── Checkout Modal ─────────────────────────────────────────────── */}
      <Modal
        open={showCheckout}
        onClose={() => setShowCheckout(false)}
        title="Checkout"
        size="md"
      >
        {activeOrder && (
          <div className="space-y-5">
            {/* Receipt preview */}
            <div className="rounded-2xl bg-muted/50 p-4 space-y-2 text-sm">
              <div className="font-semibold text-base mb-3">Order Summary</div>
              {activeOrder.order_items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {item.item_name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {fmt(item.quantity * item.unit_price, restaurant.currency)}
                  </span>
                </div>
              ))}
              <div className="border-t border-border pt-2 mt-2 space-y-1">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{fmt(activeOrder.subtotal, restaurant.currency)}</span>
                </div>
                {activeOrder.discount_amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>− {fmt(activeOrder.discount_amount, restaurant.currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>{restaurant.taxName}</span>
                  <span>{fmt(activeOrder.tax_amount, restaurant.currency)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-1 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">{fmt(activeOrder.total, restaurant.currency)}</span>
                </div>
              </div>
            </div>

            {/* Payment mode */}
            <div>
              <label className="text-sm font-medium mb-2 block ml-1">Payment Method</label>
              <Select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <option value="cash">💵 Cash</option>
                <option value="card">💳 Card</option>
                <option value="upi">📱 UPI / Mobile</option>
              </Select>
            </div>

            {/* Cash amount input */}
            {paymentMode === "cash" && (
              <div>
                <label className="text-sm font-medium mb-2 block ml-1">
                  Amount Received ({restaurant.currency})
                </label>
                <Input
                  type="number"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder={`Enter amount received…`}
                  autoFocus
                />
                {change !== null && change >= 0 && (
                  <div className="mt-2 rounded-2xl bg-green-50 border border-green-200 p-3 flex justify-between items-center">
                    <span className="text-sm font-medium text-green-700">Change Due</span>
                    <span className="text-lg font-bold text-green-700">
                      {fmt(change, restaurant.currency)}
                    </span>
                  </div>
                )}
                {change !== null && change < 0 && (
                  <p className="text-xs text-red-500 mt-2 ml-1">
                    Amount is less than total by {fmt(Math.abs(change), restaurant.currency)}
                  </p>
                )}
              </div>
            )}

            {/* Confirm button */}
            <Button
              className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white py-6 text-base"
              onClick={handleCheckout}
              disabled={
                loading ||
                (paymentMode === "cash" && amountPaid !== "" && change !== null && change < 0)
              }
            >
              <Receipt weight="bold" size={20} />
              Confirm Payment
            </Button>
          </div>
        )}
      </Modal>

      {/* ── Toast ──────────────────────────────────────────────────────── */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-[100] px-4 py-3 rounded-2xl text-sm font-medium shadow-lg animate-in slide-in-from-bottom-4 duration-300",
            toast.type === "success" && "bg-green-600 text-white",
            toast.type === "error" && "bg-red-600 text-white"
          )}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
