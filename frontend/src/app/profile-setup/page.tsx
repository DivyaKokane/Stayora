import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ProfileSetupForm } from "@/features/auth/ProfileSetupForm";

export default function ProfileSetupPage() {
  return (
    <AuthGuard
      allowedRoles={["customer"]}
      allowIncompleteProfile
      allowIncompletePreferences
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ProfileSetupForm />
      </div>
    </AuthGuard>
  );
}
