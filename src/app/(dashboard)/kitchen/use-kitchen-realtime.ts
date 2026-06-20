"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

interface UseKitchenRealtimeOptions {
  restaurantId: string;
  onNewOrder: () => void;
  onUpdate: () => void;
}

export function useKitchenRealtime({
  restaurantId,
  onNewOrder,
  onUpdate,
}: UseKitchenRealtimeOptions) {
  const onNewOrderRef = useRef(onNewOrder);
  const onUpdateRef = useRef(onUpdate);
  onNewOrderRef.current = onNewOrder;
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!restaurantId) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`kitchen-${restaurantId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "kot_tickets",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          onNewOrderRef.current();
          onUpdateRef.current();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "kot_tickets",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => onUpdateRef.current()
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "order_items",
        },
        () => onUpdateRef.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId]);
}
