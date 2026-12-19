import type {
  CustomerPreferences,
  Property,
  PropertySearchFilters,
} from "@/types";

export const DEFAULT_SEARCH_FILTERS: PropertySearchFilters = {
  query: "",
  city: "All",
  locality: "All",
  category: "All",
  minRent: 4000,
  maxRent: 45000,
  minDeposit: 0,
  maxDeposit: 100000,
  occupancy: "All",
  roomSharing: "All",
  furnishedStatus: "All",
  foodAvailability: "All",
  amenities: [],
  maxDistanceKm: 15,
  availability: "all",
  sortBy: "recommended",
};

/**
 * Deterministic preference-based scoring (non-AI) used to rank listings
 * against a customer's onboarding questionnaire answers.
 */
export function computePreferenceMatchScore(
  property: Property,
  preferences?: CustomerPreferences | null
): number {
  if (!preferences) return property.isFeatured ? 10 : 0;

  let score = 0;

  if (
    preferences.preferredCity &&
    property.city.toLowerCase() === preferences.preferredCity.toLowerCase()
  ) {
    score += 35;
  }

  if (
    preferences.preferredLocality &&
    property.locality
      .toLowerCase()
      .includes(preferences.preferredLocality.toLowerCase())
  ) {
    score += 20;
  }

  if (property.monthlyRent <= preferences.monthlyBudgetMax) {
    score += 20;
  } else if (property.monthlyRent <= preferences.monthlyBudgetMax + 3000) {
    score += 5;
  }

  if (preferences.accommodationTypes.includes(property.category)) {
    score += 15;
  }

  if (
    preferences.roomSharingPreferences.some((pref) =>
      property.roomSharing.includes(pref)
    )
  ) {
    score += 10;
  }

  if (property.distanceToHubKm <= preferences.maxTravelDistanceKm) {
    score += 8;
  }

  const matchedAmenities = preferences.requiredFacilities.filter((facility) =>
    property.amenities.some(
      (item) => item.toLowerCase() === facility.toLowerCase()
    )
  );
  score += matchedAmenities.length * 3;

  return score;
}

export function filterAndSortProperties(
  properties: Property[],
  filters: PropertySearchFilters,
  preferences?: CustomerPreferences | null,
  includeUnapproved = false
): Property[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = properties.filter((property) => {
    if (!includeUnapproved && property.status !== "approved") {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        property.title,
        property.city,
        property.locality,
        property.fullAddress,
        property.category,
        property.description,
        ...property.amenities,
        ...property.nearbyPlaces.map((p) => p.name),
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    if (
      filters.city !== "All" &&
      property.city.toLowerCase() !== filters.city.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.locality !== "All" &&
      filters.locality.trim() !== "" &&
      !property.locality.toLowerCase().includes(filters.locality.trim().toLowerCase())
    ) {
      return false;
    }

    if (filters.category !== "All" && property.category !== filters.category) {
      return false;
    }

    if (
      property.monthlyRent < filters.minRent ||
      property.monthlyRent > filters.maxRent
    ) {
      return false;
    }

    if (
      property.securityDeposit < filters.minDeposit ||
      property.securityDeposit > filters.maxDeposit
    ) {
      return false;
    }

    if (filters.occupancy !== "All") {
      const target = filters.occupancy;
      const pref = property.occupancyPreference;
      const matchesOccupancy =
        target === "Anyone"
          ? pref === "Anyone" ||
            pref === "All" ||
            pref === "Co-ed" ||
            pref === "Students & Professionals"
          : target === "Male"
            ? pref === "Male" ||
              pref === "Boys Only" ||
              pref === "Anyone" ||
              pref === "All"
            : target === "Female"
              ? pref === "Female" ||
                pref === "Girls Only" ||
                pref === "Anyone" ||
                pref === "All"
              : target === "Family"
                ? pref === "Family" || pref === "Anyone" || pref === "All"
                : pref === target;

      if (!matchesOccupancy) {
        return false;
      }
    }

    if (
      filters.roomSharing !== "All" &&
      !property.roomSharing.includes(filters.roomSharing)
    ) {
      return false;
    }

    if (
      filters.furnishedStatus !== "All" &&
      property.furnishedStatus !== filters.furnishedStatus
    ) {
      return false;
    }

    if (
      filters.foodAvailability !== "All" &&
      property.foodAvailability !== filters.foodAvailability
    ) {
      return false;
    }

    if (property.distanceToHubKm > filters.maxDistanceKm) {
      return false;
    }

    if (
      filters.availability !== "all" &&
      property.availabilityWindow !== filters.availability
    ) {
      return false;
    }

    if (filters.amenities.length > 0) {
      const hasAll = filters.amenities.every((req) =>
        property.amenities.some(
          (item) => item.toLowerCase() === req.toLowerCase()
        )
      );
      if (!hasAll) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case "rent_low":
        return a.monthlyRent - b.monthlyRent;
      case "rent_high":
        return b.monthlyRent - a.monthlyRent;
      case "newest":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "rating":
        return b.rating - a.rating;
      case "recommended":
      default: {
        const diff =
          computePreferenceMatchScore(b, preferences) -
          computePreferenceMatchScore(a, preferences);
        if (diff !== 0) return diff;
        return b.rating - a.rating;
      }
    }
  });
}
