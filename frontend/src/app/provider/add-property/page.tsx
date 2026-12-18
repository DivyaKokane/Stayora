import React from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AddPropertyWizard } from "@/features/provider/AddPropertyWizard";

export default function AddPropertyPage() {
  return (
    <AuthGuard allowedRoles={["provider"]}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AddPropertyWizard />
      </div>
    </AuthGuard>
  );
}
