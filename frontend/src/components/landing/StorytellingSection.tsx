"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

export function StorytellingSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".story-main-photo",
          { x: -40, scale: 0.94 },
          {
            x: 0,
            scale: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "top 30%",
              scrub: 0.6,
            },
          }
        );

        gsap.fromTo(
          ".story-float-top",
          { y: 45, x: 25 },
          {
            y: 0,
            x: 0,
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "center 45%",
              scrub: 0.7,
            },
          }
        );

        gsap.fromTo(
          ".story-float-bottom",
          { y: 55, x: -20 },
          {
            y: 0,
            x: 0,
            scrollTrigger: {
              trigger: el,
              start: "top 75%",
              end: "center 35%",
              scrub: 0.8,
            },
          }
        );

        gsap.fromTo(
          ".story-copy",
          { y: 24, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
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

  return (
    <section
      id="about-stayora"
      ref={sectionRef}
      className="scroll-mt-20 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 overflow-x-clip"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        {/* Left Layered Architectural Collage */}
        <div className="lg:col-span-7 relative">
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            {/* Main expanding photo */}
            <div className="story-main-photo relative aspect-[4/3] overflow-hidden rounded-[2.25rem] border border-beige bg-beige/40 shadow-card">
              <Image
                src="/images/shared-flat-room.jpg"
                alt="Warm sunlit Indian apartment bedroom"
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>

            {/* Smaller Overlapping Floating Card 1 */}
            <div className="story-float-top hidden sm:block absolute -top-6 -right-4 w-48 overflow-hidden rounded-3xl border-4 border-pure-white bg-pure-white shadow-floating">
              <div className="relative h-32 w-full">
                <Image
                  src="/images/pg-single-room.jpg"
                  alt="PG single study room"
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
              <div className="p-2.5">
                <p className="text-[11px] font-bold text-espresso">
                  PG Single Rooms
                </p>
                <p className="text-[10px] text-terracotta font-semibold">
                  From ₹10,200/mo
                </p>
              </div>
            </div>

            {/* Smaller Overlapping Floating Card 2 */}
            <div className="story-float-bottom hidden sm:block absolute -bottom-8 right-10 w-52 overflow-hidden rounded-3xl border-4 border-pure-white bg-pure-white shadow-floating">
              <div className="relative h-28 w-full">
                <Image
                  src="/images/residential-exterior.jpg"
                  alt="Navi Mumbai residential apartment building"
                  fill
                  sizes="208px"
                  className="object-cover"
                />
              </div>
              <div className="p-2.5">
                <p className="text-[11px] font-bold text-espresso">
                  Gated Residential Nodes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Editorial Narrative */}
        <div className="lg:col-span-5 space-y-5 lg:pl-6">
          <h2 className="story-copy font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-espresso leading-[1.12]">
            More than a place. Your next beginning.
          </h2>

          <p className="story-copy text-sm sm:text-base text-espresso-muted leading-relaxed">
            Calm clarity across PGs, flats, hostels, and co-living spaces in
            Navi Mumbai—with transparent INR rent, refundable deposits, and
            live-captured room photos.
          </p>

          <div className="story-copy pt-2">
            <Link href="/role-selection">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Start Your Search
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
