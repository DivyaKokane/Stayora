"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Clock,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Truck,
  Utensils,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { CategoryPills } from "@/components/filters/CategoryPills";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyHorizontalCard } from "@/components/property/PropertyHorizontalCard";
import { SwipeableFilterDeck } from "@/components/search/SwipeableFilterDeck";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import { INDIAN_CITIES } from "@/mock-data/locations";
import type { PropertyCategory } from "@/types";
import { cn, formatInr } from "@/utils/format";
import { computePreferenceMatchScore } from "@/utils/matching";

function CustomerDiscoveryContent() {
  const {
    currentUser,
    preferences,
    approvedProperties,
    recommendedProperties,
    favouriteProperties,
    localServices,
    recentSearches,
    notifications,
    unreadNotificationsCount,
  } = useStayora();

  const [selectedLocality, setSelectedLocality] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<
    PropertyCategory | "All"
  >("All");

  const filterByHeader = useMemo(() => {
    return (list: typeof approvedProperties) =>
      list.filter((prop) => {
        if (
          selectedLocality !== "All" &&
          prop.locality.toLowerCase() !== selectedLocality.toLowerCase()
        ) {
          return false;
        }
        if (
          selectedCategory !== "All" &&
          prop.category !== selectedCategory
        ) {
          return false;
        }
        return true;
      });
  }, [selectedLocality, selectedCategory]);

  const recommendedFiltered = useMemo(
    () => filterByHeader(recommendedProperties).slice(0, 6),
    [filterByHeader, recommendedProperties]
  );

  const recentlyAdded = useMemo(
    () =>
      filterByHeader(
        [...approvedProperties].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      ).slice(0, 3),
    [approvedProperties, filterByHeader]
  );

  const budgetFriendly = useMemo(
    () =>
      filterByHeader(
        approvedProperties
          .filter((p) => p.monthlyRent <= 14000)
          .sort((a, b) => a.monthlyRent - b.monthlyRent)
      ).slice(0, 3),
    [approvedProperties, filterByHeader]
  );

  const nearbyServices = useMemo(() => {
    const matched =
      selectedLocality !== "All"
        ? localServices.filter(
            (svc) => svc.locality.toLowerCase() === selectedLocality.toLowerCase()
          )
        : localServices;
    return (matched.length > 0 ? matched : localServices).slice(0, 4);
  }, [localServices, selectedLocality]);

  const latestUnread = notifications.find((n) => !n.isRead) ?? notifications[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Greeting + Profile & Activity Header */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Property Discovery • Stayora
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Welcome, {currentUser ? currentUser.name.split(" ")[0] : "Explorer"}
          </h1>
          <p className="text-sm text-espresso-muted">
            Verified session ({currentUser?.phone}) • Tailored around{" "}
            <strong className="text-espresso">
              {preferences.preferredLocality || preferences.preferredCity}
            </strong>{" "}
            up to{" "}
            <strong className="text-espresso tabular-nums">
              {formatInr(preferences.monthlyBudgetMax)}/mo
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/onboarding">
            <Button variant="outline" size="sm">
              Guided Questionnaire
            </Button>
          </Link>
          <Link href="/activity">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Bell className="h-3.5 w-3.5" />}
            >
              {unreadNotificationsCount > 0
                ? `${unreadNotificationsCount} Unread Alerts`
                : "Enquiries & Visits"}
            </Button>
          </Link>
        </div>
      </section>

      {/* Swipeable Filter Card Deck */}
      <SwipeableFilterDeck />

      {/* Recent Searches Navy Card + Live Notification Highlight */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl bg-navy p-5 text-pure-white shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-beige">
              <Clock className="h-3.5 w-3.5" />
              Recent Searches
            </span>
            <Link
              href="/search"
              className="text-xs font-semibold text-beige hover:underline"
            >
              Browse All Results
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {recentSearches.slice(0, 2).map((item) => {
              const params = new URLSearchParams();
              if (item.city && item.city !== "All") params.set("city", item.city);
              if (item.category && item.category !== "All")
                params.set("category", item.category);
              if (item.maxRent) params.set("maxRent", String(item.maxRent));
              return (
                <Link
                  key={item.id}
                  href={`/search?${params.toString()}`}
                  className="rounded-2xl bg-pure-white/10 px-4 py-3 transition-colors hover:bg-pure-white/18"
                >
                  <p className="text-sm font-bold text-pure-white line-clamp-1">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-beige/85">
                    Tap to resume search
                  </p>
                </Link>
              );
            })}
          </div>
        </div>

        <Card className="lg:col-span-5 flex flex-col justify-between gap-3 bg-pure-white">
          <div className="flex items-center justify-between">
            <Badge variant={unreadNotificationsCount > 0 ? "terracotta" : "beige"}>
              <Bell className="h-3 w-3" />
              Latest Update
            </Badge>
            <Link
              href="/activity"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Open Tracker
            </Link>
          </div>
          {latestUnread ? (
            <div>
              <p className="text-sm font-bold text-espresso">
                {latestUnread.title}
              </p>
              <p className="mt-1 text-xs text-espresso-muted line-clamp-2">
                {latestUnread.message}
              </p>
            </div>
          ) : (
            <p className="text-xs text-espresso-muted">
              No pending updates—explore verified stays below.
            </p>
          )}
        </Card>
      </section>

      {/* Quick Locality & Category Strip */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso-muted shrink-0 mr-1">
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            Navi Mumbai Locality:
          </span>
          {["All", ...(INDIAN_CITIES[0]?.localities ?? [])].map((locName) => {
            const active = selectedLocality === locName;
            return (
              <button
                key={locName}
                type="button"
                onClick={() => setSelectedLocality(locName)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-terracotta text-pure-white"
                    : "bg-beige/55 text-espresso hover:bg-beige"
                )}
              >
                {locName === "All" ? "All Navi Mumbai" : locName}
              </button>
            );
          })}
        </div>

        <CategoryPills
          value={selectedCategory}
          onChange={setSelectedCategory}
        />
      </section>

      {/* Recommended Properties */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              Matched To Your Preferences
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-espresso">
              Recommended Properties
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy hover:underline"
          >
            <span>See all stays</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recommendedFiltered.length === 0 ? (
          <Card className="text-center py-10 space-y-3">
            <p className="text-sm font-semibold text-espresso">
              No stays match this quick filter combination.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedLocality("All");
                setSelectedCategory("All");
              }}
            >
              Show All Localities &amp; Categories
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedFiltered.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                matchScore={computePreferenceMatchScore(property, preferences)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recently Added & Budget-Friendly Split */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-espresso">Recently Added</h2>
            <Link
              href="/search?sort=newest"
              className="text-xs font-semibold text-navy hover:underline"
            >
              View newest
            </Link>
          </div>
          <div className="space-y-3">
            {recentlyAdded.map((property) => (
              <PropertyHorizontalCard key={property.id} property={property} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-espresso">
              Budget-Friendly (Under ₹14,000/mo)
            </h2>
            <Link
              href="/search?maxRent=14000"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Filter budget
            </Link>
          </div>
          <div className="space-y-3">
            {budgetFriendly.map((property) => (
              <PropertyHorizontalCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Essential Services */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
              <Utensils className="h-3.5 w-3.5" />
              Living Essentials
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-espresso">
              Nearby Tiffin, Mess &amp; Laundry Services
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy hover:underline"
          >
            <span>All local services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nearbyServices.map((svc) => (
            <Card key={svc.id} padding="sm" className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="beige">{svc.category}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso">
                  <Star className="h-3 w-3 fill-terracotta text-terracotta" />
                  {svc.rating}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-espresso line-clamp-1">
                  {svc.name}
                </h3>
                <p className="text-xs text-espresso-muted">
                  {svc.locality}, {svc.city}
                </p>
              </div>
              <p className="text-xs font-bold text-navy tabular-nums">
                {svc.monthlyPriceRange}
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-beige text-[11px] text-espresso-muted">
                <span>{svc.highlights[0]}</span>
                {svc.deliveryAvailable && (
                  <span className="inline-flex items-center gap-1 text-success font-medium">
                    <Truck className="h-3 w-3" />
                    Delivery
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Favourite Properties */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-danger fill-danger" />
            <h2 className="text-xl font-bold text-espresso">
              Your Saved Favourites ({favouriteProperties.length})
            </h2>
          </div>
          <Link
            href="/favourites"
            className="text-xs sm:text-sm font-semibold text-navy hover:underline"
          >
            Manage favourites
          </Link>
        </div>

        {favouriteProperties.length === 0 ? (
          <Card className="bg-beige/35 text-center py-8 space-y-2">
            <p className="text-sm font-semibold text-espresso">
              No saved properties yet
            </p>
            <p className="text-xs text-espresso-muted">
              Tap the heart icon on any PG, flat, or hostel card to shortlist it
              here.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favouriteProperties.slice(0, 3).map((property) => (
              <PropertyHorizontalCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <CustomerDiscoveryContent />
    </AuthGuard>
  );
}
