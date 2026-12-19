"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckCheck,
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Search,
  Settings,
  User,
  Utensils,
  X,
} from "lucide-react";
import { StayoraLogo } from "@/components/layout/StayoraLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import { cn, formatCaptureTimestamp } from "@/utils/format";

export function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    signOut,
    favourites,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStayora();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isProvider = currentUser?.role === "provider";
  const isAdmin = currentUser?.role === "admin";
  const isLandingPage = pathname === "/";

  const customerNavLinks = [
    { href: "/explore", label: "Customer Home", icon: Compass },
    { href: "/search", label: "Search", icon: Search },
    { href: "/services", label: "Tiffin & Laundry", icon: Utensils },
    { href: "/activity", label: "Enquiries & Visits", icon: CalendarClock },
  ];

  const providerNavLinks = [
    { href: "/provider", label: "Home", icon: Home },
    { href: "/provider/properties", label: "My Properties", icon: Building2 },
    { href: "/provider/add-property", label: "Add Property", icon: PlusCircle },
    { href: "/provider/enquiries", label: "Enquiries", icon: MessageSquare },
    { href: "/provider/visits", label: "Property Visits", icon: CalendarClock },
    { href: "/provider/profile", label: "Profile", icon: User },
  ];

  const activeNavLinks = isProvider ? providerNavLinks : customerNavLinks;

  const homeHref = isProvider ? "/provider" : isAdmin ? "/admin" : "/";
  const workspaceHref = isProvider
    ? "/provider"
    : isAdmin
      ? "/admin"
      : "/explore";

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="shrink-0">
          <StayoraLogo href={homeHref} showTagline={!currentUser || isLandingPage} />
        </div>

        {/* Public / Landing Header (never shows app icons or role tabs on "/") */}
        {!currentUser || isLandingPage ? (
          <div className="flex items-center gap-5 shrink-0">
            {isLandingPage && (
              <nav
                aria-label="Landing sections"
                className="hidden md:flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-espresso-muted whitespace-nowrap"
              >
                <a href="#featured-homes" className="hover:text-navy transition-colors">
                  Explore
                </a>
                <a href="#about-stayora" className="hover:text-navy transition-colors">
                  About
                </a>
                <a href="#how-it-works" className="hover:text-navy transition-colors">
                  How It Works
                </a>
                <a href="#locations" className="hover:text-navy transition-colors">
                  Locations
                </a>
              </nav>
            )}
            {currentUser ? (
              <Link href={workspaceHref}>
                <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  {isAdmin
                    ? "Admin Console"
                    : isProvider
                      ? "Provider Home"
                      : "Open Dashboard"}
                </Button>
              </Link>
            ) : (
              pathname !== "/role-selection" &&
              pathname !== "/auth" &&
              pathname !== "/admin-login" && (
                <Link href="/role-selection">
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Login / Get Started
                  </Button>
                </Link>
              )
            )}
          </div>
        ) : (
          <>
            {/* Role-Specific Desktop Nav */}
            <nav
              className="hidden lg:flex items-center gap-1 min-w-0"
              aria-label="Primary"
            >
              {!isAdmin &&
                activeNavLinks.map((item) => {
                  const isActive =
                    item.href === "/provider"
                      ? pathname === "/provider"
                      : pathname === item.href ||
                        (item.href !== "/" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "whitespace-nowrap rounded-full px-3 py-1.5 text-xs xl:text-sm font-medium transition-colors",
                        isActive
                          ? "bg-pure-white text-navy shadow-soft border border-beige"
                          : "text-espresso-muted hover:text-espresso hover:bg-beige/50"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}

              {isAdmin && (
                <Link
                  href="/admin"
                  className="whitespace-nowrap rounded-full bg-navy px-4 py-2 text-sm font-semibold text-pure-white"
                >
                  Admin Moderation
                </Link>
              )}
            </nav>

            {/* Right Utility Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {currentUser.role === "customer" && (
                <Link
                  href="/favourites"
                  aria-label="Favourites"
                  className={cn(
                    "relative flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors",
                    pathname === "/favourites"
                      ? "border-navy bg-navy text-pure-white"
                      : "border-beige bg-pure-white text-espresso hover:border-taupe"
                  )}
                >
                  <Heart className="h-4 w-4" />
                  <span className="hidden sm:inline">Saved</span>
                  {favourites.length > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                        pathname === "/favourites"
                          ? "bg-pure-white text-navy"
                          : "bg-beige text-espresso"
                      )}
                    >
                      {favourites.length}
                    </span>
                  )}
                </Link>
              )}

              {/* Notifications Trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setUserMenuOpen(false);
                  }}
                  aria-label="Open notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-pure-white text-espresso hover:border-taupe transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-pure-white">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl border border-beige bg-pure-white p-4 shadow-floating z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-beige">
                      <div>
                        <p className="text-sm font-bold text-espresso">
                          Notifications
                        </p>
                        <p className="text-[11px] text-espresso-muted">
                          Synced across Stayora
                        </p>
                      </div>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline cursor-pointer"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-beige/70">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-espresso-muted">
                          You are all caught up.
                        </p>
                      ) : (
                        notifications.slice(0, 6).map((item) => (
                          <Link
                            key={item.id}
                            href={
                              item.linkHref ||
                              (isProvider ? "/provider" : "/explore")
                            }
                            onClick={() => {
                              markNotificationRead(item.id);
                              setNotifOpen(false);
                            }}
                            className={cn(
                              "block rounded-xl px-2.5 py-2.5 transition-colors hover:bg-ivory",
                              !item.isRead && "bg-beige/30"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-espresso">
                                {item.title}
                              </span>
                              {!item.isRead && (
                                <span className="h-2 w-2 rounded-full bg-terracotta shrink-0" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-espresso-muted line-clamp-2">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] text-espresso-muted/80">
                              {formatCaptureTimestamp(item.createdAt)}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu (No Public Admin Option) */}
              <Link
                href="/settings"
                aria-label="Settings"
                title="Settings"
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                  pathname === "/settings"
                    ? "border-navy bg-navy text-pure-white"
                    : "border-beige bg-pure-white text-espresso hover:border-taupe"
                )}
              >
                <Settings className="h-4 w-4" />
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-full border border-beige bg-pure-white pl-1.5 pr-3 text-xs font-semibold text-espresso hover:border-taupe transition-colors cursor-pointer"
                >
                  <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-navy text-[11px] font-bold text-pure-white">
                    {currentUser.profilePhotoUrl &&
                    !currentUser.profilePhotoUrl.startsWith("preset:") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentUser.profilePhotoUrl}
                        alt={currentUser.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      currentUser.avatarInitials
                    )}
                  </span>
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {currentUser.name
                      ? currentUser.name.split(" ")[0]
                      : "Account"}
                  </span>
                  <Badge variant="beige" className="hidden md:inline-flex">
                    {isProvider
                      ? currentUser.providerSubtype === "BROKER"
                        ? "Broker"
                        : "PG Owner"
                      : isAdmin
                        ? "Admin"
                        : "Customer"}
                  </Badge>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-3xl border border-beige bg-pure-white p-4 shadow-floating z-50 space-y-2.5">
                    <div className="border-b border-beige pb-2.5">
                      <p className="text-xs font-bold text-espresso">
                        {currentUser.name || "Stayora User"}
                      </p>
                      <p className="text-[11px] text-espresso-muted">
                        {currentUser.phone}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1 text-xs">
                      {currentUser.role === "customer" && (
                        <>
                          <Link
                            href="/profile-setup"
                            onClick={() => setUserMenuOpen(false)}
                            className="rounded-xl px-2.5 py-2 font-medium text-espresso hover:bg-ivory"
                          >
                            Edit Customer Profile
                          </Link>
                          <Link
                            href="/onboarding"
                            onClick={() => setUserMenuOpen(false)}
                            className="rounded-xl px-2.5 py-2 font-medium text-espresso hover:bg-ivory"
                          >
                            Accommodation Preferences
                          </Link>
                        </>
                      )}

                      {currentUser.role === "provider" && (
                        <>
                          <Link
                            href="/provider/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="rounded-xl px-2.5 py-2 font-medium text-espresso hover:bg-ivory"
                          >
                            Provider Profile
                          </Link>
                          <Link
                            href="/provider/properties"
                            onClick={() => setUserMenuOpen(false)}
                            className="rounded-xl px-2.5 py-2 font-medium text-espresso hover:bg-ivory"
                          >
                            My Properties
                          </Link>
                        </>
                      )}

                      <Link
                        href="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 font-medium text-espresso hover:bg-ivory"
                      >
                        <Settings className="h-3.5 w-3.5 text-terracotta" />
                        <span>Settings</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-left font-semibold text-danger hover:bg-[#fbeceb] cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Drawer Trigger */}
              {!isAdmin && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-label="Toggle menu"
                  className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-beige bg-pure-white text-espresso cursor-pointer"
                >
                  {mobileMenuOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Menu className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Mobile Dropdown Navigation */}
      {currentUser && !isLandingPage && !isAdmin && mobileMenuOpen && (
        <div className="lg:hidden border-t border-beige bg-pure-white px-4 py-4 space-y-2">
          {activeNavLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-espresso hover:bg-ivory"
              >
                <Icon className="h-4 w-4 text-terracotta" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/settings"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-espresso hover:bg-ivory"
          >
            <Settings className="h-4 w-4 text-terracotta" />
            <span>Settings</span>
          </Link>
        </div>
      )}
    </header>
  );
}
