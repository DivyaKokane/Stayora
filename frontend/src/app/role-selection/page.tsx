"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, Lock, MapPin, User } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import type { PublicUserRole } from "@/types";
import { cn } from "@/utils/format";

export default function RoleSelectionPage() {
  const router = useRouter();
  const { selectedAuthRole, setSelectedAuthRole } = useStayora();

  const handleSelect = (role: PublicUserRole) => {
    setSelectedAuthRole(role);
    router.push(`/auth?role=${role}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Welcome
        </Link>
        <Badge variant="beige">
          <MapPin className="h-3 w-3 text-terracotta" />
          Navi Mumbai: Panvel • Kamothe • Belapur • Kharghar
        </Badge>
      </div>

      <div className="text-center space-y-2.5 max-w-2xl mx-auto">
        <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
          Step 1 • Role Selection
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-espresso">
          How would you like to use Stayora?
        </h1>
        <p className="text-sm sm:text-base text-espresso-muted">
          Choose your role to enter a tailored registration, profile setup, and
          accommodation experience.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Option 1: Customer */}
        <Card
          elevated
          className={cn(
            "flex flex-col justify-between gap-6 p-7 sm:p-8 transition-all hover:-translate-y-0.5 hover:shadow-floating",
            selectedAuthRole === "customer"
              ? "border-navy ring-2 ring-navy/20"
              : "border-beige"
          )}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-beige text-navy">
                <User className="h-7 w-7" />
              </span>
              <Badge variant="beige">Customer</Badge>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-espresso">
                Find Accommodation
              </h2>
              <p className="text-sm text-espresso-muted leading-relaxed">
                Discover PGs, flats, hostels and shared accommodation in Navi
                Mumbai.
              </p>
            </div>
            <ul className="space-y-1.5 text-xs text-espresso-muted pt-1">
              <li>• Filter by Panvel, Kamothe, Belapur &amp; Kharghar</li>
              <li>• Inspect INR rent, deposit &amp; live-captured photo tags</li>
              <li>• Save favourites, express interest &amp; request visits</li>
            </ul>
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={() => handleSelect("customer")}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue as Customer
          </Button>
        </Card>

        {/* Option 2: Provider */}
        <Card
          elevated
          className={cn(
            "flex flex-col justify-between gap-6 p-7 sm:p-8 transition-all hover:-translate-y-0.5 hover:shadow-floating",
            selectedAuthRole === "provider"
              ? "border-navy ring-2 ring-navy/20"
              : "border-beige"
          )}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-pure-white">
                <Building2 className="h-7 w-7" />
              </span>
              <Badge variant="terracotta">Provider</Badge>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-espresso">
                List Your Property
              </h2>
              <p className="text-sm text-espresso-muted leading-relaxed">
                List your flats and PGs and connect with students and working
                professionals.
              </p>
            </div>
            <ul className="space-y-1.5 text-xs text-espresso-muted pt-1">
              <li>• For Brokers &amp; PG Owners in Navi Mumbai</li>
              <li>• Guided in-app camera capture with GPS &amp; timestamp</li>
              <li>• Manage listings, customer enquiries &amp; visit requests</li>
            </ul>
          </div>

          <Button
            size="lg"
            variant="terracotta"
            className="w-full"
            onClick={() => handleSelect("provider")}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue as Provider
          </Button>
        </Card>
      </div>

      {/* Discreet Restricted Single-Admin Secret Key Entry */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-beige bg-pure-white/85 px-5 py-3.5 text-xs shadow-soft">
        <div className="flex items-center gap-2.5 text-espresso-muted">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ivory border border-beige text-navy">
            <Lock className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="text-espresso">Authorized Single Admin?</strong>{" "}
            Enter Stayora&apos;s moderation desk using the admin secret key.
          </span>
        </div>
        <Link
          href="/admin-login"
          className="inline-flex items-center gap-1.5 rounded-full border border-navy/25 bg-ivory px-3.5 py-1.5 font-bold text-navy hover:bg-navy hover:text-pure-white transition-colors"
        >
          <span>Admin Secret Key Login</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
