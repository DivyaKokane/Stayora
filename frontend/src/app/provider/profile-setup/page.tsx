import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ProviderProfileForm } from "@/features/provider/ProviderProfileForm";

export default function ProviderProfileSetupPage() {
  return (
    <AuthGuard allowedRoles={["provider"]} allowIncompleteProfile>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ProviderProfileForm />
      </div>
    </AuthGuard>
  );
}
