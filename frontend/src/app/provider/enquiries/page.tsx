"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import type { Enquiry } from "@/types";
import { formatCaptureTimestamp } from "@/utils/format";

function ProviderEnquiriesContent() {
  const { providerEnquiries, replyToEnquiry, pushToast } = useStayora();
  const [replyTarget, setReplyTarget] = useState<Enquiry | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setSending(true);
    try {
      await stayoraApi.enquiries.reply(replyTarget.id, replyText.trim());
      replyToEnquiry(replyTarget.id, replyText.trim());
      pushToast(`Reply sent to ${replyTarget.customerName}`, "success");
      setReplyTarget(null);
      setReplyText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Customer Leads
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Property Enquiries ({providerEnquiries.length})
          </h1>
          <p className="text-sm text-espresso-muted">
            Respond directly to students and working professionals interested in
            your Navi Mumbai listings.
          </p>
        </div>
        <Link href="/provider">
          <Button variant="outline" size="sm">
            Provider Home
          </Button>
        </Link>
      </div>

      {providerEnquiries.length === 0 ? (
        <Card className="py-12 text-center space-y-2">
          <MessageSquare className="mx-auto h-8 w-8 text-terracotta" />
          <p className="text-base font-bold text-espresso">No enquiries yet</p>
          <p className="text-xs text-espresso-muted">
            Enquiries from customers on your listings will appear here.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {providerEnquiries.map((enq) => (
            <Card key={enq.id} elevated className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-espresso">
                      {enq.customerName}
                    </h2>
                    <Badge variant="beige">
                      {enq.type === "express_interest"
                        ? "Expressed Interest"
                        : "Contact Request"}
                    </Badge>
                    <Badge
                      variant={
                        enq.status === "provider_replied"
                          ? "success"
                          : "warning"
                      }
                    >
                      {enq.status === "provider_replied" ? "Replied" : "Pending Reply"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-terracotta">
                    {enq.propertyTitle} ({enq.propertyLocality})
                  </p>
                </div>

                <div className="text-right text-xs text-espresso-muted">
                  <p className="inline-flex items-center gap-1 font-semibold text-navy">
                    <Phone className="h-3.5 w-3.5" />
                    {enq.customerPhone}
                  </p>
                  <p className="mt-0.5">
                    {formatCaptureTimestamp(enq.createdAt)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-beige bg-ivory p-3.5 text-sm text-espresso">
                <p className="text-xs font-semibold text-espresso-muted mb-1">
                  Move-in Timeline: {enq.moveInMonth}
                </p>
                <p>{enq.message}</p>
              </div>

              {enq.providerReply ? (
                <div className="rounded-2xl border border-success/30 bg-[#ebf5ef] p-3.5 text-xs text-espresso space-y-1">
                  <p className="inline-flex items-center gap-1 font-bold text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Your Reply
                  </p>
                  <p>{enq.providerReply}</p>
                </div>
              ) : (
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => {
                      setReplyTarget(enq);
                      setReplyText(
                        `Hi ${enq.customerName.split(" ")[0]}, yes rooms are available at ${enq.propertyTitle}. Feel free to request a visit slot!`
                      );
                    }}
                    leftIcon={<Send className="h-3.5 w-3.5" />}
                  >
                    Reply to Customer
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title={`Reply to ${replyTarget?.customerName ?? "Customer"}`}
        subtitle={replyTarget?.propertyTitle}
      >
        <form onSubmit={handleReplySubmit} className="space-y-4">
          <Textarea
            id="prov-reply-text"
            label="Your Response"
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReplyTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={sending}>
              Send Reply
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ProviderEnquiriesPage() {
  return (
    <AuthGuard allowedRoles={["provider"]}>
      <ProviderEnquiriesContent />
    </AuthGuard>
  );
}
