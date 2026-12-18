"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Navigation,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Stepper, type StepItem } from "@/components/ui/Stepper";
import { useStayora } from "@/hooks/useStayora";
import {
  COMMON_FACILITIES,
  INDIAN_CITIES,
  PROPERTY_CATEGORIES,
} from "@/mock-data/locations";
import type {
  CustomerPreferences,
  PropertyCategory,
  RoomSharingType,
} from "@/types";
import { cn, formatInr } from "@/utils/format";

const ONBOARDING_STEPS: StepItem[] = [
  { id: "location", title: "City & Commute" },
  { id: "budget", title: "Budget & Stay Type" },
  { id: "sharing", title: "People & Sharing" },
  { id: "facilities", title: "Facilities & Save" },
];

const ROOM_SHARING_OPTIONS: Array<{
  value: RoomSharingType;
  label: string;
  note: string;
}> = [
  { value: "Single", label: "Single Room", note: "Private room in PG / Hostel" },
  { value: "Double", label: "Double Sharing", note: "2 beds per room" },
  { value: "Triple", label: "Triple Sharing", note: "Budget student sharing" },
  { value: "Studio", label: "Co-living Studio", note: "Private studio suite" },
  { value: "1 BHK", label: "1 BHK Flat", note: "Independent 1 bedroom" },
  { value: "2 BHK", label: "2 BHK Flat", note: "Shared or family apartment" },
];

export function OnboardingFlow() {
  const router = useRouter();
  const { currentUser, preferences, savePreferences, pushToast } = useStayora();

  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<CustomerPreferences>(() => ({
    ...preferences,
    preferredCity: currentUser?.city || preferences.preferredCity,
    workplaceOrCollege:
      currentUser?.collegeName ||
      currentUser?.workplaceName ||
      preferences.workplaceOrCollege,
  }));
  const [isSaving, setIsSaving] = useState(false);

  const selectedCityInfo =
    INDIAN_CITIES.find((c) => c.city === form.preferredCity) ?? INDIAN_CITIES[0];

  const toggleCategory = (category: PropertyCategory) => {
    setForm((prev) => {
      const exists = prev.accommodationTypes.includes(category);
      const next = exists
        ? prev.accommodationTypes.filter((c) => c !== category)
        : [...prev.accommodationTypes, category];
      return {
        ...prev,
        accommodationTypes: next.length > 0 ? next : [category],
      };
    });
  };

  const toggleSharing = (sharing: RoomSharingType) => {
    setForm((prev) => {
      const exists = prev.roomSharingPreferences.includes(sharing);
      const next = exists
        ? prev.roomSharingPreferences.filter((s) => s !== sharing)
        : [...prev.roomSharingPreferences, sharing];
      return {
        ...prev,
        roomSharingPreferences: next.length > 0 ? next : [sharing],
      };
    });
  };

  const toggleFacility = (facility: string) => {
    setForm((prev) => {
      const exists = prev.requiredFacilities.includes(facility);
      return {
        ...prev,
        requiredFacilities: exists
          ? prev.requiredFacilities.filter((f) => f !== facility)
          : [...prev.requiredFacilities, facility],
      };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await stayoraApi.preferences.save(form);
      savePreferences(res.data);
      pushToast("Preferences saved! Showing your matched stays.", "success");
      router.push("/explore");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/profile-setup"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Profile Creation
        </Link>
        <Badge variant="navy">Step 4 of 5 • Accommodation Preferences</Badge>
      </div>

      <div className="rounded-2xl border border-beige bg-pure-white px-4 py-3 text-xs text-espresso-muted">
        <strong className="text-success">✓ OTP Verified</strong> →{" "}
        <strong className="text-success">✓ Profile Created</strong> →{" "}
        <strong className="text-navy">Accommodation Preferences</strong> →
        Property Discovery
      </div>

      <div className="space-y-2">
        <Badge variant="beige">
          <Sparkles className="h-3 w-3" />
          Location &amp; Stay Preferences
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
          Tell us what feels like home
        </h1>
        <p className="text-sm text-espresso-muted">
          Choose your preferred city, locality, budget, and room-sharing setup
          before entering Property Discovery.
        </p>
      </div>

      <Stepper
        steps={ONBOARDING_STEPS}
        currentIndex={stepIndex}
        onStepClick={(idx) => setStepIndex(idx)}
      />

      <Card elevated className="p-6 sm:p-8 space-y-6">
        {/* Step 1: City, Locality, Workplace/College, Travel Distance */}
        {stepIndex === 0 && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                1. Preferred City
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {INDIAN_CITIES.map((cityObj) => {
                  const active = form.preferredCity === cityObj.city;
                  return (
                    <button
                      key={cityObj.city}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          preferredCity: cityObj.city,
                          preferredLocality: cityObj.localities[0] || "",
                          workplaceOrCollege: cityObj.popularHubs[0] || "",
                        }))
                      }
                      className={cn(
                        "flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition-all cursor-pointer",
                        active
                          ? "border-navy bg-navy text-pure-white shadow-sm"
                          : "border-beige bg-ivory text-espresso hover:border-taupe"
                      )}
                    >
                      <span>{cityObj.city}</span>
                      {active && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Preferred Navi Mumbai Locality (Select one)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {selectedCityInfo.localities.map((loc) => {
                  const active = form.preferredLocality === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, preferredLocality: loc }))
                      }
                      className={cn(
                        "rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer",
                        active
                          ? "border-terracotta bg-terracotta text-pure-white shadow-sm"
                          : "border-beige bg-ivory text-espresso hover:bg-beige/50"
                      )}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <Input
                id="onb-workplace"
                label="College or Workplace Location"
                placeholder="e.g., Manyata Tech Park, Symbiosis, DU North Campus..."
                value={form.workplaceOrCollege}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    workplaceOrCollege: e.target.value,
                  }))
                }
                leftAdornment={<Building2 className="h-4 w-4" />}
              />
              <div className="flex flex-wrap gap-1.5">
                {selectedCityInfo.popularHubs.map((hub) => (
                  <button
                    key={hub}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, workplaceOrCollege: hub }))
                    }
                    className="rounded-full border border-beige bg-ivory px-3 py-1 text-[11px] font-medium text-espresso-muted hover:border-taupe hover:text-espresso cursor-pointer"
                  >
                    + {hub}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-beige bg-ivory p-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="onb-distance"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-muted"
                >
                  <Navigation className="h-3.5 w-3.5 text-terracotta" />
                  Preferred Travelling Distance
                </label>
                <span className="text-sm font-extrabold text-navy tabular-nums">
                  Up to {form.maxTravelDistanceKm} km
                </span>
              </div>
              <input
                id="onb-distance"
                type="range"
                min={1}
                max={15}
                step={1}
                value={form.maxTravelDistanceKm}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    maxTravelDistanceKm: Number(e.target.value),
                  }))
                }
                className="w-full accent-navy cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-espresso-muted">
                <span>1 km (Walkable)</span>
                <span>8 km</span>
                <span>15 km</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Monthly Budget & Accommodation Type */}
        {stepIndex === 1 && (
          <div className="space-y-6">
            <div className="space-y-3 rounded-3xl border border-beige bg-ivory p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label
                    htmlFor="onb-budget"
                    className="text-xs font-semibold uppercase tracking-wider text-espresso-muted"
                  >
                    Monthly Rental Budget (INR)
                  </label>
                  <p className="text-xs text-espresso-muted mt-0.5">
                    Maximum monthly rent excluding refundable deposit
                  </p>
                </div>
                <span className="rounded-full bg-navy px-4 py-1.5 text-base font-extrabold text-pure-white tabular-nums">
                  {formatInr(form.monthlyBudgetMax)}/mo
                </span>
              </div>
              <input
                id="onb-budget"
                type="range"
                min={5000}
                max={45000}
                step={500}
                value={form.monthlyBudgetMax}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    monthlyBudgetMax: Number(e.target.value),
                  }))
                }
                className="w-full accent-navy cursor-pointer"
              />
              <div className="flex justify-between text-xs font-medium text-espresso-muted tabular-nums">
                <span>₹5,000</span>
                <span>₹15,000</span>
                <span>₹25,000</span>
                <span>₹45,000+</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Accommodation Type (Select one or more)
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {PROPERTY_CATEGORIES.map((category) => {
                  const selected = form.accommodationTypes.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                        selected
                          ? "border-navy bg-navy/5 ring-1 ring-navy"
                          : "border-beige bg-pure-white hover:border-taupe"
                      )}
                    >
                      <span className="text-sm font-bold text-espresso">
                        {category}
                      </span>
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border",
                          selected
                            ? "border-navy bg-navy text-pure-white"
                            : "border-taupe"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Shifting Alone/With Someone & Room Sharing */}
        {stepIndex === 2 && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Are you shifting alone or with someone?
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, shiftingWith: "alone" }))
                  }
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    form.shiftingWith === "alone"
                      ? "border-navy bg-navy/5 ring-1 ring-navy"
                      : "border-beige bg-pure-white hover:border-taupe"
                  )}
                >
                  <span className="rounded-xl bg-beige p-2.5 text-espresso">
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-espresso">
                      Shifting Alone
                    </p>
                    <p className="text-xs text-espresso-muted mt-0.5">
                      Looking for a single room, studio, or bed in shared PG
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      shiftingWith: "with_someone",
                    }))
                  }
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    form.shiftingWith === "with_someone"
                      ? "border-navy bg-navy/5 ring-1 ring-navy"
                      : "border-beige bg-pure-white hover:border-taupe"
                  )}
                >
                  <span className="rounded-xl bg-beige p-2.5 text-espresso">
                    <Users className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-espresso">
                      With Friend / Colleague
                    </p>
                    <p className="text-xs text-espresso-muted mt-0.5">
                      Twin sharing rooms, 1 BHK, or 2 BHK shared flats
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Room-Sharing Preference
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {ROOM_SHARING_OPTIONS.map((opt) => {
                  const selected = form.roomSharingPreferences.includes(
                    opt.value
                  );
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleSharing(opt.value)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                        selected
                          ? "border-navy bg-navy/5 ring-1 ring-navy"
                          : "border-beige bg-ivory/60 hover:border-taupe"
                      )}
                    >
                      <div>
                        <p className="text-sm font-bold text-espresso">
                          {opt.label}
                        </p>
                        <p className="text-xs text-espresso-muted">
                          {opt.note}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border shrink-0",
                          selected
                            ? "border-navy bg-navy text-pure-white"
                            : "border-taupe"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Required Facilities & Summary */}
        {stepIndex === 3 && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Required Facilities & Comforts
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_FACILITIES.map((facility) => {
                  const selected = form.requiredFacilities.includes(facility);
                  return (
                    <button
                      key={facility}
                      type="button"
                      onClick={() => toggleFacility(facility)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? "bg-navy text-pure-white shadow-sm"
                          : "border border-beige bg-ivory text-espresso hover:border-taupe"
                      )}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      <span>{facility}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-beige bg-beige/40 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-espresso">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Preference Summary</span>
              </div>
              <div className="grid gap-2 text-xs text-espresso-muted sm:grid-cols-2">
                <p>
                  <strong className="text-espresso">Location:</strong>{" "}
                  {form.preferredLocality || "Any"},{" "}
                  {form.preferredCity}
                </p>
                <p>
                  <strong className="text-espresso">Budget:</strong> Up to{" "}
                  {formatInr(form.monthlyBudgetMax)}/mo
                </p>
                <p>
                  <strong className="text-espresso">Stay Types:</strong>{" "}
                  {form.accommodationTypes.join(", ")}
                </p>
                <p>
                  <strong className="text-espresso">Commute:</strong> Within{" "}
                  {form.maxTravelDistanceKm} km of{" "}
                  {form.workplaceOrCollege || "city hub"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between border-t border-beige pt-5">
          <Button
            variant="outline"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>

          {stepIndex < ONBOARDING_STEPS.length - 1 ? (
            <Button
              onClick={() =>
                setStepIndex((prev) =>
                  Math.min(ONBOARDING_STEPS.length - 1, prev + 1)
                )
              }
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              isLoading={isSaving}
              rightIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Save & View Matches
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
