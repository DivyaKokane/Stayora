"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CheckSquare,
  Flag,
  IndianRupee,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/utils/format";

gsap.registerPlugin(ScrollTrigger);

const TRUST_PILLARS = [
  {
    id: "capture",
    icon: Camera,
    title: "Live Property Photo Capture",
    detailSummary:
      "Providers photograph bedrooms, washrooms, and street entrances inside Stayora's live viewfinder—recycled gallery uploads are disabled.",
    bullets: [
      "Gallery file uploads disabled for property photos",
      "Both original & watermarked frames preserved",
      "Supports retake & multi-angle room views",
    ],
    primaryImage: "/images/pg-single-room.jpg",
    secondaryImage: "/images/hostel-twin-room.jpg",
    primaryTag: "Live Room Capture",
    secondaryTag: "Multi-Angle Proof",
  },
  {
    id: "gps",
    icon: MapPin,
    title: "Location & Timestamp Evidence",
    detailSummary:
      "Optional GPS coordinates, accuracy radius, and capture date-time are stamped onto photo metadata as supporting verification evidence.",
    bullets: [
      "Visible Navi Mumbai locality watermark",
      "Capture timestamp logged automatically",
      "Evidence only — never standalone proof of authenticity",
    ],
    primaryImage: "/images/residential-exterior.jpg",
    secondaryImage: "/images/coliving-studio.jpg",
    primaryTag: "Kharghar • Timestamped",
    secondaryTag: "GPS Accuracy Tag",
  },
  {
    id: "review",
    icon: CheckSquare,
    title: "Property Listing Review",
    detailSummary:
      "Every submitted PG, flat, or hostel passes through Pending Review where photo metadata, locality, and rent fields are checked before going live.",
    bullets: [
      "Clear status tracking: Pending, Under Review, Approved",
      "Incomplete or mismatched listings receive feedback",
      "Keeps Panvel, Kamothe, Belapur & Kharghar clean",
    ],
    primaryImage: "/images/flat-living-room.jpg",
    secondaryImage: "/images/shared-flat-room.jpg",
    primaryTag: "Reviewed Before Live",
    secondaryTag: "Status Transparency",
  },
  {
    id: "pricing",
    icon: IndianRupee,
    title: "Transparent Rent & Deposit",
    detailSummary:
      "Compare monthly INR rent, refundable security deposit, society maintenance, electricity terms, notice period, and lock-in before visiting.",
    bullets: [
      "Monthly rent & deposit shown side-by-side in INR",
      "Food/mess inclusion clearly marked",
      "Notice period & lock-in months stated upfront",
    ],
    primaryImage: "/images/coliving-studio.jpg",
    secondaryImage: "/images/flat-living-room.jpg",
    primaryTag: "INR Rent + Deposit",
    secondaryTag: "Maintenance & Extras",
  },
  {
    id: "reviews",
    icon: MessageSquareHeart,
    title: "Resident Reviews",
    detailSummary:
      "Read ratings and verified-visit notes from fellow students and working professionals covering WiFi uptime, meals, and deposit returns.",
    bullets: [
      "Multi-factor scores for WiFi, food & cleanliness",
      "Helps students compare hostels & PGs honestly",
      "Moderated against spam or abusive entries",
    ],
    primaryImage: "/images/hostel-twin-room.jpg",
    secondaryImage: "/images/pg-single-room.jpg",
    primaryTag: "Resident Feedback",
    secondaryTag: "Food & WiFi Notes",
  },
  {
    id: "fraud",
    icon: Flag,
    title: "Fraud & Misleading Photo Reports",
    detailSummary:
      "If a broker quotes a different rent on call or photos don't match the room during your visit, file a report directly from the property page.",
    bullets: [
      "Flag fake listings, wrong rent, or misleading photos",
      "Generates an instant reference ID for tracking",
      "Routes straight to Stayora moderation triage",
    ],
    primaryImage: "/images/shared-flat-room.jpg",
    secondaryImage: "/images/residential-exterior.jpg",
    primaryTag: "One-Click Reporting",
    secondaryTag: "Moderation Triage",
  },
];

export function TrustTransparencySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string>(TRUST_PILLARS[0].id);

  // Alternating Left <-> Right ScrollTrigger entrance for every zig-zag row
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        el.querySelectorAll<HTMLElement>(".trust-zigzag-row").forEach((row) => {
          const leftEl = row.querySelector<HTMLElement>(".zig-left");
          const rightEl = row.querySelector<HTMLElement>(".zig-right");

          if (leftEl) {
            gsap.fromTo(
              leftEl,
              { x: -64, opacity: 0.2 },
              {
                x: 0,
                opacity: 1,
                duration: 0.72,
                ease: "power3.out",
                immediateRender: false,
                scrollTrigger: {
                  trigger: row,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          }

          if (rightEl) {
            gsap.fromTo(
              rightEl,
              { x: 64, opacity: 0.2 },
              {
                x: 0,
                opacity: 1,
                duration: 0.72,
                delay: 0.08,
                ease: "power3.out",
                immediateRender: false,
                scrollTrigger: {
                  trigger: row,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          }
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-12 overflow-x-clip"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Trust &amp; Transparency
          </Badge>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-espresso leading-[1.1]">
            Know what you&apos;re choosing.
          </h2>
        </div>

        <p className="flex items-start gap-2 text-xs text-espresso-muted max-w-sm">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <span>
            Timestamps and GPS metadata are verification evidence—always inspect
            in person before paying a deposit.
          </span>
        </p>
      </div>

      {/* Alternating Left-Right Zig-Zag Showcase */}
      <div className="relative space-y-8 lg:space-y-10">
        {/* Subtle vertical center guide line on desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute left-1/2 top-8 bottom-8 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-taupe/50 to-transparent"
        />

        {TRUST_PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          const isEven = idx % 2 === 0;
          const isActive = activeId === pillar.id;

          const textCard = (
            <div
              className={cn(
                "rounded-[2rem] border p-6 sm:p-7 transition-all duration-300 space-y-4",
                isActive
                  ? "border-navy bg-navy text-pure-white shadow-floating -translate-y-0.5"
                  : "border-beige bg-pure-white text-espresso shadow-soft hover:border-taupe"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "inline-flex h-11 w-11 items-center justify-center rounded-2xl border transition-colors",
                    isActive
                      ? "border-pure-white/20 bg-pure-white/15 text-pure-white"
                      : "border-beige bg-ivory text-navy"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
                    isActive
                      ? "bg-pure-white/15 text-beige"
                      : "bg-ivory text-terracotta border border-beige"
                  )}
                >
                  0{idx + 1} • {isActive ? "Active" : "Transparency"}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3
                  className={cn(
                    "font-editorial text-2xl sm:text-3xl font-semibold",
                    isActive ? "text-pure-white" : "text-espresso"
                  )}
                >
                  {pillar.title}
                </h3>
                <p
                  className={cn(
                    "text-xs sm:text-sm leading-relaxed",
                    isActive ? "text-beige/90" : "text-espresso-muted"
                  )}
                >
                  {pillar.detailSummary}
                </p>
              </div>

              <ul
                className={cn(
                  "space-y-1.5 border-t pt-3 text-xs",
                  isActive
                    ? "border-pure-white/15 text-ivory/95"
                    : "border-beige text-espresso"
                )}
              >
                {pillar.bullets.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0 mt-0.5",
                        isActive ? "text-terracotta" : "text-success"
                      )}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          );

          const visualCollage = (
            <div className="relative h-56 sm:h-64">
              <div
                className={cn(
                  "relative h-48 sm:h-52 w-[80%] overflow-hidden rounded-[2rem] border border-beige bg-beige/40 shadow-card transition-transform duration-500 ease-out",
                  isEven ? "mr-auto" : "ml-auto",
                  isActive && "scale-[1.02]"
                )}
              >
                <Image
                  src={pillar.primaryImage}
                  alt={pillar.primaryTag}
                  fill
                  sizes="(max-width: 1024px) 80vw, 420px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 rounded-full bg-pure-white/92 px-3 py-1 text-[11px] font-bold text-espresso shadow-soft">
                  {pillar.primaryTag}
                </span>
              </div>

              <div
                className={cn(
                  "absolute bottom-0 h-32 sm:h-36 w-[50%] overflow-hidden rounded-3xl border-4 border-pure-white bg-beige/40 shadow-floating transition-transform duration-500 ease-out",
                  isEven ? "right-0" : "left-0",
                  isActive && (isEven ? "translate-x-1 -translate-y-1" : "-translate-x-1 -translate-y-1")
                )}
              >
                <Image
                  src={pillar.secondaryImage}
                  alt={pillar.secondaryTag}
                  fill
                  sizes="260px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/65 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-navy/90 px-2.5 py-0.5 text-[10px] font-semibold text-pure-white">
                  {pillar.secondaryTag}
                </span>
              </div>
            </div>
          );

          return (
            <div
              key={pillar.id}
              onMouseEnter={() => setActiveId(pillar.id)}
              onClick={() => setActiveId(pillar.id)}
              className="trust-zigzag-row grid gap-6 lg:grid-cols-12 lg:gap-12 lg:items-center cursor-pointer"
            >
              {/* Left Column (Text on rows 1,3,5 | Visuals on rows 2,4,6) */}
              <div
                className={cn(
                  "zig-left lg:col-span-6",
                  !isEven && "lg:order-1 order-2"
                )}
              >
                {isEven ? textCard : visualCollage}
              </div>

              {/* Right Column (Visuals on rows 1,3,5 | Text on rows 2,4,6) */}
              <div
                className={cn(
                  "zig-right lg:col-span-6",
                  !isEven && "lg:order-2 order-1"
                )}
              >
                {isEven ? visualCollage : textCard}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
