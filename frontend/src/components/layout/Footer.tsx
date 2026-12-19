"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { StayoraLogo } from "@/components/layout/StayoraLogo";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <footer className="mt-16 border-t border-beige bg-pure-white pb-24 md:pb-10">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <StayoraLogo href="/" showTagline />
            <p className="max-w-md text-sm leading-relaxed text-espresso-muted">
              A transparent residential discovery platform built for students and
              working professionals in Navi Mumbai—connecting seekers with PG
              owners and rental brokers.
            </p>
            <div className="inline-flex items-start gap-2 rounded-2xl bg-ivory px-3.5 py-2.5 text-xs text-espresso-muted border border-beige max-w-md">
              <ShieldCheck className="h-4 w-4 text-success shrink-0 mt-0.5" />
              <span>
                In-app captured photos carry timestamp and optional GPS metadata
                as verification evidence, not absolute proof. Inspect properties
                before paying deposits.
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-espresso">
              Navi Mumbai Nodes
            </p>
            <ul className="mt-3 space-y-2 text-sm text-espresso-muted">
              <li>Panvel</li>
              <li>Kamothe</li>
              <li>Belapur</li>
              <li>Kharghar</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-espresso">
              Quick Access
            </p>
            <ul className="mt-3 space-y-2 text-sm text-espresso-muted">
              <li>
                <Link href="/" className="hover:text-navy">
                  Welcome Page
                </Link>
              </li>
              <li>
                <Link href="/role-selection" className="hover:text-navy">
                  Customer / Provider Role
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-navy">
                  Mobile OTP Sign In
                </Link>
              </li>
              <li>
                <Link href="/admin-login" className="hover:text-navy">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-beige pt-6 text-xs text-espresso-muted">
          <p>© 2026 Stayora. Frontend Prototype (INR Residential Rentals).</p>
          <p>Navi Mumbai • Panvel • Kamothe • Belapur • Kharghar</p>
        </div>
      </div>
    </footer>
  );
}
