"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CalendarCheck, Compass, Scale } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";
import { cn } from "@/utils/format";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    number: "01",
    title: "Discover",
    description:
      "Select Panvel, Kamothe, Belapur, or Kharghar, set your monthly INR rent range, and filter PGs, flats, or hostels.",
    image: "/images/coliving-studio.jpg",
    floatingImage: "/images/pg-single-room.jpg",
    badge: "Location & Budget",
    highlightTitle: "Navi Mumbai Stays",
    highlightMeta: "From ₹7,400/mo • Zero hidden filters",
    icon: Compass,
  },
  {
    number: "02",
    title: "Compare",
    description:
      "Inspect monthly rent, refundable security deposit, food availability, and live-captured room photos side by side.",
    image: "/images/shared-flat-room.jpg",
    floatingImage: "/images/flat-living-room.jpg",
    badge: "INR Transparency",
    highlightTitle: "Rent + Deposit Split",
    highlightMeta: "Live timestamps • House rules upfront",
    icon: Scale,
  },
  {
    number: "03",
    title: "Connect",
    description:
      "Express interest and schedule an in-person inspection or live video walkthrough directly with the provider.",
    image: "/images/residential-exterior.jpg",
    floatingImage: "/images/hostel-twin-room.jpg",
    badge: "Direct Visit Slot",
    highlightTitle: "In-Person or Video",
    highlightMeta: "Instant booking request • Track confirmations",
    icon: CalendarCheck,
  },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);
  const { currentUser } = useStayora();

  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const activeStep = STEPS[activeIndex] ?? STEPS[0];
  const ctaHref =
    currentUser?.role === "customer" ? "/explore" : "/role-selection";

  const handleActivate = (idx: number) => {
    hasInteractedRef.current = true;
    setActiveIndex(idx);
  };

  // Alternating right/left GSAP entrance whenever user hovers or selects next step
  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const enterX = activeIndex % 2 === 0 ? 52 : -52;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".how-stage-caption",
          { x: enterX, opacity: 0.2 },
          {
            x: 0,
            opacity: 1,
            duration: 0.48,
            ease: "power3.out",
          }
        );

        gsap.fromTo(
          ".how-floating-card",
          { x: -enterX * 0.75, y: 16, scale: 0.93, opacity: 0.25 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "power3.out",
          }
        );

        gsap.fromTo(
          ".how-stage-badge",
          { x: enterX * 0.5, opacity: 0.3 },
          {
            x: 0,
            opacity: 1,
            duration: 0.38,
            ease: "power2.out",
          }
        );
      });
    }, stageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [activeIndex]);

  // Alternating right/left scroll-driven entrance & desktop visual parallax
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        el.querySelectorAll<HTMLElement>(".how-step-card").forEach(
          (card, idx) => {
            const fromX = idx % 2 === 0 ? 44 : -44;
            gsap.fromTo(
              card,
              { x: fromX, opacity: 0.25 },
              {
                x: 0,
                opacity: 1,
                duration: 0.65,
                delay: idx * 0.08,
                ease: "power3.out",
                immediateRender: false,
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          }
        );

        gsap.fromTo(
          ".how-progress-spine",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 75%",
              end: "center 40%",
              scrub: 0.6,
            },
          }
        );

        gsap.fromTo(
          ".how-visual-stage",
          { y: 30, scale: 0.95 },
          {
            y: -14,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              end: "bottom 25%",
              scrub: 0.75,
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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="scroll-mt-20 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 overflow-x-clip"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive Step Timeline */}
        <div className="lg:col-span-5 space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
              How Stayora Works
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-espresso leading-[1.08]">
              A simpler way to find your stay.
            </h2>
          </div>

          <div className="relative pl-5 space-y-3.5">
            {/* Animated Vertical Progress Spine */}
            <div
              aria-hidden="true"
              className="absolute left-1.5 top-4 bottom-4 w-[2px] rounded-full bg-beige overflow-hidden"
            >
              <div className="how-progress-spine h-full w-full origin-top bg-gradient-to-b from-terracotta via-navy to-espresso" />
            </div>

            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeIndex === idx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onMouseEnter={() => handleActivate(idx)}
                  onFocus={() => handleActivate(idx)}
                  onClick={() => handleActivate(idx)}
                  className={cn(
                    "how-step-card relative w-full text-left rounded-3xl border p-5 transition-all duration-300 cursor-pointer",
                    isActive
                      ? "border-navy/45 bg-pure-white shadow-card translate-x-1.5"
                      : "border-beige/80 bg-pure-white/70 shadow-soft hover:border-taupe hover:bg-pure-white"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300",
                        isActive
                          ? "bg-navy text-pure-white"
                          : "bg-beige/70 text-navy"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-editorial text-2xl font-semibold text-espresso">
                          {step.title}
                        </h3>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase transition-colors",
                            isActive
                              ? "bg-navy text-pure-white"
                              : "bg-ivory text-terracotta border border-beige"
                          )}
                        >
                          Step {step.number}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-espresso-muted leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-1">
            <Link href={ctaHref}>
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Start Exploring Stays
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Cinematic Cursor- & Hover-Reactive Visual Stage */}
        <div className="lg:col-span-7">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            className="how-visual-stage relative"
          >
            {/* Main Cross-Fading Property Frame */}
            <div className="relative aspect-[16/11] overflow-hidden rounded-[2.5rem] border border-beige bg-beige/40 shadow-floating">
              {STEPS.map((step, idx) => (
                <Image
                  key={step.number}
                  src={step.image}
                  alt={step.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className={cn(
                    "object-cover transition-all duration-700 ease-out",
                    idx === activeIndex
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-105 pointer-events-none"
                  )}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-espresso/15" />

              {/* Top Step Pill */}
              <div className="how-stage-badge absolute top-5 left-5 inline-flex items-center gap-2 rounded-full bg-pure-white/92 backdrop-blur-sm px-3.5 py-1.5 text-xs font-bold text-espresso shadow-soft">
                <span className="h-2 w-2 rounded-full bg-terracotta" />
                <span>
                  {activeStep.number} • {activeStep.badge}
                </span>
              </div>

              {/* Bottom Step Caption inside frame */}
              <div className="how-stage-caption absolute bottom-6 left-6 right-6 sm:right-64 text-pure-white space-y-1">
                <p className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {activeStep.title}
                </p>
                <p className="text-xs sm:text-sm text-ivory/90 line-clamp-2">
                  {activeStep.highlightMeta}
                </p>
              </div>
            </div>

            {/* Layered Cursor-Parallax Floating Preview Card */}
            <div
              style={{
                transform: `translate3d(${tilt.x * 12}px, ${tilt.y * 10}px, 0)`,
                transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="how-floating-card hidden sm:block absolute -bottom-6 right-6 w-60 overflow-hidden rounded-[1.75rem] border-4 border-pure-white bg-pure-white shadow-floating"
            >
              <div className="relative h-32 w-full bg-beige/40">
                {STEPS.map((step, idx) => (
                  <Image
                    key={`${step.number}-float`}
                    src={step.floatingImage}
                    alt={step.highlightTitle}
                    fill
                    sizes="240px"
                    className={cn(
                      "object-cover transition-opacity duration-500",
                      idx === activeIndex
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none"
                    )}
                  />
                ))}
              </div>
              <div className="p-3 space-y-0.5">
                <p className="text-xs font-extrabold text-espresso">
                  {activeStep.highlightTitle}
                </p>
                <p className="text-[11px] text-terracotta font-semibold">
                  {activeStep.highlightMeta}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
