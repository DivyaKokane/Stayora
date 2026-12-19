"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";

gsap.registerPlugin(ScrollTrigger);

const HERO_ARCHES = [
  {
    locality: "Panvel",
    caption: "Student & Transit Hub",
    image: "/images/shared-flat-room.jpg",
    heightClass: "h-48 sm:h-64 lg:h-[46vh] lg:max-h-[430px]",
    speed: -35,
  },
  {
    locality: "Kamothe",
    caption: "Calm Academic Node",
    image: "/images/hostel-twin-room.jpg",
    heightClass: "h-56 sm:h-72 lg:h-[54vh] lg:max-h-[500px]",
    speed: -60,
  },
  {
    locality: "Belapur",
    caption: "CBD & Corporate Stays",
    image: "/images/flat-living-room.jpg",
    heightClass: "h-48 sm:h-60 lg:h-[42vh] lg:max-h-[390px]",
    speed: -24,
  },
  {
    locality: "Kharghar",
    caption: "Co-living & PGs",
    image: "/images/coliving-studio.jpg",
    heightClass: "h-52 sm:h-68 lg:h-[49vh] lg:max-h-[460px]",
    speed: -48,
  },
];

export function HeroArchSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { currentUser } = useStayora();

  const exploreHref =
    currentUser?.role === "customer" ? "/explore" : "/auth?role=customer";
  const getStartedHref = "/role-selection";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Intro reveal (respects reduced motion)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-arch-frame", {
          y: 60,
          opacity: 0,
          scale: 0.94,
          duration: 0.9,
          stagger: 0.11,
        })
          .fromTo(
            ".hero-wordmark",
            { clipPath: "inset(0 100% 0 0)", opacity: 0.2 },
            {
              clipPath: "inset(0 0% 0 0)",
              opacity: 1,
              duration: 1.05,
              ease: "power2.out",
            },
            "-=0.55"
          )
          .from(
            ".hero-copy-item",
            {
              y: 26,
              opacity: 0,
              duration: 0.7,
              stagger: 0.1,
            },
            "-=0.55"
          );

        // Desktop pinned parallax storytelling
        mm.add("(min-width: 1024px)", () => {
          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=60%",
              scrub: 0.8,
              pin: true,
              anticipatePin: 1,
            },
          });

          el.querySelectorAll<HTMLElement>(".hero-arch-frame").forEach(
            (frame, idx) => {
              const speed = HERO_ARCHES[idx]?.speed ?? -35;
              scrollTl.to(
                frame,
                {
                  y: speed,
                  scale: idx % 2 === 0 ? 1.05 : 0.97,
                  ease: "none",
                },
                0
              );
            }
          );

          scrollTl.to(
            ".hero-wordmark",
            {
              scale: 1.08,
              y: -30,
              opacity: 0.15,
              ease: "none",
            },
            0
          );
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
      className="relative overflow-hidden pt-5 pb-10 sm:pt-7 sm:pb-12 lg:pt-5 lg:pb-8 lg:min-h-[calc(100vh-4rem)] lg:flex lg:flex-col lg:justify-between"
    >
      {/* Subtle architectural warm backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(232,221,211,0.55),_transparent_65%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center">
        {/* 4 Architectural Arch Frames + Giant Overlapping Wordmark */}
        <div className="relative mx-auto w-full pt-1 pb-5 sm:pb-7">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 items-end">
            {HERO_ARCHES.map((arch) => (
              <div
                key={arch.locality}
                className={`hero-arch-frame group relative ${arch.heightClass} overflow-hidden rounded-t-[999px] border border-taupe/35 bg-beige/40 shadow-card`}
              >
                <Image
                  src={arch.image}
                  alt={`${arch.locality} Navi Mumbai accommodation`}
                  fill
                  priority
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {/* Soft mist bottom fade matching reference */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ivory via-ivory/25 to-espresso/15" />

                {/* Subtle locality tag near top of arch */}
                <div className="absolute top-5 inset-x-3 flex justify-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-pure-white/88 backdrop-blur-sm px-3 py-1 text-[10px] sm:text-xs font-semibold text-espresso shadow-soft">
                    <MapPin className="h-3 w-3 text-terracotta" />
                    {arch.locality}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Oversized Serif Brand Wordmark overlapping the 4 Arches */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <h2
              aria-hidden="true"
              className="hero-wordmark font-editorial select-none text-center text-[15vw] sm:text-[13vw] lg:text-[11.5rem] font-normal tracking-[0.14em] text-espresso/90 drop-shadow-[0_6px_28px_rgba(247,244,239,0.9)] leading-none"
            >
              STAYORA
            </h2>
          </div>
        </div>

        {/* Minimal Unboxed Tagline & CTAs blended into the Warm Ivory canvas */}
        <div className="relative z-20 -mt-2 mx-auto flex max-w-3xl flex-col items-center text-center gap-4">
          <h1 className="hero-copy-item font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-espresso">
            Find a place that feels like home.
          </h1>
          <div className="hero-copy-item flex flex-wrap items-center justify-center gap-3">
            <Link href={exploreHref}>
              <Button
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Homes
              </Button>
            </Link>
            <Link href={getStartedHref}>
              <Button
                variant="outline"
                size="md"
                leftIcon={<Compass className="h-4 w-4 text-terracotta" />}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
