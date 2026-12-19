"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Building2 } from "lucide-react";
import { StayoraLogo } from "@/components/layout/StayoraLogo";
import { Button } from "@/components/ui/Button";
import { useStayora } from "@/hooks/useStayora";

gsap.registerPlugin(ScrollTrigger);

export function FinalCtaFooterSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { currentUser } = useStayora();

  const exploreHref =
    currentUser?.role === "customer" ? "/explore" : "/auth?role=customer";
  const providerHref =
    currentUser?.role === "provider" ? "/provider" : "/auth?role=provider";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".final-cta-item",
          { y: 24, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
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
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* Cinematic Final Image transitioning smoothly into Beige Footer (Screenshot 08) */}
      <div className="relative min-h-[460px] sm:min-h-[520px] flex items-center">
        <Image
          src="/images/residential-exterior.jpg"
          alt="Modern Navi Mumbai residential complex"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/68 via-espresso/52 to-beige" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-4 text-pure-white">
            <h2 className="final-cta-item font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-pure-white leading-[1.06] drop-shadow-[0_2px_18px_rgba(28,43,69,0.35)]">
              Your next stay awaits.
            </h2>
            <p className="final-cta-item text-sm sm:text-base text-ivory/95 leading-relaxed">
              Flats, PGs, and hostels across Navi Mumbai.
            </p>

            <div className="final-cta-item flex flex-wrap items-center gap-3 pt-2">
              <Link href={exploreHref}>
                <Button
                  size="lg"
                  variant="secondary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore Homes
                </Button>
              </Link>
              <Link href={providerHref}>
                <Button
                  size="lg"
                  variant="primary"
                  leftIcon={<Building2 className="h-4 w-4" />}
                >
                  List Your Property
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Beige Editorial Footer matching Screenshot 08 */}
      <footer className="relative bg-beige text-espresso pt-12 pb-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4 space-y-3">
              <StayoraLogo href="/" showTagline />
              <p className="text-xs text-espresso-muted leading-relaxed max-w-xs">
                PGs, flats, hostels, and co-living spaces across Panvel,
                Kamothe, Belapur, and Kharghar.
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-espresso">
                Explore
              </p>
              <ul className="space-y-2 text-espresso-muted">
                <li>
                  <a href="#featured-homes" className="hover:text-navy">
                    Featured Homes
                  </a>
                </li>
                <li>
                  <a href="#locations" className="hover:text-navy">
                    Navi Mumbai Nodes
                  </a>
                </li>
                <li>
                  <Link href="/role-selection" className="hover:text-navy">
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-espresso">
                About
              </p>
              <ul className="space-y-2 text-espresso-muted">
                <li>
                  <a href="#about-stayora" className="hover:text-navy">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-navy">
                    How It Works
                  </a>
                </li>
                <li>
                  <Link href="/auth?role=provider" className="hover:text-navy">
                    For Brokers &amp; Owners
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-espresso">
                Support
              </p>
              <ul className="space-y-2 text-espresso-muted">
                <li>support@stayora.in</li>
                <li>+91 22 4890 1200</li>
                <li>CBD Belapur, Navi Mumbai</li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-espresso">
                Legal
              </p>
              <ul className="space-y-2 text-espresso-muted">
                <li>Listing Transparency Policy</li>
                <li>Privacy &amp; Data Notice</li>
                <li>Terms of Prototype Use</li>
                <li>
                  <Link href="/admin-login" className="hover:text-navy">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-taupe/40 pt-6 text-xs text-espresso-muted">
            <p>© 2026 Stayora. Find Your Place. Feel at Home.</p>
            <p>Panvel • Kamothe • Belapur • Kharghar (Navi Mumbai)</p>
          </div>
        </div>
      </footer>
    </section>
  );
}
