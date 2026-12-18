"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";
import { cn } from "@/utils/format";

gsap.registerPlugin(ScrollTrigger);

const FAQ_ITEMS = [
  {
    q: "How does Stayora work?",
    a: "Choose whether you're a Customer looking for a stay or a Provider listing a property, verify your Indian mobile number via OTP, set your profile and Navi Mumbai preferences, and connect directly to request in-person or video visits.",
    image: "/images/pg-single-room.jpg",
    caption: "Verified Onboarding • Customer & Provider Flows",
  },
  {
    q: "Which locations does Stayora currently support?",
    a: "Stayora's initial release supports four focused Navi Mumbai localities: Panvel, Kamothe, Belapur, and Kharghar—keeping listings curated and commuter-friendly.",
    image: "/images/coliving-studio.jpg",
    caption: "Panvel • Kamothe • Belapur • Kharghar",
  },
  {
    q: "Can I find both PGs and flats?",
    a: "Yes. You can discover and filter across PGs, 1 BHK & 2 BHK Flats, Student Hostels, Co-living suites, and Shared Accommodation rooms with clear monthly INR rent and deposits.",
    image: "/images/flat-living-room.jpg",
    caption: "PGs, 1–2 BHK Flats, Hostels & Co-living",
  },
  {
    q: "How can I request a property visit?",
    a: "Open any property details page and tap Request Visit to choose a preferred date, time slot, and either an In-Person Visit or a Live Video Walkthrough. Track confirmations in Enquiries & Visits.",
    image: "/images/hostel-twin-room.jpg",
    caption: "In-Person Inspections & Video Walkthroughs",
  },
  {
    q: "How does Stayora's property photo system work?",
    a: "Property providers capture fresh room photos using Stayora's in-app camera interface (gallery uploads are disabled), attaching capture timestamps and optional GPS metadata as verification evidence alongside listing review.",
    image: "/images/shared-flat-room.jpg",
    caption: "In-App Camera • Timestamp & GPS Evidence",
  },
];

export function FaqSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const activeFaq = FAQ_ITEMS[activeIndex] ?? FAQ_ITEMS[0];

  const handleActivate = (idx: number) => {
    hasInteractedRef.current = true;
    setActiveIndex(idx);
  };

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const captionEl = captionRef.current;
    if (!captionEl) return;

    const enterX = activeIndex % 2 === 0 ? 32 : -32;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".faq-caption-inner",
          { x: enterX, opacity: 0.25 },
          { x: 0, opacity: 1, duration: 0.4, ease: "power2.out" }
        );
      });
    }, captionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [activeIndex]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        el.querySelectorAll<HTMLElement>(".faq-row").forEach((row, idx) => {
          const fromX = idx % 2 === 0 ? 36 : -36;
          gsap.fromTo(
            row,
            { x: fromX, opacity: 0.25 },
            {
              x: 0,
              opacity: 1,
              duration: 0.6,
              delay: idx * 0.06,
              ease: "power3.out",
              immediateRender: false,
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                once: true,
              },
            }
          );
        });

        gsap.fromTo(
          ".faq-photo-frame",
          { y: 30, scale: 0.94 },
          {
            y: -20,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              end: "bottom 20%",
              scrub: 0.8,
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

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 overflow-x-clip"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
              Questions &amp; Answers
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-espresso">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = activeIndex === idx;
              return (
                <div
                  key={item.q}
                  onMouseEnter={() => handleActivate(idx)}
                  className={cn(
                    "faq-row overflow-hidden rounded-3xl border transition-all duration-300",
                    isOpen
                      ? "border-navy/45 bg-pure-white shadow-card translate-x-1"
                      : "border-beige bg-pure-white/85 shadow-soft hover:border-taupe"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onFocus={() => handleActivate(idx)}
                    onClick={() => handleActivate(idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-espresso">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-beige/70 text-navy transition-all duration-300",
                        isOpen && "rotate-45 bg-navy text-pure-white"
                      )}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>

                  <div
                    className={cn(
                      "grid transition-all duration-300 ease-out",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-xs sm:text-sm text-espresso-muted leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Scroll-Scrubbed & Hover-Animated Photo Frame */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="faq-photo-frame relative aspect-[4/4.2] overflow-hidden rounded-[2.25rem] border border-beige bg-beige/40 shadow-floating">
            {FAQ_ITEMS.map((item, idx) => (
              <Image
                key={item.image}
                src={item.image}
                alt={item.caption}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className={cn(
                  "object-cover transition-all duration-500 ease-out",
                  idx === activeIndex
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-105 pointer-events-none"
                )}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" />
            <div
              ref={captionRef}
              className="absolute bottom-5 left-5 right-5 rounded-2xl bg-pure-white/92 backdrop-blur-sm p-4 border border-beige shadow-soft transition-all duration-300"
            >
              <div className="faq-caption-inner flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-espresso">
                  {activeFaq.caption}
                </p>
                <span className="shrink-0 rounded-full bg-navy/10 px-2.5 py-0.5 text-[10px] font-bold text-navy">
                  0{activeIndex + 1} / 0{FAQ_ITEMS.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
