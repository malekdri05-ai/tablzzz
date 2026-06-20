"use client";

import { List, Bell } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  user: { name: string; role: string };
  restaurant: { name: string };
}

export function Topbar({ user, restaurant }: TopbarProps) {
  return (
    <header className="h-20 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 md:px-8 z-20 sticky top-0">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden">
          <List size={24} />
        </Button>
        <h1 className="text-xl font-semibold tracking-tight md:hidden">{restaurant.name}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative">
          <Bell size={24} />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500"></span>
        </Button>
        
        <div className="flex items-center gap-3 pl-4 border-l border-border">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{user.role}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-muted border border-border flex items-center justify-center font-bold text-muted-foreground">
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
