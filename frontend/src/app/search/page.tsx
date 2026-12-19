"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { CategoryPills } from "@/components/filters/CategoryPills";
import { FilterSidebar } from "@/components/filters/FilterSidebar";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import type {
  FoodAvailability,
  PropertyCategory,
  PropertySearchFilters,
  RoomSharingType,
} from "@/types";
import {
  computePreferenceMatchScore,
  DEFAULT_SEARCH_FILTERS,
  filterAndSortProperties,
} from "@/utils/matching";

function buildInitialFilters(params: ReturnType<typeof useSearchParams>): PropertySearchFilters {
  const city = params.get("city") || "All";
  const locality = params.get("locality") || "All";
  const query = params.get("q") || "";
  const category = (params.get("category") as PropertyCategory | "All") || "All";
  const roomSharing = (params.get("roomSharing") as RoomSharingType | "All") || "All";
  const foodAvailability = (params.get("food") as FoodAvailability | "All") || "All";
  const maxRentParam = Number(params.get("maxRent"));
  const maxDistanceParam = Number(params.get("maxDistance"));
  const amenitiesParam = params.get("amenities");
  const sortParam = (params.get("sort") as PropertySearchFilters["sortBy"]) || "recommended";

  return {
    ...DEFAULT_SEARCH_FILTERS,
    city,
    locality,
    query,
    category,
    roomSharing,
    foodAvailability,
    maxRent:
      Number.isFinite(maxRentParam) && maxRentParam >= 6000
        ? maxRentParam
        : DEFAULT_SEARCH_FILTERS.maxRent,
    maxDistanceKm:
      Number.isFinite(maxDistanceParam) && maxDistanceParam >= 1
        ? maxDistanceParam
        : DEFAULT_SEARCH_FILTERS.maxDistanceKm,
    amenities: amenitiesParam
      ? amenitiesParam.split(",").filter(Boolean)
      : [],
    sortBy: sortParam,
  };
}

function SearchContentWithKey() {
  const searchParams = useSearchParams();
  return <SearchContent key={searchParams.toString()} searchParams={searchParams} />;
}

function SearchContent({
  searchParams,
}: {
  searchParams: ReturnType<typeof useSearchParams>;
}) {
  const { approvedProperties, preferences, addRecentSearch } = useStayora();

  const initial = useMemo(
    () => buildInitialFilters(searchParams),
    [searchParams]
  );

  const [draftFilters, setDraftFilters] =
    useState<PropertySearchFilters>(initial);
  const [appliedFilters, setAppliedFilters] =
    useState<PropertySearchFilters>(initial);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const results = useMemo(
    () =>
      filterAndSortProperties(
        approvedProperties,
        appliedFilters,
        preferences
      ),
    [approvedProperties, appliedFilters, preferences]
  );

  const closestMatches = useMemo(() => {
    if (results.length > 0) return [];
    const byLocalityOrCategory = approvedProperties.filter((p) => {
      const locMatch =
        appliedFilters.locality === "All" ||
        p.locality
          .toLowerCase()
          .includes(appliedFilters.locality.toLowerCase());
      const catMatch =
        appliedFilters.category === "All" ||
        p.category === appliedFilters.category;
      return locMatch || catMatch;
    });
    return (byLocalityOrCategory.length > 0
      ? byLocalityOrCategory
      : approvedProperties
    ).slice(0, 6);
  }, [results.length, approvedProperties, appliedFilters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (appliedFilters.city !== "All") count++;
    if (appliedFilters.locality !== "All") count++;
    if (appliedFilters.category !== "All") count++;
    if (appliedFilters.minRent > DEFAULT_SEARCH_FILTERS.minRent) count++;
    if (appliedFilters.maxRent < DEFAULT_SEARCH_FILTERS.maxRent) count++;
    if (appliedFilters.maxDeposit < DEFAULT_SEARCH_FILTERS.maxDeposit) count++;
    if (appliedFilters.occupancy !== "All") count++;
    if (appliedFilters.roomSharing !== "All") count++;
    if (appliedFilters.furnishedStatus !== "All") count++;
    if (appliedFilters.foodAvailability !== "All") count++;
    if (appliedFilters.maxDistanceKm < 15) count++;
    if (appliedFilters.availability !== "all") count++;
    count += appliedFilters.amenities.length;
    return count;
  }, [appliedFilters]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setMobileFiltersOpen(false);
    if (draftFilters.query.trim() || draftFilters.city !== "All") {
      addRecentSearch({
        label: `${draftFilters.category === "All" ? "Stays" : draftFilters.category} in ${
          draftFilters.city === "All" ? "India" : draftFilters.city
        }`,
        city: draftFilters.city,
        category: draftFilters.category,
        maxRent: draftFilters.maxRent,
      });
    }
  };

  const handleReset = () => {
    setDraftFilters(DEFAULT_SEARCH_FILTERS);
    setAppliedFilters(DEFAULT_SEARCH_FILTERS);
    setMobileFiltersOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Top Search Row */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-2">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-espresso hover:border-taupe"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Property Discovery
            </Link>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Search Results
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
              Matching Indian Rental Stays
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="beige" className="tabular-nums">
              {results.length} {results.length === 1 ? "stay" : "stays"} found
            </Badge>
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </Button>
          </div>
        </div>

        {/* Inline Query + Sort Bar */}
        <div className="flex flex-col md:flex-row gap-3 rounded-3xl border border-beige bg-pure-white p-3 shadow-soft">
          <div className="flex flex-1 items-center gap-2.5 rounded-2xl bg-ivory px-3.5 py-2.5 border border-beige/80">
            <Search className="h-4 w-4 text-espresso-muted shrink-0" />
            <input
              type="text"
              value={draftFilters.query}
              onChange={(e) => {
                const next = { ...draftFilters, query: e.target.value };
                setDraftFilters(next);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleApply();
              }}
              placeholder="Search locality, PG name, metro station, amenity..."
              className="w-full bg-transparent text-sm text-espresso placeholder:text-espresso-muted/70 focus:outline-none"
            />
            {draftFilters.query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => {
                  const next = { ...draftFilters, query: "" };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="text-espresso-muted hover:text-espresso cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort search results"
              value={appliedFilters.sortBy}
              onChange={(e) => {
                const sortBy = e.target
                  .value as PropertySearchFilters["sortBy"];
                setDraftFilters((prev) => ({ ...prev, sortBy }));
                setAppliedFilters((prev) => ({ ...prev, sortBy }));
              }}
              className="h-11 rounded-2xl border border-beige bg-ivory px-3.5 text-sm font-semibold text-espresso focus:outline-none cursor-pointer"
            >
              <option value="recommended">Sort: Preference Match</option>
              <option value="rent_low">Rent: Low to High</option>
              <option value="rent_high">Rent: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>

            <Button onClick={handleApply}>Search</Button>
          </div>
        </div>

        <CategoryPills
          value={appliedFilters.category}
          onChange={(cat) => {
            const next = { ...draftFilters, category: cat };
            setDraftFilters(next);
            setAppliedFilters(next);
          }}
        />

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-espresso-muted">
              Active filters:
            </span>
            {appliedFilters.locality !== "All" && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...appliedFilters, locality: "All" };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso cursor-pointer hover:bg-taupe/40"
              >
                <span>Locality: {appliedFilters.locality}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {appliedFilters.category !== "All" && (
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...appliedFilters,
                    category: "All" as const,
                  };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso cursor-pointer hover:bg-taupe/40"
              >
                <span>Type: {appliedFilters.category}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {appliedFilters.roomSharing !== "All" && (
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...appliedFilters,
                    roomSharing: "All" as const,
                  };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso cursor-pointer hover:bg-taupe/40"
              >
                <span>Sharing: {appliedFilters.roomSharing}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {appliedFilters.maxRent < DEFAULT_SEARCH_FILTERS.maxRent && (
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...appliedFilters,
                    maxRent: DEFAULT_SEARCH_FILTERS.maxRent,
                  };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso cursor-pointer hover:bg-taupe/40"
              >
                <span>Max Rent: ₹{appliedFilters.maxRent.toLocaleString("en-IN")}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {appliedFilters.amenities.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...appliedFilters, amenities: [] };
                  setDraftFilters(next);
                  setAppliedFilters(next);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-espresso cursor-pointer hover:bg-taupe/40"
              >
                <span>{appliedFilters.amenities.length} Amenities</span>
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-navy hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Split: Sticky Desktop Sidebar Filters + Results Grid */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
          <FilterSidebar
            draftFilters={draftFilters}
            onChange={setDraftFilters}
            onApply={handleApply}
            onReset={handleReset}
            activeFilterCount={activeFilterCount}
          />
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {results.length === 0 ? (
            <div className="space-y-8">
              <Card className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-beige text-espresso">
                  <Search className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-espresso">
                    No accommodations match all selected filters
                  </h2>
                  <p className="text-sm text-espresso-muted max-w-md mx-auto">
                    Try widening your monthly rent, clearing room-sharing
                    conflicts (e.g. Flats use 1 BHK / 2 BHK instead of Double),
                    or resetting filters.
                  </p>
                </div>
                <Button variant="primary" onClick={handleReset}>
                  Reset All Filters
                </Button>
              </Card>

              {closestMatches.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                        Suggested Alternatives
                      </p>
                      <h3 className="text-xl font-bold text-espresso">
                        Closest Available Stays in Navi Mumbai
                      </h3>
                    </div>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {closestMatches.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        matchScore={computePreferenceMatchScore(
                          property,
                          preferences
                        )}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  matchScore={computePreferenceMatchScore(property, preferences)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer Modal */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Accommodations"
        subtitle="Adjust criteria and tap Apply Filters"
        maxWidthClass="max-w-md"
      >
        <FilterSidebar
          draftFilters={draftFilters}
          onChange={setDraftFilters}
          onApply={handleApply}
          onReset={handleReset}
          activeFilterCount={activeFilterCount}
        />
      </Modal>
    </div>
  );
}

export default function SearchPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 text-sm text-espresso-muted">
            Loading Stayora property search...
          </div>
        }
      >
        <SearchContentWithKey />
      </Suspense>
    </AuthGuard>
  );
}
