"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Stepper, type StepItem } from "@/components/ui/Stepper";
import { InAppCameraCapture } from "@/features/media/InAppCameraCapture";
import { InAppVideoRecorder } from "@/features/media/InAppVideoRecorder";
import { useStayora } from "@/hooks/useStayora";
import {
  COMMON_FACILITIES,
  NAVI_MUMBAI_LOCALITIES,
  PROPERTY_CATEGORIES,
  SUPPORTED_CITY,
  type NaviMumbaiLocality,
} from "@/mock-data/locations";
import type {
  AdditionalCharge,
  FoodAvailability,
  FurnishedStatus,
  NearbyPlace,
  OccupancyPreference,
  PhotoCaptureMetadata,
  Property,
  PropertyCategory,
  RoomSharingType,
  VideoCaptureMetadata,
} from "@/types";
import { cn, formatCaptureTimestamp, formatInr } from "@/utils/format";

const WIZARD_STEPS: StepItem[] = [
  { id: "type", title: "Property Type" },
  { id: "info", title: "Details & Pricing" },
  { id: "photos", title: "Photos & GPS" },
  { id: "video", title: "Walkthrough Video" },
  { id: "preview", title: "Preview & Submit" },
];

const SHARING_CHOICES: RoomSharingType[] = [
  "Single",
  "Double",
  "Triple",
  "Studio",
  "1 BHK",
  "2 BHK",
];

const VACANCY_FOR_CHOICES: OccupancyPreference[] = [
  "Male",
  "Female",
  "Family",
  "Anyone",
  "All",
  "Students",
  "Working Professionals",
  "Students & Professionals",
];

const STATION_PRESETS_BY_LOCALITY: Record<NaviMumbaiLocality, string[]> = {
  Kharghar: [
    "Kharghar Railway Station",
    "Belpada Metro Station",
    "Utsav Chowk Metro Station",
    "Central Park Metro Station",
  ],
  Belapur: [
    "CBD Belapur Railway Station",
    "Belapur Terminal Metro",
    "Seawoods Grand Central",
  ],
  Kamothe: ["Mansarovar Railway Station", "Khandeshwar Railway Station"],
  Panvel: ["Panvel Railway Junction", "Khandeshwar Railway Station"],
};

const NEARBY_TYPE_OPTIONS: NearbyPlace["type"][] = [
  "College",
  "Tech Park",
  "Bus Stop",
  "Hospital",
  "Grocery",
  "Metro",
  "Railway",
];

export function AddPropertyWizard() {
  const { currentUser, addProperty, deleteProperty, pushToast } = useStayora();

  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedProperty, setSubmittedProperty] = useState<Property | null>(
    null
  );

  // Step 1
  const [category, setCategory] = useState<PropertyCategory>("PG");

  // Step 2
  const [title, setTitle] = useState("");
  const [locality, setLocality] = useState<NaviMumbaiLocality>("Kharghar");
  const [fullAddress, setFullAddress] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("12000");
  const [securityDeposit, setSecurityDeposit] = useState("20000");
  const [maintenanceCharge, setMaintenanceCharge] = useState("500");
  const [description, setDescription] = useState("");
  const [furnishedStatus, setFurnishedStatus] =
    useState<FurnishedStatus>("Fully Furnished");
  const [totalRooms, setTotalRooms] = useState("6");
  const [availableBeds, setAvailableBeds] = useState("4");
  const [roomSharing, setRoomSharing] = useState<RoomSharingType[]>([
    "Single",
    "Double",
  ]);
  const [occupancyPreference, setOccupancyPreference] =
    useState<OccupancyPreference>("Anyone");
  const [foodAvailability, setFoodAvailability] =
    useState<FoodAvailability>("Included in Rent");
  const [amenities, setAmenities] = useState<string[]>([
    "High-Speed WiFi",
    "RO Drinking Water",
    "CCTV Security",
  ]);
  const [rules, setRules] = useState<string[]>([
    "30-day prior vacating notice",
    "No smoking inside rooms",
  ]);
  const [newRule, setNewRule] = useState("");
  const [availabilityWindow, setAvailabilityWindow] = useState<
    "immediate" | "within_15_days" | "next_month"
  >("immediate");

  // Step 2 — Landmarks, Nearest Station & Essential Terms
  const [landmark, setLandmark] = useState("");
  const [stationName, setStationName] = useState(
    "Kharghar Railway Station"
  );
  const [stationType, setStationType] = useState<"Railway" | "Metro">(
    "Railway"
  );
  const [stationDistanceKm, setStationDistanceKm] = useState("1.0");
  const [stationWalkMin, setStationWalkMin] = useState("10");
  const [extraNearbyPlaces, setExtraNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newPlaceType, setNewPlaceType] =
    useState<NearbyPlace["type"]>("College");
  const [newPlaceDistance, setNewPlaceDistance] = useState("1.2");

  const [noticePeriodDays, setNoticePeriodDays] = useState("30");
  const [lockInMonths, setLockInMonths] = useState("2");
  const [electricityBilling, setElectricityBilling] = useState<
    "included" | "meter" | "fixed"
  >("meter");
  const [electricityFixedInr, setElectricityFixedInr] = useState("800");
  const [agreementChargeInr, setAgreementChargeInr] = useState("0");

  // Step 3 & 4 (Photos + GPS + Timestamp)
  const [photos, setPhotos] = useState<PhotoCaptureMetadata[]>([]);

  // Step 5 (Video)
  const [video, setVideo] = useState<VideoCaptureMetadata | undefined>(
    undefined
  );

  if (!currentUser) return null;

  const toggleSharing = (item: RoomSharingType) => {
    setRoomSharing((prev) => {
      const exists = prev.includes(item);
      const next = exists ? prev.filter((x) => x !== item) : [...prev, item];
      return next.length > 0 ? next : [item];
    });
  };

  const toggleAmenity = (facility: string) => {
    setAmenities((prev) =>
      prev.includes(facility)
        ? prev.filter((x) => x !== facility)
        : [...prev, facility]
    );
  };

  const addCustomRule = () => {
    const trimmed = newRule.trim();
    if (!trimmed) return;
    setRules((prev) => [...prev, trimmed]);
    setNewRule("");
  };

  const addNearbyLandmark = () => {
    const name = newPlaceName.trim();
    if (!name) return;
    const dist = Math.max(0.1, Number(newPlaceDistance) || 1.0);
    setExtraNearbyPlaces((prev) => [
      ...prev,
      {
        name,
        type: newPlaceType,
        distanceKm: Number(dist.toFixed(1)),
        walkMinutes: Math.max(2, Math.round(dist * 11)),
      },
    ]);
    setNewPlaceName("");
  };

  const validateCurrentStep = (): boolean => {
    setError(null);

    if (stepIndex === 1) {
      if (title.trim().length < 2) {
        setError("Please enter a property title (at least 2 characters).");
        return false;
      }
      if (fullAddress.trim().length < 3) {
        setError("Please enter the property address.");
        return false;
      }
      if (stationName.trim().length < 2) {
        setError("Please enter the nearest railway or metro station.");
        return false;
      }
      if (Number(monthlyRent) < 1000) {
        setError("Please enter a valid monthly rent in INR (at least ₹1,000).");
        return false;
      }
      if (description.trim().length < 5) {
        setError("Please add a short property description.");
        return false;
      }
    }

    if (stepIndex === 2 && photos.length === 0) {
      setError(
        "Please capture at least 1 property photo using the in-app camera (or Simulate Field Photo)."
      );
      return false;
    }

    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setStepIndex((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
  };

  const handleSubmitListing = async () => {
    if (!validateCurrentStep()) return;
    setIsSubmitting(true);
    try {
      const maint = Number(maintenanceCharge) || 0;
      const stationDist = Math.max(0.1, Number(stationDistanceKm) || 1.0);
      const walkMins = Math.max(1, Number(stationWalkMin) || Math.round(stationDist * 11));

      const additionalCharges: AdditionalCharge[] = [];
      if (maint > 0) {
        additionalCharges.push({
          label: "Monthly Maintenance",
          amountInr: maint,
          frequency: "Monthly",
        });
      }
      if (electricityBilling === "meter") {
        additionalCharges.push({
          label: "Electricity (Sub-meter)",
          amountInr: 0,
          frequency: "As per meter",
        });
      } else if (electricityBilling === "fixed") {
        additionalCharges.push({
          label: "Electricity (Fixed)",
          amountInr: Number(electricityFixedInr) || 0,
          frequency: "Monthly",
        });
      } else {
        additionalCharges.push({
          label: "Electricity Bill",
          amountInr: 0,
          frequency: "Monthly",
        });
      }
      const agreementAmt = Number(agreementChargeInr) || 0;
      if (agreementAmt > 0) {
        additionalCharges.push({
          label: "Agreement / Onboarding Fee",
          amountInr: agreementAmt,
          frequency: "One-time",
        });
      }

      const nearbyPlaces: NearbyPlace[] = [
        {
          name: stationName.trim(),
          type: stationType,
          distanceKm: Number(stationDist.toFixed(1)),
          walkMinutes: walkMins,
        },
        ...(landmark.trim()
          ? [
              {
                name: landmark.trim(),
                type: "Bus Stop" as const,
                distanceKm: 0.2,
                walkMinutes: 3,
              },
            ]
          : []),
        ...extraNearbyPlaces,
      ];

      const formattedAddress = landmark.trim()
        ? `${fullAddress.trim()} (Near ${landmark.trim()})`
        : fullAddress.trim();

      const providerType =
        currentUser.providerSubtype === "BROKER"
          ? "Property Broker"
          : "PG Owner";

      const res = await stayoraApi.properties.create(
        {
          title: title.trim(),
          category,
          city: SUPPORTED_CITY,
          locality,
          fullAddress: formattedAddress,
          monthlyRent: Number(monthlyRent),
          securityDeposit: Number(securityDeposit) || 0,
          maintenanceCharge: maint,
          additionalCharges,
          totalRooms: Number(totalRooms) || 1,
          roomSharing,
          availableBeds: Number(availableBeds) || 1,
          occupancyPreference,
          furnishedStatus,
          foodAvailability,
          amenities,
          rules,
          description: description.trim(),
          photos,
          video,
          nearbyPlaces,
          distanceToHubKm: Number(stationDist.toFixed(1)),
          availableFrom:
            availabilityWindow === "immediate"
              ? "Immediate"
              : availabilityWindow === "within_15_days"
                ? "Within 15 Days"
                : "Next Month",
          availabilityWindow,
          noticePeriodDays: Math.max(0, Number(noticePeriodDays) || 30),
          lockInMonths: Math.max(0, Number(lockInMonths) || 0),
          providerType,
        },
        currentUser
      );

      addProperty(res.data);
      setSubmittedProperty(res.data);
      pushToast("Listing submitted! Status set to Pending Review.", "success");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedProperty) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card elevated className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf5ef] text-success">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <Badge variant="warning">Pending Review</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
              Property Listing Submitted!
            </h1>
            <p className="text-sm text-espresso-muted max-w-md mx-auto">
              <strong>{submittedProperty.title}</strong> ({submittedProperty.locality},{" "}
              {submittedProperty.city}) has been added to{" "}
              <strong>My Properties</strong> with{" "}
              <strong>{submittedProperty.photos.length} field-captured photo(s)</strong>{" "}
              {submittedProperty.video ? "and 1 walkthrough video " : ""}
              for review.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/provider/properties">
              <Button size="lg">Go to My Properties</Button>
            </Link>
            <Link href={`/properties/${submittedProperty.id}`}>
              <Button variant="outline" size="lg">
                Preview Listing
              </Button>
            </Link>
            <Link href="/provider">
              <Button variant="ghost" size="lg">
                Provider Home
              </Button>
            </Link>
            <Button
              type="button"
              variant="danger"
              size="lg"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={async () => {
                await stayoraApi.properties.remove(submittedProperty.id);
                deleteProperty(submittedProperty.id);
                setSubmittedProperty(null);
                setStepIndex(0);
                pushToast("Vacancy deleted from your listings.", "info");
              }}
            >
              Delete Vacancy
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/provider"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Provider Home
        </Link>
        <Badge variant="beige">
          Navi Mumbai • Panvel, Kamothe, Belapur, Kharghar
        </Badge>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
          Add New Property Listing
        </h1>
        <p className="text-sm text-espresso-muted">
          Guided camera-verified listing flow with GPS &amp; timestamp metadata.
        </p>
      </div>

      <Stepper
        steps={WIZARD_STEPS}
        currentIndex={stepIndex}
        onStepClick={(idx) => setStepIndex(idx)}
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-[#fbeceb] p-3.5 text-xs font-medium text-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Card elevated className="p-6 sm:p-8 space-y-6">
        {/* Step 1: Select Property Type */}
        {stepIndex === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-espresso">
                Step 1: Select Property Type
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Choose the accommodation category you are listing in Navi Mumbai.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROPERTY_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-navy bg-navy/5 ring-1 ring-navy"
                        : "border-beige bg-ivory/70 hover:border-taupe"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl",
                          active
                            ? "bg-navy text-pure-white"
                            : "bg-beige text-espresso"
                        )}
                      >
                        <Building2 className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-bold text-espresso">
                        {cat}
                      </span>
                    </div>
                    {active && <Check className="h-4 w-4 text-navy" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Property Information */}
        {stepIndex === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-espresso">
                Step 2: Property Information &amp; Pricing
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Provide transparent monthly rent, security deposit, and house
                rules.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="wiz-title"
                label="Property Title *"
                placeholder="e.g., 1BHK Flat or Harmony Comfort PG — Kharghar Sector 10"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                required
              />

              <Select
                id="wiz-locality"
                label="Navi Mumbai Locality *"
                value={locality}
                onChange={(e) => {
                  const nextLoc = e.target.value as NaviMumbaiLocality;
                  setLocality(nextLoc);
                  const firstPreset = STATION_PRESETS_BY_LOCALITY[nextLoc]?.[0];
                  if (firstPreset) setStationName(firstPreset);
                }}
              >
                {NAVI_MUMBAI_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="wiz-address"
                label="Complete Address *"
                placeholder="Plot / Building Name, Sector, Navi Mumbai PIN"
                value={fullAddress}
                onChange={(e) => {
                  setFullAddress(e.target.value);
                  if (error) setError(null);
                }}
                leftAdornment={<MapPin className="h-4 w-4" />}
                required
              />

              <Input
                id="wiz-landmark"
                label="Nearby Landmark / Main Road"
                placeholder="e.g., Opposite Utsav Chowk / Near Little World Mall"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>

            {/* Nearest Station & Nearby Places */}
            <div className="rounded-3xl border border-beige bg-ivory p-4 sm:p-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-espresso">
                  Nearest Station &amp; Commute Details *
                </p>
                <p className="text-[11px] text-espresso-muted">
                  Help students &amp; professionals gauge daily station and campus travel time.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {STATION_PRESETS_BY_LOCALITY[locality].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setStationName(preset);
                      setStationType(
                        preset.toLowerCase().includes("metro")
                          ? "Metro"
                          : "Railway"
                      );
                    }}
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                      stationName === preset
                        ? "bg-navy text-pure-white"
                        : "border border-beige bg-pure-white text-espresso hover:border-taupe"
                    )}
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <Input
                    id="wiz-station-name"
                    label="Nearest Railway / Metro Station *"
                    placeholder="e.g., Kharghar Railway Station"
                    value={stationName}
                    onChange={(e) => {
                      setStationName(e.target.value);
                      if (error) setError(null);
                    }}
                    required
                  />
                </div>
                <div className="sm:col-span-3">
                  <Select
                    id="wiz-station-type"
                    label="Station Type"
                    value={stationType}
                    onChange={(e) =>
                      setStationType(e.target.value as "Railway" | "Metro")
                    }
                  >
                    <option value="Railway">Railway</option>
                    <option value="Metro">Metro</option>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="wiz-station-dist"
                    type="number"
                    step="0.1"
                    min="0.1"
                    label="Dist (km)"
                    value={stationDistanceKm}
                    onChange={(e) => setStationDistanceKm(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="wiz-station-walk"
                    type="number"
                    min="1"
                    label="Walk (min)"
                    value={stationWalkMin}
                    onChange={(e) => setStationWalkMin(e.target.value)}
                  />
                </div>
              </div>

              {/* Additional Landmarks / Colleges / Tech Parks */}
              <div className="space-y-2 border-t border-beige pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  Other Nearby Landmarks (Colleges, Bus Stops, Hospitals, Markets)
                </p>
                <div className="grid gap-2 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-5">
                    <Input
                      id="wiz-extra-place"
                      placeholder="e.g., NIFT Campus / MGM Hospital / D-Mart"
                      value={newPlaceName}
                      onChange={(e) => setNewPlaceName(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Select
                      id="wiz-extra-type"
                      value={newPlaceType}
                      onChange={(e) =>
                        setNewPlaceType(e.target.value as NearbyPlace["type"])
                      }
                    >
                      {NEARBY_TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      id="wiz-extra-dist"
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="km"
                      value={newPlaceDistance}
                      onChange={(e) => setNewPlaceDistance(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={addNearbyLandmark}
                      leftIcon={<Plus className="h-4 w-4" />}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {extraNearbyPlaces.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {extraNearbyPlaces.map((place, idx) => (
                      <span
                        key={`${place.type}-${place.name}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-3 py-1 text-xs text-espresso"
                      >
                        <span className="font-bold text-terracotta">
                          {place.type}:
                        </span>
                        <span>
                          {place.name} ({place.distanceKm} km)
                        </span>
                        <button
                          type="button"
                          aria-label="Remove landmark"
                          onClick={() =>
                            setExtraNearbyPlaces((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-espresso-muted hover:text-danger cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="wiz-rent"
                type="number"
                label="Monthly Rent (INR) *"
                value={monthlyRent}
                onChange={(e) => {
                  setMonthlyRent(e.target.value);
                  if (error) setError(null);
                }}
                min={1000}
                required
              />
              <Input
                id="wiz-deposit"
                type="number"
                label="Security Deposit (INR)"
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                min={0}
              />
              <Input
                id="wiz-maint"
                type="number"
                label="Maintenance Charges (INR/mo)"
                value={maintenanceCharge}
                onChange={(e) => setMaintenanceCharge(e.target.value)}
                min={0}
              />
            </div>

            {/* Rental Terms & Utility Charges */}
            <div className="grid gap-4 sm:grid-cols-4">
              <Input
                id="wiz-notice"
                type="number"
                label="Notice Period (Days)"
                value={noticePeriodDays}
                onChange={(e) => setNoticePeriodDays(e.target.value)}
                min={0}
              />
              <Input
                id="wiz-lockin"
                type="number"
                label="Lock-in Period (Months)"
                value={lockInMonths}
                onChange={(e) => setLockInMonths(e.target.value)}
                min={0}
              />
              <Select
                id="wiz-electricity"
                label="Electricity Billing"
                value={electricityBilling}
                onChange={(e) =>
                  setElectricityBilling(
                    e.target.value as "included" | "meter" | "fixed"
                  )
                }
              >
                <option value="meter">As per Sub-meter</option>
                <option value="included">Included in Rent</option>
                <option value="fixed">Fixed Monthly</option>
              </Select>
              {electricityBilling === "fixed" ? (
                <Input
                  id="wiz-elec-amt"
                  type="number"
                  label="Electricity (INR/mo)"
                  value={electricityFixedInr}
                  onChange={(e) => setElectricityFixedInr(e.target.value)}
                  min={0}
                />
              ) : (
                <Input
                  id="wiz-agreement"
                  type="number"
                  label="One-Time Agreement (INR)"
                  value={agreementChargeInr}
                  onChange={(e) => setAgreementChargeInr(e.target.value)}
                  min={0}
                />
              )}
            </div>

            <Textarea
              id="wiz-desc"
              label="Property Description *"
              rows={3}
              placeholder="Describe room ventilation, transit distance, nearby colleges/IT hubs, and vibe..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              required
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                id="wiz-furnished"
                label="Furnishing"
                value={furnishedStatus}
                onChange={(e) =>
                  setFurnishedStatus(e.target.value as FurnishedStatus)
                }
              >
                <option value="Fully Furnished">Fully Furnished</option>
                <option value="Semi Furnished">Semi Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </Select>

              <Input
                id="wiz-rooms"
                type="number"
                label="Number of Rooms"
                value={totalRooms}
                onChange={(e) => setTotalRooms(e.target.value)}
                min={1}
              />

              <Input
                id="wiz-beds"
                type="number"
                label="Available Beds / Units"
                value={availableBeds}
                onChange={(e) => setAvailableBeds(e.target.value)}
                min={1}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                id="wiz-food"
                label="Food Availability"
                value={foodAvailability}
                onChange={(e) =>
                  setFoodAvailability(e.target.value as FoodAvailability)
                }
              >
                <option value="Included in Rent">Included in Rent</option>
                <option value="Optional Mess">Optional Mess</option>
                <option value="Self-Cooking Kitchen">
                  Self-Cooking Kitchen
                </option>
                <option value="Not Available">Not Available</option>
              </Select>

              <Select
                id="wiz-avail"
                label="Availability"
                value={availabilityWindow}
                onChange={(e) =>
                  setAvailabilityWindow(
                    e.target.value as
                      | "immediate"
                      | "within_15_days"
                      | "next_month"
                  )
                }
              >
                <option value="immediate">Immediate Move-in</option>
                <option value="within_15_days">Within 15 Days</option>
                <option value="next_month">Next Month</option>
              </Select>
            </div>

            {/* Vacancy Suitable For: Male / Female / Family / Anyone / All */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Vacancy Suitable For (Male / Female / Family / Anyone / All) *
              </p>
              <div className="flex flex-wrap gap-2">
                {VACANCY_FOR_CHOICES.map((opt) => {
                  const active = occupancyPreference === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setOccupancyPreference(opt)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "bg-navy text-pure-white shadow-sm"
                          : "border border-beige bg-ivory text-espresso hover:border-taupe"
                      )}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Room Sharing Arrangements */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Room-Sharing Arrangements
              </p>
              <div className="flex flex-wrap gap-2">
                {SHARING_CHOICES.map((choice) => {
                  const active = roomSharing.includes(choice);
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => toggleSharing(choice)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                        active
                          ? "bg-navy text-pure-white"
                          : "border border-beige bg-ivory text-espresso"
                      )}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Amenities
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_FACILITIES.map((item) => {
                  const active = amenities.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleAmenity(item)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                        active
                          ? "bg-terracotta text-pure-white"
                          : "border border-beige bg-ivory text-espresso"
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Property Rules */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Property Rules
              </p>
              <div className="flex gap-2">
                <Input
                  id="wiz-rule"
                  placeholder="Add a house rule (e.g., Visitors allowed till 9 PM)"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCustomRule}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {rules.map((rule, idx) => (
                  <span
                    key={`${rule}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-ivory px-3 py-1 text-xs text-espresso"
                  >
                    <span>{rule}</span>
                    <button
                      type="button"
                      aria-label="Remove rule"
                      onClick={() =>
                        setRules((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-espresso-muted hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 & 4: In-App Camera, GPS & Watermark */}
        {stepIndex === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-espresso">
                Step 3 &amp; 4: Property Photos, GPS &amp; Timestamp
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Capture live photos inside Stayora with location &amp; timestamp
                watermark metadata.
              </p>
            </div>
            <InAppCameraCapture
              locality={locality}
              photos={photos}
              onChange={(nextPhotos) => {
                setPhotos(nextPhotos);
                if (error && nextPhotos.length > 0) setError(null);
              }}
            />
          </div>
        )}

        {/* Step 5: Property Video Walkthrough */}
        {stepIndex === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-espresso">
                Step 5: Property Walkthrough Video (Optional)
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Record a short room walkthrough using the in-app camera where
                supported.
              </p>
            </div>
            <InAppVideoRecorder
              locality={locality}
              video={video}
              onChange={setVideo}
            />
          </div>
        )}

        {/* Step 6: Property Preview */}
        {stepIndex === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-espresso">
                Step 6: Preview Listing Before Submission
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Confirm rent, deposit, location metadata, and captured photos.
              </p>
            </div>

            <div className="rounded-3xl border border-beige bg-ivory p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{category}</Badge>
                    <Badge variant="terracotta">
                      For: {occupancyPreference}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-extrabold text-espresso mt-1.5">
                    {title}
                  </h3>
                  <p className="text-xs text-espresso-muted">
                    {fullAddress}
                    {landmark.trim() ? ` (Near ${landmark.trim()})` : ""} •{" "}
                    {locality}, {SUPPORTED_CITY}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-2xl font-extrabold text-navy">
                    {formatInr(Number(monthlyRent) || 0)}/mo
                  </p>
                  <p className="text-xs text-espresso-muted">
                    Deposit {formatInr(Number(securityDeposit) || 0)} • Maint{" "}
                    {formatInr(Number(maintenanceCharge) || 0)}
                  </p>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 rounded-2xl border border-beige bg-pure-white p-3 text-xs">
                <div>
                  <span className="text-espresso-muted">Nearest Station: </span>
                  <strong className="text-espresso">
                    {stationName} ({stationDistanceKm} km)
                  </strong>
                </div>
                <div>
                  <span className="text-espresso-muted">Notice / Lock-in: </span>
                  <strong className="text-espresso">
                    {noticePeriodDays} days • {lockInMonths} mo
                  </strong>
                </div>
                <div>
                  <span className="text-espresso-muted">Electricity: </span>
                  <strong className="text-espresso">
                    {electricityBilling === "included"
                      ? "Included"
                      : electricityBilling === "fixed"
                        ? `${formatInr(Number(electricityFixedInr) || 0)}/mo`
                        : "As per meter"}
                  </strong>
                </div>
              </div>

              <p className="text-sm text-espresso-muted">{description}</p>

              <div className="flex flex-wrap gap-1.5">
                {amenities.map((a) => (
                  <Badge key={a} variant="beige">
                    {a}
                  </Badge>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-beige bg-pure-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-2.5 text-[11px] text-espresso-muted space-y-0.5">
                      <p className="font-bold text-espresso">{photo.caption}</p>
                      <p className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatCaptureTimestamp(photo.capturedAt)}
                      </p>
                      {photo.gps && (
                        <p className="text-success font-medium">
                          GPS: {photo.gps.lat.toFixed(4)},{" "}
                          {photo.gps.lng.toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {video && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-espresso">
                    Recorded Walkthrough Video ({video.durationSeconds}s)
                  </p>
                  <video
                    src={video.url}
                    controls
                    className="w-full max-h-60 rounded-2xl border border-beige bg-espresso"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-[#fbeceb] p-3.5 text-xs font-medium text-danger"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="flex items-center justify-between border-t border-beige pt-5">
          <Button
            type="button"
            variant="outline"
            disabled={stepIndex === 0}
            onClick={() => {
              setError(null);
              setStepIndex((prev) => Math.max(0, prev - 1));
            }}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>

          {stepIndex < WIZARD_STEPS.length - 1 ? (
            <Button
              type="button"
              onClick={goNext}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              isLoading={isSubmitting}
              onClick={handleSubmitListing}
              rightIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Submit Listing
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
