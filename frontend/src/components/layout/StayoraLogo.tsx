import React from "react";
import Link from "next/link";

interface StayoraLogoProps {
  href?: string;
  showTagline?: boolean;
}

export function StayoraLogo({
  href = "/",
  showTagline = false,
}: StayoraLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-navy text-pure-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.05 20.05 20.5 19.5 20.5H4.5C3.95 20.5 3.5 20.05 3.5 19.5V10.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 20.5V14.5C9.5 13.12 10.62 12 12 12C13.38 12 14.5 13.12 14.5 14.5V20.5"
            stroke="#E8DDD3"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="block font-heading text-lg font-extrabold tracking-tight text-espresso">
          Stayora
        </span>
        {showTagline && (
          <span className="block text-[11px] font-medium text-espresso-muted">
            Find Your Place. Feel at Home.
          </span>
        )}
      </div>
    </Link>
  );
}
