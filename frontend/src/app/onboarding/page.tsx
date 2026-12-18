import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { OnboardingFlow } from "@/features/preferences/OnboardingFlow";

export default function OnboardingPage() {
  return (
    <AuthGuard allowedRoles={["customer"]} allowIncompletePreferences>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <OnboardingFlow />
      </div>
    </AuthGuard>
  );
}
