export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const CONTACT = {
  email: "hallo@huurbaken.de",
  phone: "+49 30 1234 5670",
  phoneHref: "tel:+493012345670",
} as const;
