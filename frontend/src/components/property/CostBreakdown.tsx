import React from "react";
import { Card } from "@/components/ui/Card";
import type { Property } from "@/types";
import { formatInr } from "@/utils/format";

interface CostBreakdownProps {
  property: Property;
}

export function CostBreakdown({ property }: CostBreakdownProps) {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-bold text-espresso">
        Rent, Deposit & Monthly Charges
      </h2>

      <div className="divide-y divide-beige text-sm">
        <div className="flex items-center justify-between py-2.5">
          <span className="text-espresso-muted">Monthly Rent</span>
          <span className="font-bold text-espresso tabular-nums">
            {formatInr(property.monthlyRent)} / month
          </span>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <span className="text-espresso-muted">
            Refundable Security Deposit
          </span>
          <span className="font-bold text-navy tabular-nums">
            {formatInr(property.securityDeposit)}
          </span>
        </div>

        {property.additionalCharges.map((charge) => (
          <div
            key={charge.label}
            className="flex items-center justify-between py-2.5"
          >
            <span className="text-espresso-muted">
              {charge.label}{" "}
              <span className="text-xs text-terracotta">
                ({charge.frequency})
              </span>
            </span>
            <span className="font-semibold text-espresso tabular-nums">
              {charge.amountInr > 0
                ? formatInr(charge.amountInr)
                : charge.frequency === "As per meter"
                  ? "Actuals"
                  : "Included"}
            </span>
          </div>
        ))}

        <div className="flex items-center justify-between py-2.5">
          <span className="text-espresso-muted">Notice Period & Lock-in</span>
          <span className="font-semibold text-espresso tabular-nums">
            {property.noticePeriodDays} days notice • {property.lockInMonths}{" "}
            mo lock-in
          </span>
        </div>
      </div>
    </Card>
  );
}
