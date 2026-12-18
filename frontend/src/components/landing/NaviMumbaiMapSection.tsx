"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import { INITIAL_PROPERTIES } from "@/mock-data/properties";
import { cn, formatInr } from "@/utils/format";

gsap.registerPlugin(ScrollTrigger);

const LOCALITY_PINS = [
  {
    name: "Belapur",
    landmark: "CBD • Harbour Line",
    desc: "CBD corporate hub, Harbour Line connectivity, and sector flats & PGs.",
    image: "/images/flat-living-room.jpg",
    posClass: "top-[42%] left-[12%] sm:left-[18%]",
  },
  {
    name: "Kharghar",
    landmark: "NIFT • Central Park",
    desc: "Co-living & student hub near NIFT, NMIMS, and Central Park.",
    image: "/images/coliving-studio.jpg",
    posClass: "top-[34%] left-[42%] sm:left-[43%]",
  },
  {
    name: "Kamothe",
    landmark: "MGM • Mansarovar",
    desc: "Quiet sectors beside MGM Medical College & Mansarovar Station.",
    image: "/images/hostel-twin-room.jpg",
    posClass: "top-[64%] left-[52%] sm:left-[56%]",
  },
  {
    name: "Panvel",
    landmark: "Pillai Campus • Junction",
    desc: "Major transit junction near Pillai Campus with hostels and PGs.",
    image: "/images/shared-flat-room.jpg",
    posClass: "top-[48%] right-[8%] sm:right-[12%]",
  },
] as const;

export function NaviMumbaiMapSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const hasHoveredRef = useRef(false);
  const { currentUser } = useStayora();

  const [activeName, setActiveName] =
    useState<(typeof LOCALITY_PINS)[number]["name"]>("Kharghar");
  const [mapParallax, setMapParallax] = useState({ x: 0, y: 0 });

  const statsByLocality = useMemo(() => {
    const map: Record<string, { count: number; minRent: number }> = {};
    INITIAL_PROPERTIES.filter((p) => p.status === "approved").forEach((p) => {
      const existing = map[p.locality];
      if (!existing) {
        map[p.locality] = { count: 1, minRent: p.monthlyRent };
      } else {
        existing.count += 1;
        existing.minRent = Math.min(existing.minRent, p.monthlyRent);
      }
    });
    return map;
  }, []);

  const activePin =
    LOCALITY_PINS.find((p) => p.name === activeName) ?? LOCALITY_PINS[1];
  const activeStats = statsByLocality[activePin.name] ?? {
    count: 3,
    minRent: 8500,
  };

  const handleActivatePin = (
    name: (typeof LOCALITY_PINS)[number]["name"]
  ) => {
    if (name !== activeName) {
      hasHoveredRef.current = true;
      setActiveName(name);
    }
  };

  // GSAP spring animation when cursor moves between Belapur, Kharghar, Kamothe, Panvel
  useEffect(() => {
    if (!hasHoveredRef.current) return;
    const stageEl = mapStageRef.current;
    if (!stageEl) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".active-pin-bubble",
          { y: 12, scale: 0.86, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.36,
            ease: "back.out(1.6)",
          }
        );

        gsap.fromTo(
          ".map-spotlight-card",
          { scale: 0.97 },
          { scale: 1, duration: 0.32, ease: "power2.out" }
        );

        gsap.fromTo(
          ".map-spotlight-copy",
          { y: 10, opacity: 0.35 },
          { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
        );
      });
    }, mapStageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [activeName]);

  // Scroll entrance animations
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".map-pin-btn",
          { scale: 0.85, y: 18, opacity: 0.3 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: "back.out(1.4)",
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          ".map-spotlight-card",
          { y: 28, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !mapStageRef.current) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMapParallax({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const exploreAllHref =
    currentUser?.role === "customer" ? "/explore" : "/auth?role=customer";
  const exploreLocalityHref =
    currentUser?.role === "customer"
      ? `/search?locality=${encodeURIComponent(activePin.name)}`
      : "/auth?role=customer";

  return (
    <section
      id="locations"
      ref={sectionRef}
      className="scroll-mt-20 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-6"
    >
      {/* Top Editorial Heading Row */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
            Navi Mumbai
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-espresso leading-[1.1]">
            Your next home is closer than you think.
          </h2>
        </div>
        <Link href={exploreAllHref}>
          <Button variant="outline" size="sm">
            Explore All Localities
          </Button>
        </Link>
      </div>

      {/* Seamless Natural Corridor Map Visualization */}
      <div
        ref={mapStageRef}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={() => setMapParallax({ x: 0, y: 0 })}
        className="relative h-[450px] sm:h-[500px]"
      >
        {/* Softly fading topographic dots + transit paths with subtle cursor parallax */}
        <div
          style={{
            transform: `translate3d(${mapParallax.x * -10}px, ${mapParallax.y * -8}px, 0)`,
            transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_100%)]"
        >
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: "radial-gradient(#B68D79 1.2px, transparent 1.2px)",
              backgroundSize: "22px 22px",
            }}
          />
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-60"
            aria-hidden="true"
          >
            <path
              d="M 140 220 Q 320 135 460 165 T 620 295 T 860 225"
              fill="none"
              stroke="#C8B5A8"
              strokeWidth="4"
              strokeDasharray="10 10"
            />
            <path
              d="M 80 365 Q 350 390 580 330 T 940 295"
              fill="none"
              stroke="#E8DDD3"
              strokeWidth="3"
            />
          </svg>
        </div>

        {/* Desktop/Tablet Floating Interactive Pins */}
        <div className="hidden sm:block absolute inset-0">
          {LOCALITY_PINS.map((pin) => {
            const active = pin.name === activeName;
            const stats = statsByLocality[pin.name] ?? {
              count: 2,
              minRent: 8500,
            };
            return (
              <div
                key={pin.name}
                style={{
                  transform: `translate3d(${mapParallax.x * (active ? 8 : 4)}px, ${mapParallax.y * (active ? 6 : 3)}px, 0)`,
                  transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={cn(
                  `absolute ${pin.posClass}`,
                  active ? "z-30" : "z-10"
                )}
              >
                {/* Floating Animated Mini Preview Bubble above hovered pin */}
                {active && (
                  <div className="active-pin-bubble pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-52 overflow-hidden rounded-2xl border-2 border-pure-white bg-pure-white p-2 shadow-floating">
                    <div className="relative h-24 w-full overflow-hidden rounded-xl bg-beige/40">
                      <Image
                        src={pin.image}
                        alt={pin.name}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-navy/90 px-2 py-0.5 text-[10px] font-bold text-pure-white tabular-nums">
                        From {formatInr(stats.minRent)}/mo
                      </span>
                    </div>
                    <div className="px-1 pt-1.5 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-espresso">
                        {pin.landmark}
                      </span>
                      <span className="font-semibold text-terracotta">
                        {stats.count} stays
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleActivatePin(pin.name)}
                  onMouseEnter={() => handleActivatePin(pin.name)}
                  onFocus={() => handleActivatePin(pin.name)}
                  className={cn(
                    "map-pin-btn relative flex items-center gap-2.5 rounded-full border px-3.5 py-2 shadow-card transition-all duration-300 cursor-pointer",
                    active
                      ? "scale-110 -translate-y-0.5 border-navy bg-navy text-pure-white shadow-floating"
                      : "border-beige bg-pure-white/95 text-espresso hover:border-taupe hover:scale-105"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-navy/25 animate-ping"
                    />
                  )}
                  <span className="relative h-8 w-8 overflow-hidden rounded-full border border-beige shrink-0">
                    <Image
                      src={pin.image}
                      alt={pin.name}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </span>
                  <div className="relative text-left pr-1.5">
                    <p className="text-xs font-bold leading-none">{pin.name}</p>
                    <p
                      className={cn(
                        "text-[10px] mt-0.5 tabular-nums",
                        active ? "text-beige" : "text-espresso-muted"
                      )}
                    >
                      {stats.count} Stays
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile Locality Selector Pills */}
        <div className="sm:hidden relative z-10 p-4 flex flex-wrap gap-2">
          {LOCALITY_PINS.map((pin) => (
            <button
              key={pin.name}
              type="button"
              onClick={() => handleActivatePin(pin.name)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                pin.name === activeName
                  ? "bg-navy text-pure-white"
                  : "bg-pure-white text-espresso border border-beige"
              )}
            >
              {pin.name} ({statsByLocality[pin.name]?.count ?? 2})
            </button>
          ))}
        </div>

        {/* Active Dark Navy Spotlight Card */}
        <div className="map-spotlight-card absolute bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[370px] z-30 rounded-3xl bg-navy p-5 text-pure-white shadow-floating border border-pure-white/15">
          <div className="flex items-center gap-3.5">
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl border border-pure-white/20 bg-espresso">
              {LOCALITY_PINS.map((pin) => (
                <Image
                  key={pin.name}
                  src={pin.image}
                  alt={pin.name}
                  fill
                  sizes="80px"
                  className={cn(
                    "object-cover transition-all duration-500 ease-out",
                    pin.name === activeName
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-110 pointer-events-none"
                  )}
                />
              ))}
            </div>
            <div className="map-spotlight-copy min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-terracotta uppercase tracking-wider">
                <MapPin className="h-3 w-3" />
                <span>{activePin.landmark}</span>
              </div>
              <h3 className="text-xl font-extrabold text-pure-white">
                {activePin.name}
              </h3>
              <p className="text-[11px] text-beige tabular-nums">
                {activeStats.count} stays • From {formatInr(activeStats.minRent)}/mo
              </p>
            </div>
          </div>

          <p className="map-spotlight-copy mt-3 text-xs text-beige/90 leading-relaxed">
            {activePin.desc}
          </p>

          <div className="mt-4">
            <Link href={exploreLocalityHref}>
              <Button
                size="sm"
                variant="secondary"
                className="w-full"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Explore {activePin.name}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
