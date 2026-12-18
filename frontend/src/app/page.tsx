"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinematicRevealSection } from "@/components/landing/CinematicRevealSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FeaturedCarouselSection } from "@/components/landing/FeaturedCarouselSection";
import { FinalCtaFooterSection } from "@/components/landing/FinalCtaFooterSection";
import { HeroArchSection } from "@/components/landing/HeroArchSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { NaviMumbaiMapSection } from "@/components/landing/NaviMumbaiMapSection";
import { StorytellingSection } from "@/components/landing/StorytellingSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { TrustTransparencySection } from "@/components/landing/TrustTransparencySection";

gsap.registerPlugin(ScrollTrigger);

export default function CinematicLandingPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const progressEl = progressRef.current;
    if (!container || !progressEl) return;

    const ctx = gsap.context(() => {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });
    }, containerRef);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative bg-ivory overflow-x-clip">
      {/* Subtle Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 z-30 h-[2px] bg-beige/60 pointer-events-none"
      >
        <div
          ref={progressRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-terracotta via-navy to-espresso"
        />
      </div>

      {/* Section 1: Architectural 4-Arch Hero & Oversized STAYORA Wordmark */}
      <HeroArchSection />

      {/* Section 2: Property Storytelling */}
      <StorytellingSection />

      {/* Section 3: Featured Homes Fanned Carousel */}
      <FeaturedCarouselSection />

      {/* Section 4: Four Localities of Navi Mumbai Map */}
      <NaviMumbaiMapSection />

      {/* Section 5: Cinematic Property Image Reveal */}
      <CinematicRevealSection />

      {/* Section 6: How Stayora Works */}
      <HowItWorksSection />

      {/* Section 7: Trust & Transparency */}
      <TrustTransparencySection />

      {/* Section 8: Sample Resident Testimonials */}
      <TestimonialsSection />

      {/* Section 9: Editorial FAQ */}
      <FaqSection />

      {/* Section 10: Final CTA & Seamless Footer */}
      <FinalCtaFooterSection />
    </div>
  );
}
