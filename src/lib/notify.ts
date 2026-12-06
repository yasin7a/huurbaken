import "server-only";
import type { Lead } from "./lead-schema";

// only runs when RESEND_API_KEY and LEAD_NOTIFY_TO are set
export async function notifyNewLead(lead: Lead, reference: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_TO;
  if (!apiKey || !to) return;

  const price = lead.askingPrice ? `€ ${lead.askingPrice.toLocaleString("de-DE")}` : "—";
  const text = [
    `New inquiry ${reference}`,
    "",
    `Property:   ${lead.propertyType}, ${lead.units} unit(s), ${lead.occupancy}`,
    `Location:   ${lead.postalCode} ${lead.city}`,
    `Ownership:  ${lead.ownership}`,
    `Timeline:   ${lead.timeline}`,
    `Price idea: ${price}`,
    "",
    `Name:       ${lead.name}`,
    `Phone:      ${lead.phone}`,
    `E-mail:     ${lead.email}`,
    `Prefers:    ${lead.contactPreference}`,
    `Language:   ${lead.locale}`,
    "",
    lead.message ? `Message:\n${lead.message}` : "",
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_NOTIFY_FROM ?? "Huurbaken <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      reply_to: lead.email,
      subject: `New inquiry ${reference}: ${lead.units}× ${lead.propertyType} in ${lead.city}`,
      text,
    }),
  });

  if (!res.ok) console.error("Lead notification failed", res.status, await res.text());
}
