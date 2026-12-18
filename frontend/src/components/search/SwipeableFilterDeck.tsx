"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  Home,
  IndianRupee,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  Sparkles,
  User,
  Users,
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import {
  COMMON_FACILITIES,
  INDIAN_CITIES,
  SUPPORTED_CITY,
} from "@/mock-data/locations";
import type {
  FoodAvailability,
  PropertyCategory,
  RoomSharingType,
} from "@/types";
import { cn, formatInr } from "@/utils/format";
import {
  DEFAULT_SEARCH_FILTERS,
  filterAndSortProperties,
} from "@/utils/matching";

const CARD_META = [
  { id: "locality", title: "Choose Locality", badge: "1 / 6 • Navi Mumbai" },
  { id: "budget", title: "Monthly Budget", badge: "2 / 6 • INR Rent" },
  { id: "type", title: "Stay Category", badge: "3 / 6 • Stay Type" },
  { id: "sharing", title: "Room Sharing", badge: "4 / 6 • Occupancy" },
  { id: "commute", title: "Commute & Food", badge: "5 / 6 • Daily Fit" },
  { id: "amenities", title: "Amenities & Search", badge: "6 / 6 • Ready" },
] as const;

const LOCALITY_CARDS = [
  {
    value: "",
    label: "All Navi Mumbai",
    sub: "Panvel, Kamothe, Belapur & Kharghar",
  },
  {
    value: "Kharghar",
    label: "Kharghar",
    sub: "NIFT, NMIMS, Central Park Metro",
  },
  {
    value: "Belapur",
    label: "Belapur",
    sub: "CBD Corporate Towers & Station",
  },
  {
    value: "Kamothe",
    label: "Kamothe",
    sub: "MGM Hospital & Mansarovar Node",
  },
  {
    value: "Panvel",
    label: "Panvel",
    sub: "Panvel Jn & Pillai Campus",
  },
];

const BUDGET_PRESETS = [
  { label: "Budget Friendly", value: 10000, sub: "Up to ₹10,000/mo" },
  { label: "Balanced Comfort", value: 15000, sub: "Up to ₹15,000/mo" },
  { label: "Private Studio / 1 BHK", value: 22000, sub: "Up to ₹22,000/mo" },
  { label: "Flexible Premium", value: 45000, sub: "Up to ₹45,000/mo" },
];

const CATEGORY_CARDS: Array<{
  value: PropertyCategory | "All";
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "All", label: "All Stays", sub: "Show every stay type", icon: Sparkles },
  { value: "PG", label: "PG", sub: "Meals & housekeeping", icon: BedDouble },
  { value: "Flat", label: "Flat", sub: "Independent 1–2 BHK", icon: Building2 },
  { value: "Hostel", label: "Hostel", sub: "Student sharing rooms", icon: Home },
  { value: "Co-living", label: "Co-living", sub: "Private suites & lounge", icon: Sparkles },
  { value: "Shared Accommodation", label: "Shared Room", sub: "Flatmate rooms", icon: Users },
];

const SHARING_CARDS: Array<RoomSharingType | "All"> = [
  "All",
  "Single",
  "Double",
  "Triple",
  "Studio",
  "1 BHK",
  "2 BHK",
];

const FOOD_CARDS: Array<{ value: FoodAvailability | "All"; label: string }> = [
  { value: "All", label: "Any Food Option" },
  { value: "Included in Rent", label: "Meals Included" },
  { value: "Optional Mess", label: "Optional Mess" },
  { value: "Self-Cooking Kitchen", label: "Self-Cooking" },
];

const DISTANCE_PILLS = [2, 5, 8, 12, 15];

export function SwipeableFilterDeck() {
  const router = useRouter();
  const {
    approvedProperties,
    preferences,
    savePreferences,
    addRecentSearch,
  } = useStayora();

  const [cardIndex, setCardIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const [locality, setLocality] = useState<string>("");
  const [maxRent, setMaxRent] = useState<number>(25000);
  const [category, setCategory] = useState<PropertyCategory | "All">("All");
  const [roomSharing, setRoomSharing] = useState<RoomSharingType | "All">("All");
  const [shiftingWith, setShiftingWith] = useState<"alone" | "with_someone">(
    "alone"
  );
  const [workplaceOrCollege, setWorkplaceOrCollege] = useState<string>("");
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(15);
  const [foodAvailability, setFoodAvailability] = useState<
    FoodAvailability | "All"
  >("All");
  const [amenities, setAmenities] = useState<string[]>([]);

  const hubs = INDIAN_CITIES[0]?.popularHubs ?? [];

  const liveMatchCount = useMemo(() => {
    return filterAndSortProperties(
      approvedProperties,
      {
        ...DEFAULT_SEARCH_FILTERS,
        city: SUPPORTED_CITY,
        locality: locality || "All",
        category,
        maxRent,
        roomSharing,
        foodAvailability,
        maxDistanceKm,
        amenities,
      },
      preferences
    ).length;
  }, [
    approvedProperties,
    locality,
    category,
    maxRent,
    roomSharing,
    foodAvailability,
    maxDistanceKm,
    amenities,
    preferences,
  ]);

  const toggleAmenity = (facility: string) => {
    setAmenities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  };

  const handleReset = () => {
    setLocality("");
    setMaxRent(25000);
    setCategory("All");
    setRoomSharing("All");
    setShiftingWith("alone");
    setWorkplaceOrCollege("");
    setMaxDistanceKm(15);
    setFoodAvailability("All");
    setAmenities([]);
    setCardIndex(0);
  };

  const handleSearchProperties = () => {
    savePreferences({
      ...preferences,
      preferredCity: SUPPORTED_CITY,
      preferredLocality: locality,
      monthlyBudgetMax: maxRent,
      accommodationTypes:
        category === "All" ? preferences.accommodationTypes : [category],
      shiftingWith,
      roomSharingPreferences:
        roomSharing === "All"
          ? preferences.roomSharingPreferences
          : [roomSharing],
      workplaceOrCollege: workplaceOrCollege.trim(),
      maxTravelDistanceKm: maxDistanceKm,
      requiredFacilities: amenities,
      completedAt: new Date().toISOString(),
    });

    const params = new URLSearchParams();
    params.set("city", SUPPORTED_CITY);
    if (locality) params.set("locality", locality);
    if (maxRent) params.set("maxRent", String(maxRent));
    if (category !== "All") params.set("category", category);
    if (roomSharing !== "All") params.set("roomSharing", roomSharing);
    params.set("shiftingWith", shiftingWith);
    if (workplaceOrCollege.trim()) params.set("hub", workplaceOrCollege.trim());
    params.set("maxDistance", String(maxDistanceKm));
    if (foodAvailability !== "All") params.set("food", foodAvailability);
    if (amenities.length > 0) params.set("amenities", amenities.join(","));

    addRecentSearch({
      label: `${category === "All" ? "Stays" : category} in ${
        locality || "Navi Mumbai"
      } under ${formatInr(maxRent)}`,
      city: SUPPORTED_CITY,
      category,
      maxRent,
    });

    router.push(`/search?${params.toString()}`);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest("button") ||
      target.closest("input") ||
      target.closest("a")
    ) {
      return;
    }
    dragStartX.current = e.clientX;
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    setDragOffset(Math.max(-160, Math.min(160, delta)));
  };

  const finishDrag = () => {
    if (!isDragging) return;
    if (dragOffset < -65 && cardIndex < CARD_META.length - 1) {
      setCardIndex((prev) => prev + 1);
    } else if (dragOffset > 65 && cardIndex > 0) {
      setCardIndex((prev) => prev - 1);
    }
    setDragOffset(0);
    setIsDragging(false);
    dragStartX.current = null;
  };

  const currentMeta = CARD_META[cardIndex];
  const tiltDeg = Number((dragOffset * 0.045).toFixed(2));

  return (
    <section className="space-y-5">
      {/* Top Interactive Summary Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-3xl border border-beige bg-pure-white px-5 py-4 shadow-soft">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta mr-1">
            Your Filter Cards:
          </span>
          <button
            type="button"
            onClick={() => setCardIndex(0)}
            className="rounded-full bg-ivory border border-beige px-3 py-1 text-xs font-semibold text-espresso hover:border-navy cursor-pointer"
          >
            {locality || "All Navi Mumbai"}
          </button>
          <button
            type="button"
            onClick={() => setCardIndex(1)}
            className="rounded-full bg-ivory border border-beige px-3 py-1 text-xs font-semibold text-navy tabular-nums hover:border-navy cursor-pointer"
          >
            ≤ {formatInr(maxRent)}/mo
          </button>
          <button
            type="button"
            onClick={() => setCardIndex(2)}
            className="rounded-full bg-ivory border border-beige px-3 py-1 text-xs font-semibold text-espresso hover:border-navy cursor-pointer"
          >
            {category === "All" ? "Any Stay Type" : category}
          </button>
          <button
            type="button"
            onClick={() => setCardIndex(3)}
            className="rounded-full bg-ivory border border-beige px-3 py-1 text-xs font-semibold text-espresso hover:border-navy cursor-pointer"
          >
            {roomSharing === "All" ? "Any Sharing" : roomSharing} •{" "}
            {shiftingWith === "alone" ? "Alone" : "With Someone"}
          </button>
          {amenities.length > 0 && (
            <button
              type="button"
              onClick={() => setCardIndex(5)}
              className="rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso hover:bg-taupe/40 cursor-pointer"
            >
              {amenities.length} Amenities
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Badge variant="success" className="tabular-nums">
            {liveMatchCount} {liveMatchCount === 1 ? "stay" : "stays"} match
          </Badge>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-espresso-muted hover:bg-ivory cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <Button
            size="sm"
            onClick={handleSearchProperties}
            leftIcon={<Search className="h-3.5 w-3.5" />}
          >
            Search Properties
          </Button>
        </div>
      </div>

      {/* Swipeable Stacked Card Deck */}
      <div className="relative mx-auto max-w-3xl pb-6">
        {/* Stacked Background Cards (Visual Depth) */}
        {cardIndex < CARD_META.length - 2 && (
          <div className="pointer-events-none absolute inset-x-6 bottom-0 top-6 rounded-[2rem] border border-beige bg-beige/40 transition-transform duration-300" />
        )}
        {cardIndex < CARD_META.length - 1 && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 top-3 rounded-[2rem] border border-beige bg-pure-white/80 shadow-soft transition-transform duration-300" />
        )}

        {/* Active Swipeable Card */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onPointerLeave={finishDrag}
          style={{
            transform: `translateX(${dragOffset}px) rotate(${tiltDeg}deg)`,
            transition: isDragging
              ? "none"
              : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative z-10 select-none touch-pan-y rounded-[2rem] border border-beige bg-pure-white p-6 sm:p-8 shadow-card cursor-grab active:cursor-grabbing"
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige pb-4">
            <div className="space-y-0.5">
              <Badge variant="beige">{currentMeta.badge}</Badge>
              <h2 className="text-xl sm:text-2xl font-extrabold text-espresso pt-1">
                {currentMeta.title}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              {CARD_META.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Jump to ${item.title}`}
                  onClick={() => setCardIndex(idx)}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-200 cursor-pointer",
                    idx === cardIndex
                      ? "w-7 bg-navy"
                      : idx < cardIndex
                        ? "w-2.5 bg-terracotta"
                        : "w-2.5 bg-beige hover:bg-taupe"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Card Body */}
          <div className="py-6 min-h-[260px] flex flex-col justify-center">
            {/* Card 1: Locality */}
            {cardIndex === 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {LOCALITY_CARDS.map((item) => {
                  const active = locality === item.value;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setLocality(item.value);
                        setCardIndex(1);
                      }}
                      className={cn(
                        "flex flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                        active
                          ? "border-navy bg-navy text-pure-white shadow-soft"
                          : "border-beige bg-ivory/75 text-espresso hover:border-taupe hover:-translate-y-0.5"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <MapPin
                          className={cn(
                            "h-4 w-4",
                            active ? "text-beige" : "text-terracotta"
                          )}
                        />
                        {active && <Check className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{item.label}</p>
                        <p
                          className={cn(
                            "text-[11px] mt-0.5",
                            active ? "text-beige/90" : "text-espresso-muted"
                          )}
                        >
                          {item.sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Card 2: Monthly Budget */}
            {cardIndex === 1 && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  {BUDGET_PRESETS.map((preset) => {
                    const active = maxRent === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setMaxRent(preset.value)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                          active
                            ? "border-navy bg-navy text-pure-white shadow-soft"
                            : "border-beige bg-ivory/75 text-espresso hover:border-taupe"
                        )}
                      >
                        <div>
                          <p className="text-sm font-bold">{preset.label}</p>
                          <p
                            className={cn(
                              "text-xs mt-0.5 tabular-nums",
                              active ? "text-beige/90" : "text-espresso-muted"
                            )}
                          >
                            {preset.sub}
                          </p>
                        </div>
                        <IndianRupee
                          className={cn(
                            "h-5 w-5",
                            active ? "text-beige" : "text-terracotta"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-espresso-muted">
                      Fine-tune Monthly Budget
                    </span>
                    <span className="rounded-full bg-navy px-3 py-1 font-extrabold text-pure-white tabular-nums">
                      Up to {formatInr(maxRent)}/mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min={6000}
                    max={45000}
                    step={500}
                    value={maxRent}
                    onChange={(e) => setMaxRent(Number(e.target.value))}
                    className="w-full accent-navy cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* Card 3: Accommodation Type */}
            {cardIndex === 2 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CATEGORY_CARDS.map((item) => {
                  const Icon = item.icon;
                  const active = category === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setCategory(item.value);
                        if (
                          item.value === "Flat" &&
                          (roomSharing === "Single" ||
                            roomSharing === "Double" ||
                            roomSharing === "Triple" ||
                            roomSharing === "Studio")
                        ) {
                          setRoomSharing("All");
                        } else if (
                          (item.value === "PG" || item.value === "Hostel") &&
                          (roomSharing === "1 BHK" || roomSharing === "2 BHK")
                        ) {
                          setRoomSharing("All");
                        }
                        setCardIndex(3);
                      }}
                      className={cn(
                        "flex flex-col justify-between gap-2.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                        active
                          ? "border-navy bg-navy text-pure-white shadow-soft"
                          : "border-beige bg-ivory/75 text-espresso hover:border-taupe hover:-translate-y-0.5"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          active ? "text-beige" : "text-terracotta"
                        )}
                      />
                      <div>
                        <p className="text-sm font-bold">{item.label}</p>
                        <p
                          className={cn(
                            "text-[11px] mt-0.5",
                            active ? "text-beige/90" : "text-espresso-muted"
                          )}
                        >
                          {item.sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Card 4: Room Sharing & Shifting Companion */}
            {cardIndex === 3 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    Room-Sharing Arrangement
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SHARING_CARDS.filter((opt) => {
                      if (opt === "All") return true;
                      if (category === "Flat") {
                        return opt === "1 BHK" || opt === "2 BHK";
                      }
                      if (category === "PG" || category === "Hostel") {
                        return (
                          opt === "Single" ||
                          opt === "Double" ||
                          opt === "Triple"
                        );
                      }
                      return true;
                    }).map((opt) => {
                      const active = roomSharing === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setRoomSharing(opt)}
                          className={cn(
                            "rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                            active
                              ? "border-navy bg-navy text-pure-white"
                              : "border-beige bg-ivory text-espresso hover:border-taupe"
                          )}
                        >
                          {opt === "All" ? "Any Sharing" : opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    Are you shifting alone or with someone?
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setShiftingWith("alone")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-bold transition-all cursor-pointer",
                        shiftingWith === "alone"
                          ? "border-navy bg-navy text-pure-white"
                          : "border-beige bg-ivory text-espresso hover:border-taupe"
                      )}
                    >
                      <User className="h-4 w-4" />
                      <span>Shifting Alone</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShiftingWith("with_someone")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-bold transition-all cursor-pointer",
                        shiftingWith === "with_someone"
                          ? "border-navy bg-navy text-pure-white"
                          : "border-beige bg-ivory text-espresso hover:border-taupe"
                      )}
                    >
                      <Users className="h-4 w-4" />
                      <span>With Friend / Partner</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Card 5: Commute & Food */}
            {cardIndex === 4 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    College / Workplace Hub &amp; Max Distance
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {hubs.map((hub) => {
                      const active = workplaceOrCollege === hub;
                      return (
                        <button
                          key={hub}
                          type="button"
                          onClick={() => setWorkplaceOrCollege(hub)}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                            active
                              ? "bg-terracotta text-pure-white"
                              : "bg-ivory border border-beige text-espresso hover:border-taupe"
                          )}
                        >
                          {hub}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso-muted">
                      <Navigation className="h-3.5 w-3.5 text-terracotta" />
                      Within:
                    </span>
                    {DISTANCE_PILLS.map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setMaxDistanceKm(km)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold tabular-nums cursor-pointer transition-colors",
                          maxDistanceKm === km
                            ? "bg-navy text-pure-white"
                            : "bg-beige/60 text-espresso hover:bg-beige"
                        )}
                      >
                        {km} km
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    <Utensils className="h-3.5 w-3.5 text-terracotta" />
                    Food Availability
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {FOOD_CARDS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFoodAvailability(opt.value)}
                        className={cn(
                          "rounded-2xl border p-3 text-xs font-bold transition-all cursor-pointer",
                          foodAvailability === opt.value
                            ? "border-navy bg-navy text-pure-white"
                            : "border-beige bg-ivory text-espresso hover:border-taupe"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Card 6: Required Amenities & Search */}
            {cardIndex === 5 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    Select Must-Have Amenities (Optional)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_FACILITIES.slice(0, 10).map((facility) => {
                      const active = amenities.includes(facility);
                      return (
                        <button
                          key={facility}
                          type="button"
                          onClick={() => toggleAmenity(facility)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                            active
                              ? "bg-navy text-pure-white shadow-sm"
                              : "border border-beige bg-ivory text-espresso hover:border-taupe"
                          )}
                        >
                          {active && <Check className="h-3 w-3" />}
                          <span>{facility}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-beige bg-beige/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-espresso">
                      {liveMatchCount} Navi Mumbai{" "}
                      {liveMatchCount === 1 ? "stay matches" : "stays match"} your
                      cards
                    </p>
                    <p className="text-xs text-espresso-muted">
                      {locality || "All 4 Localities"} • ≤ {formatInr(maxRent)}
                      /mo • {category === "All" ? "Any type" : category}
                    </p>
                  </div>
                  <Button
                    size="lg"
                    onClick={handleSearchProperties}
                    leftIcon={<Search className="h-4 w-4" />}
                  >
                    Search Properties
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Card Footer: Swipe Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={cardIndex === 0}
              onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Prev Card
            </Button>

            <span className="text-[11px] font-medium text-espresso-muted">
              Swipe card left / right or tap Next
            </span>

            {cardIndex < CARD_META.length - 1 ? (
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  setCardIndex((prev) =>
                    Math.min(CARD_META.length - 1, prev + 1)
                  )
                }
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Next Card
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="terracotta"
                onClick={handleSearchProperties}
                leftIcon={<Search className="h-3.5 w-3.5" />}
              >
                Search Properties
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
