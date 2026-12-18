"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import { INDIAN_CITIES, PROPERTY_CATEGORIES } from "@/mock-data/locations";
import type { PropertyCategory } from "@/types";
import { cn } from "@/utils/format";

interface HeroSearchBarProps {
  initialCity?: string;
  initialQuery?: string;
  initialCategory?: PropertyCategory | "All";
  initialMaxRent?: number;
  compact?: boolean;
}

export function HeroSearchBar({
  initialCity = "All",
  initialQuery = "",
  initialCategory = "All",
  initialMaxRent = 25000,
  compact = false,
}: HeroSearchBarProps) {
  const router = useRouter();
  const { addRecentSearch } = useStayora();

  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<PropertyCategory | "All">(
    initialCategory
  );
  const [maxRent, setMaxRent] = useState(initialMaxRent);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city !== "All") params.set("city", city);
    if (query.trim()) params.set("q", query.trim());
    if (category !== "All") params.set("category", category);
    if (maxRent) params.set("maxRent", String(maxRent));

    const labelParts = [
      category === "All" ? "Stays" : `${category}s`,
      city === "All" ? "across India" : `in ${city}`,
      query.trim() ? `(${query.trim()})` : "",
      `under ₹${maxRent.toLocaleString("en-IN")}`,
    ].filter(Boolean);

    addRecentSearch({
      label: labelParts.join(" "),
      city,
      category,
      maxRent,
    });

    router.push(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-3xl border border-beige bg-pure-white shadow-card",
        compact ? "p-3" : "p-3.5 sm:p-4"
      )}
    >
      <div className="grid gap-3 md:grid-cols-12 md:items-center">
        {/* City */}
        <div className="md:col-span-3 flex items-center gap-2.5 rounded-2xl bg-ivory px-3.5 py-2.5 border border-beige/80">
          <MapPin className="h-4 w-4 text-terracotta shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-city"
              className="block text-[10px] font-semibold uppercase tracking-wider text-espresso-muted"
            >
              City
            </label>
            <select
              id="hero-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-transparent text-sm font-semibold text-espresso focus:outline-none cursor-pointer"
            >
              <option value="All">All Cities</option>
              {INDIAN_CITIES.map((item) => (
                <option key={item.city} value={item.city}>
                  {item.city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Locality / Keyword */}
        <div className="md:col-span-4 flex items-center gap-2.5 rounded-2xl bg-ivory px-3.5 py-2.5 border border-beige/80">
          <Search className="h-4 w-4 text-espresso-muted shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-query"
              className="block text-[10px] font-semibold uppercase tracking-wider text-espresso-muted"
            >
              Locality or Landmark
            </label>
            <input
              id="hero-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Koramangala, Metro, College..."
              className="w-full bg-transparent text-sm font-medium text-espresso placeholder:text-espresso-muted/70 focus:outline-none"
            />
          </div>
        </div>

        {/* Category */}
        <div className="md:col-span-2 flex items-center gap-2 rounded-2xl bg-ivory px-3.5 py-2.5 border border-beige/80">
          <SlidersHorizontal className="h-4 w-4 text-terracotta shrink-0" />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="hero-category"
              className="block text-[10px] font-semibold uppercase tracking-wider text-espresso-muted"
            >
              Stay Type
            </label>
            <select
              id="hero-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as PropertyCategory | "All")
              }
              className="w-full bg-transparent text-sm font-semibold text-espresso focus:outline-none cursor-pointer"
            >
              <option value="All">All Types</option>
              {PROPERTY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Budget + Submit */}
        <div className="md:col-span-3 flex items-center gap-2">
          <div className="flex flex-1 items-center gap-1.5 rounded-2xl bg-ivory px-3 py-2.5 border border-beige/80">
            <IndianRupee className="h-3.5 w-3.5 text-terracotta shrink-0" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-budget"
                className="block text-[10px] font-semibold uppercase tracking-wider text-espresso-muted"
              >
                Max Rent
              </label>
              <select
                id="hero-budget"
                value={maxRent}
                onChange={(e) => setMaxRent(Number(e.target.value))}
                className="w-full bg-transparent text-sm font-semibold text-espresso tabular-nums focus:outline-none cursor-pointer"
              >
                <option value={10000}>₹10,000</option>
                <option value={15000}>₹15,000</option>
                <option value={20000}>₹20,000</option>
                <option value={25000}>₹25,000</option>
                <option value={35000}>₹35,000</option>
                <option value={45000}>₹45,000+</option>
              </select>
            </div>
          </div>

          <Button type="submit" size={compact ? "md" : "lg"} className="shrink-0">
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}
