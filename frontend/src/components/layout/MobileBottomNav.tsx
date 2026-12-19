"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarClock,
  Compass,
  Heart,
  Home,
  MessageSquare,
  PlusCircle,
  Search,
  User,
} from "lucide-react";
import { useStayora } from "@/hooks/useStayora";
import { cn } from "@/utils/format";

const CUSTOMER_MOBILE_ITEMS = [
  { href: "/explore", label: "Home", icon: Compass },
  { href: "/search", label: "Search", icon: Search },
  { href: "/favourites", label: "Saved", icon: Heart },
  { href: "/activity", label: "Activity", icon: CalendarClock },
  { href: "/profile-setup", label: "Profile", icon: User },
];

const PROVIDER_MOBILE_ITEMS = [
  { href: "/provider", label: "Home", icon: Home },
  { href: "/provider/properties", label: "Listings", icon: Building2 },
  { href: "/provider/add-property", label: "Add", icon: PlusCircle },
  { href: "/provider/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/provider/visits", label: "Visits", icon: CalendarClock },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { currentUser } = useStayora();

  if (!currentUser || currentUser.role === "admin" || pathname === "/") {
    return null;
  }

  const items =
    currentUser.role === "provider"
      ? PROVIDER_MOBILE_ITEMS
      : CUSTOMER_MOBILE_ITEMS;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-beige bg-pure-white/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/provider"
              ? pathname === "/provider"
              : pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-medium transition-colors",
                active ? "text-navy font-semibold" : "text-espresso-muted"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-10 items-center justify-center rounded-full transition-colors",
                  active && "bg-navy text-pure-white"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
