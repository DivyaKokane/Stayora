import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ProviderTypeSelector } from "@/features/provider/ProviderTypeSelector";

export default function ProviderTypePage() {
  return (
    <AuthGuard
      allowedRoles={["provider"]}
      allowMissingProviderSubtype
      allowIncompleteProfile
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ProviderTypeSelector />
      </div>
    </AuthGuard>
  );
}
