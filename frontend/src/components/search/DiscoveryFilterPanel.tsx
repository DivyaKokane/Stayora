"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  Navigation,
  Search,
  User,
  Users,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { useStayora } from "@/hooks/useStayora";
import {
  COMMON_FACILITIES,
  INDIAN_CITIES,
  PROPERTY_CATEGORIES,
} from "@/mock-data/locations";
import type {
  FoodAvailability,
  PropertyCategory,
  RoomSharingType,
} from "@/types";
import { cn, formatInr } from "@/utils/format";

const SHARING_OPTIONS: Array<RoomSharingType | "All"> = [
  "All",
  "Single",
  "Double",
  "Triple",
  "Studio",
  "1 BHK",
  "2 BHK",
];

const FOOD_OPTIONS: Array<FoodAvailability | "All"> = [
  "All",
  "Included in Rent",
  "Optional Mess",
  "Self-Cooking Kitchen",
  "Not Available",
];

export function DiscoveryFilterPanel() {
  const router = useRouter();
  const { preferences, savePreferences, addRecentSearch } = useStayora();

  const [city, setCity] = useState<string>(preferences.preferredCity || "All");
  const [locality, setLocality] = useState<string>(
    preferences.preferredLocality || ""
  );
  const [maxRent, setMaxRent] = useState<number>(
    preferences.monthlyBudgetMax || 20000
  );
  const [category, setCategory] = useState<PropertyCategory | "All">(
    preferences.accommodationTypes[0] ?? "All"
  );
  const [roomSharing, setRoomSharing] = useState<RoomSharingType | "All">(
    preferences.roomSharingPreferences[0] ?? "All"
  );
  const [shiftingWith, setShiftingWith] = useState<"alone" | "with_someone">(
    preferences.shiftingWith || "alone"
  );
  const [workplaceOrCollege, setWorkplaceOrCollege] = useState<string>(
    preferences.workplaceOrCollege || ""
  );
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(
    preferences.maxTravelDistanceKm || 8
  );
  const [foodAvailability, setFoodAvailability] = useState<
    FoodAvailability | "All"
  >("All");
  const [amenities, setAmenities] = useState<string[]>(
    preferences.requiredFacilities || []
  );

  const selectedCityObj = INDIAN_CITIES.find(
    (c) => c.city.toLowerCase() === city.toLowerCase()
  );

  const toggleAmenity = (facility: string) => {
    setAmenities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  };

  const handleSearchProperties = (e: React.FormEvent) => {
    e.preventDefault();

    savePreferences({
      ...preferences,
      preferredCity: city === "All" ? preferences.preferredCity : city,
      preferredLocality: locality.trim(),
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
    if (city !== "All") params.set("city", city);
    if (locality.trim()) params.set("locality", locality.trim());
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
        locality.trim() || (city === "All" ? "India" : city)
      } under ${formatInr(maxRent)}`,
      city,
      category,
      maxRent,
    });

    router.push(`/search?${params.toString()}`);
  };

  return (
    <Card elevated className="p-5 sm:p-7 space-y-6 bg-pure-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-beige pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Find Your Ideal Indian Stay
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-espresso">
            Search &amp; Filter Properties
          </h2>
        </div>
        <span className="text-xs font-medium text-espresso-muted">
          Set your stay criteria and tap Search Properties
        </span>
      </div>

      <form onSubmit={handleSearchProperties} className="space-y-5">
        {/* Row 1: City, Locality, Workplace/College */}
        <div className="grid gap-4 md:grid-cols-3">
          <Select
            id="disc-city"
            label="City (Initial Release)"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setLocality("");
            }}
          >
            {INDIAN_CITIES.map((item) => (
              <option key={item.city} value={item.city}>
                {item.city}
              </option>
            ))}
          </Select>

          <Select
            id="disc-locality"
            label="Preferred Locality (Navi Mumbai)"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
          >
            <option value="">All 4 Navi Mumbai Localities</option>
            {selectedCityObj?.localities.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <Input
              id="disc-hub"
              label="College or Workplace Location"
              placeholder="e.g., CBD Belapur, NMIMS Kharghar, Pillai College"
              value={workplaceOrCollege}
              onChange={(e) => setWorkplaceOrCollege(e.target.value)}
              leftAdornment={<Building2 className="h-4 w-4" />}
            />
            {selectedCityObj && (
              <div className="flex flex-wrap gap-1">
                {selectedCityObj.popularHubs.slice(0, 2).map((hub) => (
                  <button
                    key={hub}
                    type="button"
                    onClick={() => setWorkplaceOrCollege(hub)}
                    className="rounded-full border border-beige bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-espresso-muted hover:text-espresso cursor-pointer"
                  >
                    + {hub}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Budget Slider + Travelling Distance Slider */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-espresso-muted">
                Monthly Rental Budget
              </span>
              <span className="rounded-full bg-navy px-3 py-1 text-xs font-extrabold text-pure-white tabular-nums">
                Up to {formatInr(maxRent)}/mo
              </span>
            </div>
            <input
              type="range"
              aria-label="Monthly rental budget"
              min={6000}
              max={45000}
              step={500}
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              className="w-full accent-navy cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-espresso-muted tabular-nums">
              <span>₹6,000</span>
              <span>₹15,000</span>
              <span>₹25,000</span>
              <span>₹45,000</span>
            </div>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-espresso-muted">
                <Navigation className="h-3.5 w-3.5 text-terracotta" />
                Preferred Travelling Distance
              </span>
              <span className="rounded-full bg-beige px-3 py-1 text-xs font-extrabold text-espresso tabular-nums">
                Within {maxDistanceKm} km
              </span>
            </div>
            <input
              type="range"
              aria-label="Preferred travelling distance"
              min={1}
              max={15}
              step={1}
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
              className="w-full accent-navy cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-espresso-muted">
              <span>1 km (Walkable)</span>
              <span>8 km</span>
              <span>15 km</span>
            </div>
          </div>
        </div>

        {/* Row 3: Accommodation Type, Room Sharing, Shifting Alone/With Someone, Food Availability */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            id="disc-category"
            label="Accommodation Type"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as PropertyCategory | "All")
            }
          >
            <option value="All">All Types</option>
            {PROPERTY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "Shared Accommodation" ? "Shared Room / Flat" : cat}
              </option>
            ))}
          </Select>

          <Select
            id="disc-sharing"
            label="Room-Sharing Preference"
            value={roomSharing}
            onChange={(e) =>
              setRoomSharing(e.target.value as RoomSharingType | "All")
            }
          >
            {SHARING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "All" ? "Any Sharing" : opt}
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
              Shifting Alone or With Someone
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShiftingWith("alone")}
                className={cn(
                  "flex h-11 items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer",
                  shiftingWith === "alone"
                    ? "border-navy bg-navy text-pure-white"
                    : "border-taupe/70 bg-pure-white text-espresso hover:bg-ivory"
                )}
              >
                <User className="h-3.5 w-3.5" />
                <span>Alone</span>
              </button>
              <button
                type="button"
                onClick={() => setShiftingWith("with_someone")}
                className={cn(
                  "flex h-11 items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer",
                  shiftingWith === "with_someone"
                    ? "border-navy bg-navy text-pure-white"
                    : "border-taupe/70 bg-pure-white text-espresso hover:bg-ivory"
                )}
              >
                <Users className="h-3.5 w-3.5" />
                <span>With Someone</span>
              </button>
            </div>
          </div>

          <Select
            id="disc-food"
            label="Food Availability"
            value={foodAvailability}
            onChange={(e) =>
              setFoodAvailability(e.target.value as FoodAvailability | "All")
            }
          >
            {FOOD_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "All" ? "Any Food Option" : opt}
              </option>
            ))}
          </Select>
        </div>

        {/* Row 4: Required Amenities */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-muted">
              <Utensils className="h-3.5 w-3.5 text-terracotta" />
              Required Amenities
            </span>
            {amenities.length > 0 && (
              <button
                type="button"
                onClick={() => setAmenities([])}
                className="text-xs font-semibold text-espresso-muted hover:text-navy cursor-pointer"
              >
                Clear ({amenities.length})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {COMMON_FACILITIES.slice(0, 10).map((facility) => {
              const selected = amenities.includes(facility);
              return (
                <button
                  key={facility}
                  type="button"
                  onClick={() => toggleAmenity(facility)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    selected
                      ? "bg-navy text-pure-white shadow-sm"
                      : "border border-beige bg-ivory text-espresso hover:border-taupe"
                  )}
                >
                  {selected && <Check className="h-3 w-3" />}
                  <span>{facility}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prominent Search Properties CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-beige pt-4">
          <p className="text-xs text-espresso-muted">
            Filters match real Indian PGs, flats, hostels &amp; co-living homes
            with transparent INR pricing.
          </p>
          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto px-8"
            leftIcon={<Search className="h-4 w-4" />}
          >
            Search Properties
          </Button>
        </div>
      </form>
    </Card>
  );
}
