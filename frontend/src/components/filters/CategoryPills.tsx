"use client";

import React from "react";
import { PROPERTY_CATEGORIES } from "@/mock-data/locations";
import type { PropertyCategory } from "@/types";
import { cn } from "@/utils/format";

interface CategoryPillsProps {
  value: PropertyCategory | "All";
  onChange: (category: PropertyCategory | "All") => void;
}

export function CategoryPills({ value, onChange }: CategoryPillsProps) {
  const options: Array<PropertyCategory | "All"> = [
    "All",
    ...PROPERTY_CATEGORIES,
  ];

  return (
    <div
      className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      role="tablist"
      aria-label="Accommodation categories"
    >
      {options.map((item) => {
        const active = value === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              active
                ? "bg-navy text-pure-white shadow-sm"
                : "bg-pure-white text-espresso border border-beige hover:border-taupe hover:bg-beige/40"
            )}
          >
            {item === "All" ? "All Stays" : item}
          </button>
        );
      })}
    </div>
  );
}
