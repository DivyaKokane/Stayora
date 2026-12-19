"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

export function CinematicRevealSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Scrubbed image expansion matching Screenshot 05
        gsap.fromTo(
          ".cinematic-bg-frame",
          { scale: 0.88, borderRadius: "40px" },
          {
            scale: 1,
            borderRadius: "0px",
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              end: "center center",
              scrub: 0.8,
            },
          }
        );

        gsap.fromTo(
          ".cinematic-inner-card",
          { y: 70, scale: 0.82, opacity: 0.2 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 65%",
              end: "center 40%",
              scrub: 0.8,
            },
          }
        );

        gsap.fromTo(
          ".cinematic-text",
          { y: 24, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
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

  return (
    <section ref={sectionRef} className="py-10 sm:py-16 overflow-hidden">
      <div className="cinematic-bg-frame relative mx-auto flex items-center min-h-[540px] sm:min-h-[600px] w-full overflow-hidden bg-espresso">
        <Image
          src="/images/flat-living-room.jpg"
          alt="Realistic Indian furnished apartment living space"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso/85 via-espresso/45 to-espresso/25" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-16 sm:px-10 sm:py-24 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5 text-pure-white">
            <p className="cinematic-text text-xs font-bold uppercase tracking-[0.2em] text-beige">
              Real Residential Interiors
            </p>
            <h2 className="cinematic-text font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-pure-white leading-[1.06]">
              Step inside. Imagine living here.
            </h2>
            <p className="cinematic-text max-w-md text-sm sm:text-base text-beige/90 leading-relaxed">
              From morning sunlight in a Kharghar study room to spacious 1 BHK
              balconies in CBD Belapur, inspect every corner before you book a
              visit.
            </p>
            <div className="cinematic-text pt-2">
              <Link href="/role-selection">
                <Button
                  size="lg"
                  variant="secondary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </div>

          {/* Floating Inner Rounded Property Card matching Screenshot 05 */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="cinematic-inner-card w-full max-w-sm overflow-hidden rounded-[2.25rem] border-[6px] border-pure-white bg-pure-white shadow-floating">
              <div className="relative aspect-[4/3.6] overflow-hidden rounded-[1.8rem]">
                <Image
                  src="/images/pg-single-room.jpg"
                  alt="Warm PG single bedroom interior"
                  fill
                  sizes="384px"
                  className="object-cover"
                />
              </div>
              <div className="px-3 pt-3 pb-1.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-espresso">
                    Single Study Suite • Kharghar
                  </p>
                  <p className="text-espresso-muted">
                    Meals, WiFi &amp; housekeeping included
                  </p>
                </div>
                <span className="rounded-full bg-navy px-3 py-1 font-extrabold text-pure-white tabular-nums">
                  ₹11,500/mo
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
