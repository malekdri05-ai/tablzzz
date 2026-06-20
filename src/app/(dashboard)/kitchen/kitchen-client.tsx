"use client";

import { useState, useCallback, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Flame, Clock, CheckCircle, ChefHat,
  ArrowsClockwise, SpeakerHigh, SpeakerSlash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useKitchenRealtime } from "./use-kitchen-realtime";
import {
  updateKotStatus,
  updateKotItemStatus,
  togglePriority,
} from "@/app/actions/kitchen";

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemStatus = "pending" | "sent_to_kitchen" | "in_progress" | "ready" | "served";

type KotOrderItem = {
  id: string;
  item_name: string;
  quantity: number;
  notes: string | null;
  status: ItemStatus;
};

type KotItem = {
  id: string;
  order_item_id: string;
  order_items: KotOrderItem;
};

type Kot = {
  id: string;
  status: "pending" | "in_progress" | "completed";
  is_priority: boolean;
  created_at: string;
  completed_at: string | null;
  tables: { name: string; section: string } | null;
  orders: { customer_name: string | null } | null;
  kot_items: KotItem[];
};

// ─── Time Elapsed ─────────────────────────────────────────────────────────────

function useElapsed(createdAt: string) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const calc = () => {
      const diff = Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000);
      setElapsed(diff);
    };
    calc();
    const interval = setInterval(calc, 10000); // update every 10s
    return () => clearInterval(interval);
  }, [createdAt]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  return { mins, secs, elapsed };
}

// ─── Web Audio chime ──────────────────────────────────────────────────────────

function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // silently fail if audio not supported
  }
}

// ─── KOT Card ─────────────────────────────────────────────────────────────────

function KotCard({
  kot,
  onStatusChange,
  onItemStatusChange,
  onPriorityToggle,
  loading,
}: {
  kot: Kot;
  onStatusChange: (id: string, status: "in_progress" | "completed") => Promise<void>;
  onItemStatusChange: (orderItemId: string, status: "in_progress" | "ready") => Promise<void>;
  onPriorityToggle: (id: string) => Promise<void>;
  loading: boolean;
}) {
  const { mins, elapsed } = useElapsed(kot.created_at);
  const [bumping, setBumping] = useState(false);

  const timeColor =
    elapsed < 600 ? "text-green-600 bg-green-50" :
    elapsed < 1200 ? "text-amber-600 bg-amber-50" :
    "text-red-600 bg-red-50 animate-pulse";

  async function handleBump() {
    setBumping(true);
    await onStatusChange(kot.id, "completed");
  }

  const nextItemStatus = (s: ItemStatus): "in_progress" | "ready" | null => {
    if (s === "pending" || s === "sent_to_kitchen") return "in_progress";
    if (s === "in_progress") return "ready";
    return null;
  };

  const allReady = kot.kot_items.every(
    (ki) => ki.order_items.status === "ready" || ki.order_items.status === "served"
  );

  return (
    <div
      className={cn(
        "flex flex-col rounded-[2rem] border bg-card transition-all duration-500",
        bumping && "scale-95 opacity-0",
        kot.is_priority
          ? "border-red-400 shadow-[0_0_24px_0_rgba(239,68,68,0.25)]"
          : "border-border shadow-diffusion",
        allReady && "border-green-400 shadow-[0_0_20px_0_rgba(34,197,94,0.2)]"
      )}
    >
      {/* Card header */}
      <div
        className={cn(
          "flex items-center justify-between px-5 py-4 rounded-t-[calc(2rem-1px)] border-b border-border",
          kot.is_priority ? "bg-red-50 dark:bg-red-950/20" : "bg-muted/30"
        )}
      >
        <div className="flex items-center gap-2">
          {kot.is_priority && (
            <Flame size={18} weight="fill" className="text-red-500 animate-pulse" />
          )}
          <div>
            <span className="font-bold text-lg leading-none">
              {kot.tables?.name ?? "—"}
            </span>
            {kot.tables?.section && (
              <span className="text-xs text-muted-foreground ml-2">{kot.tables.section}</span>
            )}
          </div>
          {kot.status === "in_progress" && (
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
              Cooking
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Time elapsed */}
          <span className={cn("text-xs font-bold px-2 py-1 rounded-xl flex items-center gap-1", timeColor)}>
            <Clock size={12} weight="bold" />
            {mins}m{elapsed < 60 ? "" : ""}
          </span>

          {/* Priority toggle */}
          <button
            onClick={() => onPriorityToggle(kot.id)}
            disabled={loading}
            title={kot.is_priority ? "Remove priority" : "Mark as priority"}
            className={cn(
              "h-8 w-8 rounded-xl flex items-center justify-center transition-all duration-200",
              kot.is_priority
                ? "bg-red-100 text-red-600 hover:bg-red-200"
                : "bg-muted text-muted-foreground hover:bg-red-100 hover:text-red-500"
            )}
          >
            <Flame size={16} weight={kot.is_priority ? "fill" : "regular"} />
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 p-4 space-y-2">
        {kot.kot_items.map((ki) => {
          const item = ki.order_items;
          const next = nextItemStatus(item.status);
          return (
            <div
              key={ki.id}
              className={cn(
                "flex items-start gap-3 rounded-2xl p-3 transition-all duration-300",
                item.status === "ready" || item.status === "served"
                  ? "bg-green-50 dark:bg-green-950/20"
                  : item.status === "in_progress"
                  ? "bg-amber-50 dark:bg-amber-950/20"
                  : "bg-muted/40"
              )}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-lg leading-none text-foreground">
                    ×{item.quantity}
                  </span>
                  <span className="font-semibold text-sm truncate">{item.item_name}</span>
                </div>
                {item.notes && (
                  <p className="text-xs text-muted-foreground mt-1 italic">
                    📝 {item.notes}
                  </p>
                )}
              </div>

              {/* Item status button */}
              {next && (
                <button
                  onClick={() => onItemStatusChange(item.id, next)}
                  disabled={loading}
                  className={cn(
                    "shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-200 disabled:opacity-50",
                    item.status === "pending" || item.status === "sent_to_kitchen"
                      ? "bg-amber-500 text-white hover:bg-amber-600"
                      : "bg-green-500 text-white hover:bg-green-600"
                  )}
                >
                  {next === "in_progress" ? "Start" : "Ready"}
                </button>
              )}

              {(item.status === "ready" || item.status === "served") && (
                <div className="shrink-0 h-8 w-8 rounded-xl bg-green-100 flex items-center justify-center">
                  <CheckCircle size={18} weight="fill" className="text-green-600" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bump button */}
      <div className="px-4 pb-4">
        <button
          onClick={handleBump}
          disabled={loading || bumping}
          className={cn(
            "w-full py-3 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-2",
            allReady
              ? "bg-green-600 text-white hover:bg-green-700 shadow-[0_4px_14px_0_rgba(34,197,94,0.4)]"
              : "bg-muted text-muted-foreground hover:bg-green-50 hover:text-green-700 hover:border-green-300 border border-border"
          )}
        >
          <CheckCircle size={18} weight="bold" />
          {allReady ? "Bump — All Done!" : "Mark Complete"}
        </button>
      </div>
    </div>
  );
}

// ─── Main KDS Client ──────────────────────────────────────────────────────────

interface KitchenClientProps {
  initialKots: Kot[];
  restaurantId: string;
  restaurantName: string;
}

export function KitchenClient({ initialKots, restaurantId, restaurantName }: KitchenClientProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [kots, setKots] = useState<Kot[]>(initialKots);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [time, setTime] = useState(new Date());
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Realtime
  const refresh = useCallback(() => {
    startTransition(() => router.refresh());
  }, [router]);

  const handleNewOrder = useCallback(() => {
    if (soundEnabledRef.current) playChime();
    refresh();
  }, [refresh]);

  useKitchenRealtime({
    restaurantId,
    onNewOrder: handleNewOrder,
    onUpdate: refresh,
  });

  // ─── Handlers ──────────────────────────────────────────────────────────────

  async function handleStatusChange(kotId: string, status: "in_progress" | "completed") {
    setLoading(true);
    await updateKotStatus(kotId, status);
    if (status === "completed") {
      // Animate out then remove
      setTimeout(() => {
        setKots((prev) => prev.filter((k) => k.id !== kotId));
        refresh();
      }, 500);
    } else {
      setKots((prev) =>
        prev.map((k) => (k.id === kotId ? { ...k, status } : k))
      );
    }
    setLoading(false);
  }

  async function handleItemStatusChange(orderItemId: string, status: "in_progress" | "ready") {
    setLoading(true);
    await updateKotItemStatus(orderItemId, status);
    setKots((prev) =>
      prev.map((kot) => ({
        ...kot,
        kot_items: kot.kot_items.map((ki) =>
          ki.order_item_id === orderItemId
            ? { ...ki, order_items: { ...ki.order_items, status } }
            : ki
        ),
      }))
    );
    setLoading(false);
  }

  async function handlePriorityToggle(kotId: string) {
    setLoading(true);
    await togglePriority(kotId);
    setKots((prev) =>
      prev.map((k) => (k.id === kotId ? { ...k, is_priority: !k.is_priority } : k))
    );
    setLoading(false);
  }

  // Sort: priority first → oldest first
  const sortedKots = [...kots].sort((a, b) => {
    if (a.is_priority !== b.is_priority) return a.is_priority ? -1 : 1;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  const activeCount = kots.length;
  const inProgressCount = kots.filter((k) => k.status === "in_progress").length;

  return (
    <div className="flex flex-col h-full -m-4 md:-m-8 overflow-hidden">
      {/* ── KDS Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-2xl bg-primary flex items-center justify-center shadow-inner-core">
            <ChefHat size={22} weight="duotone" className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">{restaurantName}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Kitchen Display</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Stats */}
          <div className="hidden sm:flex items-center gap-3 text-sm">
            <div className="text-center">
              <div className="font-bold text-xl leading-none text-primary">{activeCount}</div>
              <div className="text-xs text-muted-foreground">In Queue</div>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <div className="font-bold text-xl leading-none text-amber-600">{inProgressCount}</div>
              <div className="text-xs text-muted-foreground">Cooking</div>
            </div>
          </div>

          <div className="w-px h-8 bg-border hidden sm:block" />

          {/* Live clock */}
          <div className="text-right hidden sm:block">
            <div className="font-bold text-lg leading-none tabular-nums">
              {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
            <div className="text-xs text-muted-foreground">
              {time.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}
            </div>
          </div>

          {/* Sound toggle */}
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            title={soundEnabled ? "Mute alerts" : "Enable alerts"}
            className="h-9 w-9 rounded-2xl border border-border bg-card flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200"
          >
            {soundEnabled
              ? <SpeakerHigh size={18} weight="fill" />
              : <SpeakerSlash size={18} weight="fill" />}
          </button>

          {/* Manual refresh */}
          <button
            onClick={refresh}
            title="Refresh"
            className={cn(
              "h-9 w-9 rounded-2xl border border-border bg-card flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200",
              loading && "animate-spin text-primary"
            )}
          >
            <ArrowsClockwise size={18} weight="bold" />
          </button>
        </div>
      </div>

      {/* ── KOT Grid ────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {sortedKots.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4">
            <div className="h-24 w-24 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle size={48} weight="fill" className="text-green-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">All caught up! 🎉</h2>
              <p className="text-muted-foreground mt-2">No active kitchen orders right now.</p>
              <p className="text-sm text-muted-foreground mt-1">
                New orders will appear here automatically.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-min">
            {sortedKots.map((kot) => (
              <KotCard
                key={kot.id}
                kot={kot}
                onStatusChange={handleStatusChange}
                onItemStatusChange={handleItemStatusChange}
                onPriorityToggle={handlePriorityToggle}
                loading={loading}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
