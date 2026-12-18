"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Briefcase, Building2, Check } from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import type { ProviderSubtype } from "@/types";
import { cn } from "@/utils/format";

const SUBTYPES: Array<{
  value: ProviderSubtype;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "BROKER",
    title: "Broker",
    subtitle: "Rental Flats, PGs & Shared Homes",
    description:
      "For people listing rental flats, PGs and other accommodation on behalf of property owners.",
    icon: Briefcase,
  },
  {
    value: "PG_OWNER",
    title: "PG Owner",
    subtitle: "Direct PG & Hostel Operations",
    description:
      "For people directly listing their own PG accommodation.",
    icon: Building2,
  },
];

export function ProviderTypeSelector() {
  const router = useRouter();
  const { currentUser, updateUserProfile, pushToast } = useStayora();
  const [selected, setSelected] = useState<ProviderSubtype>(
    currentUser?.providerSubtype || "PG_OWNER"
  );
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const handleContinue = async () => {
    setSaving(true);
    try {
      const res = await stayoraApi.profile.setProviderSubtype(
        currentUser,
        selected
      );
      updateUserProfile(res.data);
      pushToast(
        `Provider type set to ${selected === "BROKER" ? "Broker" : "PG Owner"}.`,
        "success"
      );
      router.push("/provider/profile-setup");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/auth?role=provider"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Authentication
        </Link>
        <Badge variant="terracotta">Provider Setup • Step 1 of 2</Badge>
      </div>

      <div className="text-center space-y-2 max-w-xl mx-auto">
        <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
          Provider Type Selection
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
          What type of property provider are you?
        </h1>
        <p className="text-sm text-espresso-muted">
          This helps Stayora tailor listing terminology across Navi Mumbai. No
          KYC document upload is required.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {SUBTYPES.map((item) => {
          const Icon = item.icon;
          const active = selected === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setSelected(item.value)}
              className={cn(
                "flex flex-col justify-between gap-4 rounded-3xl border p-6 text-left transition-all cursor-pointer",
                active
                  ? "border-navy bg-pure-white ring-2 ring-navy/20 shadow-card"
                  : "border-beige bg-pure-white/80 hover:border-taupe shadow-soft"
              )}
            >
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl",
                      active
                        ? "bg-navy text-pure-white"
                        : "bg-beige text-espresso"
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border",
                      active
                        ? "border-navy bg-navy text-pure-white"
                        : "border-taupe"
                    )}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-espresso">
                    {item.title}
                  </h2>
                  <p className="text-xs font-semibold text-terracotta mt-0.5">
                    {item.subtitle}
                  </p>
                </div>

                <p className="text-sm text-espresso-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-beige/40">
        <p className="text-xs text-espresso-muted">
          Selected:{" "}
          <strong className="text-espresso">
            {selected === "BROKER" ? "Broker" : "PG Owner"}
          </strong>{" "}
          (uses the unified Stayora Provider workspace)
        </p>
        <Button
          size="lg"
          isLoading={saving}
          onClick={handleContinue}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Continue to Provider Profile
        </Button>
      </Card>
    </div>
  );
}
