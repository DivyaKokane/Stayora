"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Compass,
  LogOut,
  RotateCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Input";
import { NAVI_MUMBAI_LOCALITIES } from "@/mock-data/locations";
import { useStayora } from "@/hooks/useStayora";
import { cn } from "@/utils/format";

const SETTINGS_STORAGE_KEY = "stayora_user_settings_v1";

interface LocalSettings {
  visitAlerts: boolean;
  enquiryAlerts: boolean;
  listingStatusAlerts: boolean;
  matchDigest: boolean;
  defaultLocality: string;
  reducedMotionPreferred: boolean;
  hideCompletedBanners: boolean;
}

const DEFAULT_SETTINGS: LocalSettings = {
  visitAlerts: true,
  enquiryAlerts: true,
  listingStatusAlerts: true,
  matchDigest: true,
  defaultLocality: "All",
  reducedMotionPreferred: false,
  hideCompletedBanners: false,
};

function loadInitialSettings(): LocalSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<LocalSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-beige bg-ivory p-4">
      <div className="space-y-0.5">
        <p className="text-sm font-bold text-espresso">{label}</p>
        <p className="text-xs text-espresso-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer",
          checked ? "bg-navy" : "bg-taupe/70"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-pure-white shadow-sm transition-transform",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}

function SettingsContent() {
  const {
    currentUser,
    preferences,
    savePreferences,
    markAllNotificationsRead,
    resetDemoState,
    signOut,
    pushToast,
  } = useStayora();

  const [settings, setSettings] = useState<LocalSettings>(() =>
    loadInitialSettings()
  );

  if (!currentUser) return null;

  const updateSettings = (patch: Partial<LocalSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
      }
      return next;
    });
    pushToast("Settings saved.", "success");
  };

  const roleLabel =
    currentUser.role === "provider"
      ? currentUser.providerSubtype === "BROKER"
        ? "Provider • Broker"
        : "Provider • PG Owner"
      : currentUser.role === "admin"
        ? "Single Admin"
        : "Customer";

  const profileHref =
    currentUser.role === "provider"
      ? "/provider/profile"
      : currentUser.role === "admin"
        ? "/admin"
        : "/profile-setup";

  const workspaceHref =
    currentUser.role === "provider"
      ? "/provider"
      : currentUser.role === "admin"
        ? "/admin"
        : "/explore";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
            <Settings className="h-3.5 w-3.5" />
            Workspace Settings
          </p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-espresso">
            Account &amp; Preferences
          </h1>
          <p className="text-sm text-espresso-muted">
            Manage your Stayora notifications, Navi Mumbai locality defaults,
            and session controls.
          </p>
        </div>

        <Link href={workspaceHref}>
          <Button variant="outline" size="sm">
            Back to Workspace
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Account Summary + Discovery */}
        <div className="lg:col-span-5 space-y-6">
          <Card elevated className="space-y-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-pure-white">
                {currentUser.avatarInitials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-espresso truncate">
                    {currentUser.name || "Stayora Member"}
                  </h2>
                  <Badge variant="beige">{roleLabel}</Badge>
                </div>
                <p className="text-xs text-espresso-muted">
                  {currentUser.phone}
                  {currentUser.email ? ` • ${currentUser.email}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-beige pt-4">
              <Link href={profileHref}>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<User className="h-3.5 w-3.5" />}
                >
                  {currentUser.role === "admin"
                    ? "Admin Console"
                    : "Edit Profile"}
                </Button>
              </Link>
              {currentUser.role === "customer" && (
                <Link href="/onboarding">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Compass className="h-3.5 w-3.5" />}
                  >
                    Stay Preferences
                  </Button>
                </Link>
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-navy" />
              <h2 className="text-base font-bold text-espresso">
                Navi Mumbai Defaults
              </h2>
            </div>

            <Select
              id="settings-default-locality"
              label="Preferred Default Locality"
              value={settings.defaultLocality}
              onChange={(e) => {
                const nextLoc = e.target.value;
                updateSettings({ defaultLocality: nextLoc });
                if (currentUser.role === "customer") {
                  savePreferences({
                    ...preferences,
                    preferredLocality: nextLoc === "All" ? "" : nextLoc,
                  });
                }
              }}
            >
              <option value="All">All Navi Mumbai Localities</option>
              {NAVI_MUMBAI_LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>

            <ToggleRow
              label="Minimal Motion Mode"
              description="Prefer calmer static transitions where supported."
              checked={settings.reducedMotionPreferred}
              onToggle={() =>
                updateSettings({
                  reducedMotionPreferred: !settings.reducedMotionPreferred,
                })
              }
            />
          </Card>
        </div>

        {/* Right Column: Notifications + Session & Prototype Controls */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-navy" />
                <h2 className="text-base font-bold text-espresso">
                  Notification Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  markAllNotificationsRead();
                  pushToast("All notifications marked read.", "info");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark all read
              </button>
            </div>

            <div className="space-y-3">
              <ToggleRow
                label="Property Visit Updates"
                description="Notify when a visit slot is accepted, rescheduled, or cancelled."
                checked={settings.visitAlerts}
                onToggle={() =>
                  updateSettings({ visitAlerts: !settings.visitAlerts })
                }
              />
              <ToggleRow
                label="Enquiry & Lead Messages"
                description="Notify when a provider replies or a customer expresses interest."
                checked={settings.enquiryAlerts}
                onToggle={() =>
                  updateSettings({ enquiryAlerts: !settings.enquiryAlerts })
                }
              />
              <ToggleRow
                label="Listing Moderation Status"
                description="Alerts when listings pass review or need updated details."
                checked={settings.listingStatusAlerts}
                onToggle={() =>
                  updateSettings({
                    listingStatusAlerts: !settings.listingStatusAlerts,
                  })
                }
              />
              <ToggleRow
                label="New Navi Mumbai Matches"
                description="Highlights when newly approved stays fit your budget and locality."
                checked={settings.matchDigest}
                onToggle={() =>
                  updateSettings({ matchDigest: !settings.matchDigest })
                }
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-navy" />
              <h2 className="text-base font-bold text-espresso">
                Session &amp; Prototype Controls
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetDemoState();
                  pushToast("Demo prototype data restored.", "info");
                }}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                Reset Demo Data
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={signOut}
                leftIcon={<LogOut className="h-4 w-4" />}
              >
                Sign Out
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard
      allowedRoles={["customer", "provider", "admin"]}
      allowIncompleteProfile
      allowIncompletePreferences
      allowMissingProviderSubtype
    >
      <SettingsContent />
    </AuthGuard>
  );
}
