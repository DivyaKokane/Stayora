"use client";

import React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import {
  COMMON_FACILITIES,
  INDIAN_CITIES,
  PROPERTY_CATEGORIES,
} from "@/mock-data/locations";
import type {
  FoodAvailability,
  FurnishedStatus,
  OccupancyPreference,
  PropertyCategory,
  PropertySearchFilters,
  RoomSharingType,
} from "@/types";
import { cn, formatInr } from "@/utils/format";

interface FilterSidebarProps {
  draftFilters: PropertySearchFilters;
  onChange: (next: PropertySearchFilters) => void;
  onApply: () => void;
  onReset: () => void;
  activeFilterCount: number;
}

const OCCUPANCY_OPTIONS: Array<OccupancyPreference | "All"> = [
  "All",
  "Male",
  "Female",
  "Family",
  "Anyone",
  "Students",
  "Working Professionals",
  "Students & Professionals",
  "Boys Only",
  "Girls Only",
  "Co-ed",
];

const SHARING_OPTIONS: Array<RoomSharingType | "All"> = [
  "All",
  "Single",
  "Double",
  "Triple",
  "Studio",
  "1 BHK",
  "2 BHK",
];

const FURNISHED_OPTIONS: Array<FurnishedStatus | "All"> = [
  "All",
  "Fully Furnished",
  "Semi Furnished",
  "Unfurnished",
];

const FOOD_OPTIONS: Array<FoodAvailability | "All"> = [
  "All",
  "Included in Rent",
  "Optional Mess",
  "Self-Cooking Kitchen",
  "Not Available",
];

export function FilterSidebar({
  draftFilters,
  onChange,
  onApply,
  onReset,
  activeFilterCount,
}: FilterSidebarProps) {
  const selectedCityObj = INDIAN_CITIES.find(
    (c) => c.city.toLowerCase() === draftFilters.city.toLowerCase()
  );

  const toggleAmenity = (amenity: string) => {
    const exists = draftFilters.amenities.includes(amenity);
    const amenities = exists
      ? draftFilters.amenities.filter((item) => item !== amenity)
      : [...draftFilters.amenities, amenity];
    onChange({ ...draftFilters, amenities });
  };

  return (
    <div className="space-y-5 rounded-3xl border border-beige bg-pure-white p-5 shadow-soft">
      <div className="flex items-center justify-between border-b border-beige pb-3.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-navy" />
          <h2 className="text-base font-bold text-espresso">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold text-pure-white">
              {activeFilterCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-espresso-muted hover:text-navy cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* City & Locality */}
      <div className="space-y-3">
        <Select
          id="filter-city"
          label="City (Initial Release)"
          value={draftFilters.city}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              city: e.target.value,
              locality: "All",
            })
          }
        >
          <option value="All">Navi Mumbai (All Nodes)</option>
          {INDIAN_CITIES.map((item) => (
            <option key={item.city} value={item.city}>
              {item.city}
            </option>
          ))}
        </Select>

        <Select
          id="filter-locality"
          label="Locality"
          value={draftFilters.locality}
          onChange={(e) =>
            onChange({ ...draftFilters, locality: e.target.value })
          }
        >
          <option value="All">All Localities</option>
          {(selectedCityObj
            ? selectedCityObj.localities
            : INDIAN_CITIES.flatMap((c) => c.localities)
          ).map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </Select>
      </div>

      {/* Property Category */}
      <Select
        id="filter-category"
        label="Property Category"
        value={draftFilters.category}
        onChange={(e) =>
          onChange({
            ...draftFilters,
            category: e.target.value as PropertyCategory | "All",
          })
        }
      >
        <option value="All">All Categories</option>
        {PROPERTY_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </Select>

      {/* Rent Range */}
      <div className="space-y-2 rounded-2xl bg-ivory p-3.5 border border-beige">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-espresso-muted">
            Monthly Rent Range
          </span>
        </div>
        <div className="flex items-center justify-between text-xs font-bold text-navy tabular-nums">
          <span>Min {formatInr(draftFilters.minRent)}</span>
          <span>Max {formatInr(draftFilters.maxRent)}</span>
        </div>
        <div className="space-y-1.5">
          <input
            type="range"
            aria-label="Minimum monthly rent"
            min={4000}
            max={35000}
            step={500}
            value={draftFilters.minRent}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange({
                ...draftFilters,
                minRent: Math.min(val, draftFilters.maxRent),
              });
            }}
            className="w-full accent-navy cursor-pointer"
          />
          <input
            type="range"
            aria-label="Maximum monthly rent"
            min={6000}
            max={45000}
            step={500}
            value={draftFilters.maxRent}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange({
                ...draftFilters,
                maxRent: Math.max(val, draftFilters.minRent),
              });
            }}
            className="w-full accent-navy cursor-pointer"
          />
        </div>
      </div>

      {/* Deposit Range */}
      <div className="space-y-2 rounded-2xl bg-ivory p-3.5 border border-beige">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-espresso-muted">
            Max Security Deposit
          </span>
          <span className="font-bold text-navy tabular-nums">
            {formatInr(draftFilters.maxDeposit)}
          </span>
        </div>
        <input
          type="range"
          aria-label="Maximum security deposit"
          min={5000}
          max={100000}
          step={2500}
          value={draftFilters.maxDeposit}
          onChange={(e) =>
            onChange({ ...draftFilters, maxDeposit: Number(e.target.value) })
          }
          className="w-full accent-navy cursor-pointer"
        />
      </div>

      {/* Occupancy & Room Sharing */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          id="filter-occupancy"
          label="Occupancy"
          value={draftFilters.occupancy}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              occupancy: e.target.value as OccupancyPreference | "All",
            })
          }
        >
          {OCCUPANCY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "All" ? "Any Occupancy" : opt}
            </option>
          ))}
        </Select>

        <Select
          id="filter-sharing"
          label="Room Sharing"
          value={draftFilters.roomSharing}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              roomSharing: e.target.value as RoomSharingType | "All",
            })
          }
        >
          {SHARING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "All" ? "Any Sharing" : opt}
            </option>
          ))}
        </Select>

        <Select
          id="filter-furnished"
          label="Furnished Status"
          value={draftFilters.furnishedStatus}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              furnishedStatus: e.target.value as FurnishedStatus | "All",
            })
          }
        >
          {FURNISHED_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "All" ? "Any Furnishing" : opt}
            </option>
          ))}
        </Select>

        <Select
          id="filter-food"
          label="Food Availability"
          value={draftFilters.foodAvailability}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              foodAvailability: e.target.value as FoodAvailability | "All",
            })
          }
        >
          {FOOD_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "All" ? "Any Food Option" : opt}
            </option>
          ))}
        </Select>

        <Select
          id="filter-availability"
          label="Availability"
          value={draftFilters.availability}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              availability: e.target.value as PropertySearchFilters["availability"],
            })
          }
        >
          <option value="all">Any Move-in Timeline</option>
          <option value="immediate">Immediate Move-in</option>
          <option value="within_15_days">Within 15 Days</option>
          <option value="next_month">Next Month</option>
        </Select>
      </div>

      {/* Distance */}
      <div className="space-y-1.5 rounded-2xl bg-ivory p-3.5 border border-beige">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-espresso-muted">
            Max Distance to Hub
          </span>
          <span className="font-bold text-navy tabular-nums">
            ≤ {draftFilters.maxDistanceKm} km
          </span>
        </div>
        <input
          type="range"
          aria-label="Maximum distance to college or tech park"
          min={1}
          max={15}
          step={1}
          value={draftFilters.maxDistanceKm}
          onChange={(e) =>
            onChange({
              ...draftFilters,
              maxDistanceKm: Number(e.target.value),
            })
          }
          className="w-full accent-navy cursor-pointer"
        />
      </div>

      {/* Amenities */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
          Amenities
        </p>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_FACILITIES.slice(0, 10).map((amenity) => {
            const active = draftFilters.amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-navy text-pure-white"
                    : "border border-beige bg-ivory text-espresso hover:border-taupe"
                )}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sticky bottom-0 flex gap-2.5 border-t border-beige bg-pure-white pt-4">
        <Button variant="outline" className="flex-1" onClick={onReset}>
          Reset
        </Button>
        <Button variant="primary" className="flex-1" onClick={onApply}>
          Apply Filters
        </Button>
      </div>
    </div>
  );
}
