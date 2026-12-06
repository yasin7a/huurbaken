import { z } from "zod";

// used by the form and by /api/leads. error messages are keys in form.errors

export const PROPERTY_TYPES = ["apartment-building", "apartment", "house", "mixed-use", "portfolio"] as const;
export const OCCUPANCY = ["fully-rented", "partly-rented", "vacant"] as const;
export const OWNERSHIP = ["sole", "co-owners", "heirs", "company"] as const;
export const TIMELINE = ["asap", "3-months", "12-months", "exploring"] as const;
export const CONTACT_PREFERENCE = ["phone", "email"] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

const optionalNumber = (max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(String(v).replace(/[.\s€]/g, ""))),
    z.number("number").int("number").min(0, "number").max(max, "number").optional(),
  );

export const propertyStep = z.object({
  propertyType: z.enum(PROPERTY_TYPES, "choose"),
  postalCode: z
    .string("postalCode")
    .trim()
    .regex(/^\d{5}$/, "postalCode"),
  city: z.string("required").trim().min(2, "required").max(80, "tooLong"),
  units: z.coerce.number("number").int("number").min(1, "units").max(500, "units"),
  occupancy: z.enum(OCCUPANCY, "choose"),
});

export const situationStep = z.object({
  ownership: z.enum(OWNERSHIP, "choose"),
  timeline: z.enum(TIMELINE, "choose"),
  askingPrice: optionalNumber(1_000_000_000),
  message: z.string().trim().max(2000, "tooLong").optional().default(""),
});

export const contactStep = z.object({
  name: z.string("required").trim().min(2, "required").max(120, "tooLong"),
  email: z.email("email").trim().max(200, "tooLong"),
  phone: z
    .string("phone")
    .trim()
    .regex(/^\+?[\d\s()/-]{6,25}$/, "phone"),
  contactPreference: z.enum(CONTACT_PREFERENCE, "choose"),
  consent: z.literal(true, "consent"),
});

export const leadSchema = propertyStep
  .extend(situationStep.shape)
  .extend(contactStep.shape)
  .extend({
    locale: z.enum(["nl", "en"]),
  });

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

export const STEPS = [propertyStep, situationStep, contactStep] as const;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
