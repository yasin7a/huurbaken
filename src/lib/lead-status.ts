export const STATUSES = ["new", "contacted", "offer_sent", "closed", "rejected"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  offer_sent: "Offer sent",
  closed: "Closed",
  rejected: "Rejected",
};
