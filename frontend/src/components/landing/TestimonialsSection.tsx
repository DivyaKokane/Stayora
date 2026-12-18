"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, Star } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const ROW_ONE = [
  {
    name: "Ananya Deshmukh",
    role: "Demo • NIFT Student",
    locality: "Kharghar, Navi Mumbai",
    rating: 4.9,
    quote:
      "The room matched the live-captured photos, and seeing the deposit upfront saved three wasted visits.",
    image: "/images/coliving-studio.jpg",
  },
  {
    name: "Rohan Kulkarni",
    role: "Demo • Working Professional",
    locality: "Belapur, Navi Mumbai",
    rating: 4.8,
    quote:
      "Found a calm 1 BHK near CBD Belapur station within budget and scheduled a visit in under two minutes.",
    image: "/images/flat-living-room.jpg",
  },
  {
    name: "Meera Nair",
    role: "Demo • Resident",
    locality: "Kharghar, Navi Mumbai",
    rating: 4.7,
    quote:
      "Easy to filter single rooms with washing machine and RO water included before booking a visit.",
    image: "/images/pg-single-room.jpg",
  },
];

const ROW_TWO = [
  {
    name: "Snehal Patil",
    role: "Demo • MGM Student",
    locality: "Kamothe, Navi Mumbai",
    rating: 4.7,
    quote:
      "Filtering hostels with meals included near MGM Hospital made moving to Navi Mumbai stress-free.",
    image: "/images/hostel-twin-room.jpg",
  },
  {
    name: "Aditya Sharma",
    role: "Demo • Resident",
    locality: "Panvel, Navi Mumbai",
    rating: 4.6,
    quote:
      "Moved into a shared 2 BHK near Pillai Campus with clear house rules and zero surprise charges.",
    image: "/images/shared-flat-room.jpg",
  },
  {
    name: "Kabir Joshi",
    role: "Demo • Working Professional",
    locality: "Belapur, Navi Mumbai",
    rating: 4.8,
    quote:
      "Photo timestamps and clear maintenance splits made comparing PGs across Sector 11 effortless.",
    image: "/images/residential-exterior.jpg",
  },
];

function TestimonialCard({
  item,
  imageFirst,
}: {
  item: (typeof ROW_ONE)[number];
  imageFirst: boolean;
}) {
  return (
    <article className="w-[340px] sm:w-[440px] shrink-0 grid grid-cols-12 gap-4 items-center rounded-[2rem] border border-beige bg-pure-white p-4 shadow-soft transition-transform duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className={imageFirst ? "col-span-5" : "col-span-5 order-2"}>
        <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-beige/40">
          <Image
            src={item.image}
            alt={item.locality}
            fill
            sizes="200px"
            className="object-cover"
          />
        </div>
      </div>

      <div
        className={`col-span-7 space-y-2 px-1 ${imageFirst ? "" : "order-1"}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-espresso truncate">
              {item.name}
            </h3>
            <p className="text-[11px] font-medium text-terracotta truncate">
              {item.role}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ivory px-2 py-0.5 text-[11px] font-bold text-espresso border border-beige shrink-0">
            <Star className="h-3 w-3 fill-terracotta text-terracotta" />
            {item.rating}
          </span>
        </div>

        <p className="text-xs text-espresso-muted leading-relaxed line-clamp-3">
          &ldquo;{item.quote}&rdquo;
        </p>

        <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy">
          <MapPin className="h-3 w-3 text-terracotta" />
          {item.locality}
        </p>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".testimonials-heading",
          { y: 24, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );

        // Continuous scroll-scrubbed opposing drift for dual rows
        gsap.to(".testimonials-scroll-row-1", {
          x: -90,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });

        gsap.to(".testimonials-scroll-row-2", {
          x: 90,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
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
      className="py-16 sm:py-24 space-y-10 overflow-hidden"
    >
      <div className="testimonials-heading mx-auto max-w-2xl px-4 text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
          Demo Resident Stories
        </p>
        <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-espresso">
          Loved by people finding their place.
        </h2>
      </div>

      {/* Dual Animated Marquee + Scroll-Scrubbed Tracks (Hover pauses gently) */}
      <div className="group/marquee space-y-5">
        {/* Row 1 */}
        <div className="testimonials-scroll-row-1 flex overflow-hidden">
          <div className="animate-marquee-left flex gap-5 pr-5">
            {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
              <TestimonialCard
                key={`r1-${idx}-${item.name}`}
                item={item}
                imageFirst={idx % 2 === 1}
              />
            ))}
          </div>
        </div>

        {/* Row 2 */}
        <div className="testimonials-scroll-row-2 flex overflow-hidden">
          <div className="animate-marquee-right flex gap-5 pr-5">
            {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
              <TestimonialCard
                key={`r2-${idx}-${item.name}`}
                item={item}
                imageFirst={idx % 2 === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
