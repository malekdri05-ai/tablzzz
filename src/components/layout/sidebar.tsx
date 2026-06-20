"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Storefront, 
  SquaresFour, 
  ForkKnife, 
  Users, 
  ChartLineUp, 
  SignOut,
  MonitorPlay,
  Monitor
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";

interface SidebarProps {
  role: string;
  restaurantName: string;
}

export function Sidebar({ role, restaurantName }: SidebarProps) {
  const pathname = usePathname();

  const links = [
    { name: "Dashboard", href: "/admin", icon: <SquaresFour size={24} />, roles: ["owner", "manager"] },
    { name: "Tables", href: "/admin/tables", icon: <Monitor size={24} />, roles: ["owner", "manager"] },
    { name: "Menu", href: "/admin/menu", icon: <ForkKnife size={24} />, roles: ["owner", "manager"] },
    { name: "Staff", href: "/admin/staff", icon: <Users size={24} />, roles: ["owner"] },
    { name: "Analytics", href: "/admin/analytics", icon: <ChartLineUp size={24} />, roles: ["owner", "manager"] },
    { name: "POS Terminal", href: "/pos", icon: <MonitorPlay size={24} />, roles: ["owner", "manager", "cashier", "waiter"] },
    { name: "Kitchen Screen", href: "/kitchen", icon: <Storefront size={24} />, roles: ["owner", "manager", "kitchen"] },
  ];

  const filteredLinks = links.filter(link => link.roles.includes(role));

  return (
    <aside className="hidden md:flex flex-col w-[260px] bg-card border-r border-border p-4 shadow-diffusion z-10">
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold shadow-inner-core">
          {restaurantName.charAt(0).toUpperCase()}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sm line-clamp-1">{restaurantName}</span>
          <span className="text-xs text-muted-foreground capitalize">{role}</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {filteredLinks.map((link) => {
          const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== "/admin");
          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-medium transition-all duration-300 group",
                isActive 
                  ? "bg-primary text-white shadow-[0_4px_14px_0_rgba(245,158,11,0.39)]" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span className={cn("transition-transform duration-300 group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")}>
                {link.icon}
              </span>
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-border mt-auto">
        <form action={logout}>
          <button className="flex w-full items-center gap-3 px-3 py-3 rounded-2xl text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-all duration-300 group">
            <SignOut size={24} className="group-hover:scale-110 transition-transform duration-300" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
