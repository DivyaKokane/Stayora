"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  ADMIN_SECRET_KEY,
  SOLE_ADMIN_USER,
  stayoraApi,
} from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";

export default function AdminLoginPage() {
  const router = useRouter();
  const { currentUser, registerAndSignIn, signOut, pushToast, isHydrated } =
    useStayora();

  const [secretKey, setSecretKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (isHydrated && currentUser?.role === "admin") {
      router.replace("/admin");
    }
  }, [isHydrated, currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setVerifying(true);
    try {
      const response = await stayoraApi.auth.verifyAdminSecretKey(secretKey);
      registerAndSignIn(response.data);
      pushToast("Admin secret key verified. Moderation unlocked.", "success");
      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify Admin Secret Key."
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:px-8 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <Badge variant="navy">
          <Lock className="h-3 w-3" />
          Restricted • Single Admin
        </Badge>
      </div>

      {currentUser && currentUser.role !== "admin" ? (
        <Card elevated className="p-7 space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-beige text-navy">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-espresso">
            Active {currentUser.role} session detected
          </h1>
          <p className="text-sm text-espresso-muted">
            You are currently signed in as{" "}
            <strong className="text-espresso">
              {currentUser.name || currentUser.phone}
            </strong>{" "}
            ({currentUser.role}). Sign out first to unlock Stayora&apos;s
            single-admin moderation desk.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Button
              variant="outline"
              onClick={signOut}
              leftIcon={<LogOut className="h-4 w-4" />}
            >
              Sign Out &amp; Continue
            </Button>
            <Link
              href={currentUser.role === "provider" ? "/provider" : "/explore"}
            >
              <Button>Return to Workspace</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <Card elevated className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
              <KeyRound className="h-3.5 w-3.5" />
              Single-Admin Secret Key Access
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-espresso">
              Stayora Admin Console
            </h1>
            <p className="text-xs sm:text-sm text-espresso-muted">
              Only Stayora&apos;s single authorized administrator can access
              listing review, fraud reports, and review moderation.
            </p>
          </div>

          {/* Sole Admin Identity Card */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-beige bg-ivory p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-pure-white">
              {SOLE_ADMIN_USER.avatarInitials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-espresso">
                  {SOLE_ADMIN_USER.name}
                </p>
                <Badge variant="beige">Sole Admin</Badge>
              </div>
              <p className="text-xs text-espresso-muted truncate">
                {SOLE_ADMIN_USER.email} • {SOLE_ADMIN_USER.workplaceName}
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-[#fbeceb] p-3.5 text-xs text-danger">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-secret-key"
                className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted"
              >
                Admin Secret Key *
              </label>
              <div className="relative">
                <input
                  id="admin-secret-key"
                  type={showKey ? "text" : "password"}
                  autoComplete="off"
                  placeholder="Enter the single admin secret key"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-taupe/60 bg-pure-white pl-4 pr-11 text-sm text-espresso placeholder:text-espresso-muted/65 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
                <button
                  type="button"
                  aria-label={showKey ? "Hide secret key" : "Show secret key"}
                  onClick={() => setShowKey((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso-muted hover:text-espresso cursor-pointer"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-espresso-muted">
                Prototype secret key:{" "}
                <button
                  type="button"
                  onClick={() => setSecretKey(ADMIN_SECRET_KEY)}
                  className="font-mono font-semibold text-navy hover:underline cursor-pointer"
                >
                  {ADMIN_SECRET_KEY}
                </button>{" "}
                (click to autofill)
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={verifying}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {verifying
                ? "Verifying Secret Key..."
                : "Unlock Admin Console"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
