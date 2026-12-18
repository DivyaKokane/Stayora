"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import { INITIAL_PROPERTIES } from "@/mock-data/properties";
import { cn, formatInr } from "@/utils/format";

gsap.registerPlugin(ScrollTrigger);

const FEATURED_SLIDES = INITIAL_PROPERTIES.filter(
  (p) => p.status === "approved"
).slice(0, 7);

export function FeaturedCarouselSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { currentUser } = useStayora();

  const [activeIndex, setActiveIndex] = useState(3);
  const [stageWidth, setStageWidth] = useState(1200);
  const [cursorTilt, setCursorTilt] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const lastZoneIndex = useRef<number | null>(null);

  const count = FEATURED_SLIDES.length;
  const activeProperty = FEATURED_SLIDES[activeIndex] ?? FEATURED_SLIDES[0];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateWidth = () => {
      setStageWidth(stage.clientWidth || 1200);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const prevSlide = () => {
    lastZoneIndex.current = null;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const nextSlide = () => {
    lastZoneIndex.current = null;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".carousel-header-item",
          { y: 24, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          ".fanned-card-item",
          { y: 36, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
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

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const stage = stageRef.current;
    if (!stage) return;

    if (isDragging && dragStartX.current !== null) {
      const delta = e.clientX - dragStartX.current;
      setDragOffset(Math.max(-140, Math.min(140, delta)));
      return;
    }

    // Live cursor tracking on desktop mouse movement
    if (e.pointerType === "mouse") {
      const rect = stage.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width; // 0..1
      const relY = (e.clientY - rect.top) / rect.height; // 0..1
      const normX = Math.max(-1, Math.min(1, (relX - 0.5) * 2));
      const normY = Math.max(-1, Math.min(1, (relY - 0.5) * 2));

      setCursorTilt({ x: normX, y: normY });

      // Scrub active card smoothly across 5 horizontal cursor zones
      const zone = Math.min(
        count - 1,
        Math.max(0, Math.floor(relX * count))
      );
      if (lastZoneIndex.current !== zone) {
        lastZoneIndex.current = zone;
        setActiveIndex(zone);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging && dragStartX.current !== null) {
      const delta = e.clientX - dragStartX.current;
      if (delta < -45) nextSlide();
      if (delta > 45) prevSlide();
    }
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handlePointerLeave = () => {
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
    setCursorTilt({ x: 0, y: 0 });
    lastZoneIndex.current = null;
  };

  const maxVisibleOffset = stageWidth >= 920 ? 3 : 2;
  const spreadStep =
    stageWidth >= 1024
      ? Math.min(220, Math.max(180, stageWidth * 0.155))
      : stageWidth >= 640
      ? 170
      : 128;

  const activeLink =
    currentUser?.role === "customer"
      ? `/properties/${activeProperty.id}`
      : "/auth?role=customer";

  return (
    <section
      id="featured-homes"
      ref={sectionRef}
      className="scroll-mt-20 relative mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 overflow-x-clip"
    >
      {/* Editorial Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-1.5">
            <p className="carousel-header-item text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
              Popular Across Navi Mumbai
            </p>
            <h2 className="carousel-header-item font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-espresso">
              Find your kind of home.
            </h2>
          </div>

          <div className="carousel-header-item flex items-center gap-3">
            <Link
              href={
                currentUser?.role === "customer"
                  ? "/explore"
                  : "/auth?role=customer"
              }
            >
              <Button variant="outline" size="sm">
                View All Stays
              </Button>
            </Link>
          </div>
        </div>

        {/* Cursor-Reactive Fanned Overlapping Carousel */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className="relative z-10 mx-auto h-[450px] sm:h-[515px] lg:h-[545px] flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          {FEATURED_SLIDES.map((property, index) => {
            const offset = getRelativeOffset(index);
            const abs = Math.abs(offset);
            const isCenter = offset === 0;

            // Live cursor parallax + drag offset
            const parallaxX = cursorTilt.x * (isCenter ? -14 : 9 * (abs + 1));
            const parallaxY = cursorTilt.y * (isCenter ? -7 : 5);
            const cursorRotate = cursorTilt.x * (isCenter ? 2.2 : 1.2);

            const translateX =
              offset * spreadStep +
              parallaxX +
              (isCenter ? dragOffset * 0.65 : dragOffset * 0.25);
            const translateY =
              (abs === 0 ? 0 : abs === 1 ? 16 : abs === 2 ? 34 : 52) + parallaxY;
            const rotateDeg = offset * 5.2 + cursorRotate;
            const scale =
              abs === 0 ? 1 : abs === 1 ? 0.89 : abs === 2 ? 0.78 : 0.68;
            const zIndex = 40 - abs * 10;
            const opacity =
              abs > maxVisibleOffset
                ? 0
                : abs === 3
                ? 0.78
                : abs === 2
                ? 0.9
                : 1;

            const cardLink =
              currentUser?.role === "customer"
                ? `/properties/${property.id}`
                : "/auth?role=customer";

            return (
              <div
                key={property.id}
                onClick={() => {
                  if (!isCenter) {
                    lastZoneIndex.current = index;
                    setActiveIndex(index);
                  }
                }}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  pointerEvents: abs > maxVisibleOffset ? "none" : "auto",
                  transition: isDragging
                    ? "none"
                    : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
                }}
                className={cn(
                  "fanned-card-item absolute w-[290px] sm:w-[355px] lg:w-[385px] rounded-[2.25rem] border-4 border-pure-white bg-pure-white p-3.5 shadow-floating",
                  !isCenter && "cursor-pointer hover:brightness-[0.98]"
                )}
              >
                <div className="relative aspect-[4/3.65] overflow-hidden rounded-[1.65rem] bg-beige/40">
                  <Image
                    src={property.photos[0]?.url || "/images/pg-single-room.jpg"}
                    alt={property.title}
                    fill
                    sizes="(max-width: 640px) 290px, 385px"
                    className="object-cover pointer-events-none"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="navy">{property.category}</Badge>
                  </div>
                </div>

                <div className="px-2 pt-3 pb-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-espresso line-clamp-1">
                      {property.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-espresso shrink-0">
                      <Star className="h-3.5 w-3.5 fill-terracotta text-terracotta" />
                      {property.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-espresso-muted">
                      <MapPin className="h-3 w-3 text-terracotta" />
                      {property.locality}, Navi Mumbai
                    </span>
                    <span className="font-extrabold text-navy tabular-nums">
                      {formatInr(property.monthlyRent)}/mo
                    </span>
                  </div>

                  {isCenter && (
                    <div className="pt-1.5">
                      <Link
                        href={cardLink}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ivory py-1.5 text-xs font-semibold text-navy border border-beige hover:bg-navy hover:text-pure-white transition-colors"
                      >
                        <span>View Property</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      {/* Balanced Bottom Snapshot & Accessible Controls */}
      <div className="relative z-10 mt-6 grid gap-4 pt-4 lg:grid-cols-3 lg:items-center">
          {/* Active Stay Quick Specs */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs">
            <span className="rounded-full bg-pure-white px-3 py-1.5 font-semibold text-espresso border border-beige shadow-soft">
              Deposit: {formatInr(activeProperty.securityDeposit)}
            </span>
            <span className="rounded-full bg-pure-white px-3 py-1.5 font-medium text-espresso-muted border border-beige">
              {activeProperty.roomSharing.slice(0, 2).join(" / ")}
            </span>
            <span className="rounded-full bg-pure-white px-3 py-1.5 font-medium text-espresso-muted border border-beige">
              {activeProperty.occupancyPreference}
            </span>
          </div>

          {/* Center Prev / Dots / Next */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous featured home"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-pure-white text-espresso shadow-soft transition-colors hover:border-navy hover:bg-navy hover:text-pure-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {FEATURED_SLIDES.map((prop, idx) => (
                <button
                  key={prop.id}
                  type="button"
                  aria-label={`Select ${prop.title}`}
                  onClick={() => {
                    lastZoneIndex.current = idx;
                    setActiveIndex(idx);
                  }}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    idx === activeIndex
                      ? "w-7 bg-navy"
                      : "w-2 bg-taupe/70 hover:bg-terracotta"
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next featured home"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-pure-white text-espresso shadow-soft transition-colors hover:border-navy hover:bg-navy hover:text-pure-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Stay Count & Direct Action */}
          <div className="flex items-center justify-center lg:justify-end gap-3">
            <span className="text-xs font-semibold text-espresso-muted tabular-nums">
              0{activeIndex + 1} / 0{count} • {activeProperty.locality}
            </span>
            <Link href={activeLink}>
              <Button
                size="sm"
                variant="primary"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Inspect Stay
              </Button>
            </Link>
          </div>
        </div>
    </section>
  );
}
