"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import type { UserRole } from "@/types";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  allowIncompleteProfile?: boolean;
  allowIncompletePreferences?: boolean;
  allowMissingProviderSubtype?: boolean;
}

export function AuthGuard({
  children,
  allowedRoles,
  allowIncompleteProfile = false,
  allowIncompletePreferences = false,
  allowMissingProviderSubtype = false,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, preferences, isHydrated } = useStayora();

  const isAdminOnlyRoute =
    allowedRoles?.length === 1 && allowedRoles[0] === "admin";

  const roleMismatch =
    Boolean(currentUser) &&
    Boolean(allowedRoles?.length) &&
    !allowedRoles!.includes(currentUser!.role);

  const needsCustomerProfile =
    currentUser?.role === "customer" &&
    !allowIncompleteProfile &&
    !currentUser.profileCompleted;

  const needsCustomerPreferences =
    currentUser?.role === "customer" &&
    Boolean(currentUser.profileCompleted) &&
    !allowIncompletePreferences &&
    !preferences.completedAt;

  const needsProviderSubtype =
    currentUser?.role === "provider" &&
    !allowMissingProviderSubtype &&
    !currentUser.providerSubtype;

  const needsProviderProfile =
    currentUser?.role === "provider" &&
    Boolean(currentUser.providerSubtype) &&
    !allowIncompleteProfile &&
    !currentUser.profileCompleted;

  useEffect(() => {
    if (!isHydrated) return;

    if (!currentUser) {
      if (isAdminOnlyRoute) {
        router.replace("/admin-login");
        return;
      }
      const redirectParam = pathname
        ? `?redirect=${encodeURIComponent(pathname)}`
        : "";
      router.replace(`/auth${redirectParam}`);
      return;
    }

    if (roleMismatch) {
      if (currentUser.role === "provider") {
        router.replace("/provider");
      } else if (currentUser.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/explore");
      }
      return;
    }

    if (needsCustomerProfile) {
      router.replace("/profile-setup");
      return;
    }

    if (needsCustomerPreferences) {
      router.replace("/onboarding");
      return;
    }

    if (needsProviderSubtype) {
      router.replace("/provider/type");
      return;
    }

    if (needsProviderProfile) {
      router.replace("/provider/profile-setup");
    }
  }, [
    isHydrated,
    currentUser,
    isAdminOnlyRoute,
    roleMismatch,
    needsCustomerProfile,
    needsCustomerPreferences,
    needsProviderSubtype,
    needsProviderProfile,
    pathname,
    router,
  ]);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-espresso-muted">
        Checking verification session...
      </div>
    );
  }

  if (
    !currentUser ||
    roleMismatch ||
    needsCustomerProfile ||
    needsCustomerPreferences ||
    needsProviderSubtype ||
    needsProviderProfile
  ) {
    const fallbackHref = !currentUser
      ? isAdminOnlyRoute
        ? "/admin-login"
        : "/role-selection"
      : currentUser.role === "provider"
        ? "/provider"
        : currentUser.role === "admin"
          ? "/admin"
          : "/explore";

    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-beige text-navy">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-espresso">
            {!currentUser
              ? isAdminOnlyRoute
                ? "Admin Secret Key Required"
                : "OTP Verification Required"
              : roleMismatch
                ? "Restricted Area"
                : "Finish Your Account Setup"}
          </h1>
          <p className="text-sm text-espresso-muted">
            {!currentUser
              ? isAdminOnlyRoute
                ? "Enter the Stayora Admin Secret Key to unlock moderation controls."
                : "Please select Customer or Provider and verify your mobile number via OTP."
              : roleMismatch
                ? `This section is not available for your current ${currentUser.role} account.`
                : "Redirecting you to the required step..."}
          </p>
          <div className="flex justify-center gap-3">
            <Link href={fallbackHref}>
              <Button>Continue</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Welcome Page</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
