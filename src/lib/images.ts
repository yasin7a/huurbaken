import type { PropertyType } from "./lead-schema";

type Img = { src: string; alt: { nl: string; en: string } };

export const IMAGES = {
  house: {
    src: "/images/house-soft-light.jpg",
    alt: { nl: "Modern wit huis in zacht avondlicht", en: "Modern white house in soft evening light" },
  },
  emptyRoom: {
    src: "/images/empty-room-sunlight.jpg",
    alt: { nl: "Lege kamer met zonlicht op de houten vloer", en: "Empty room with sunlight on the wooden floor" },
  },
  shutter: {
    src: "/images/shutter-shadows.jpg",
    alt: { nl: "Houten luiken in een zonnige gevel met palmschaduwen", en: "Wooden shutters on a sunlit wall with palm shadows" },
  },
  garden: {
    src: "/images/garden-window.jpg",
    alt: { nl: "Groot raam dat uitkijkt op een kleine binnentuin", en: "Large window looking out onto a small courtyard garden" },
  },
  riverRow: {
    src: "/images/altbau-river-row.jpg",
    alt: { nl: "Rij Altbau-panden aan de rivier in avondlicht", en: "Row of Altbau buildings along the river in evening light" },
  },
  stripes: {
    src: "/images/shadow-stripes.jpg",
    alt: { nl: "Strepen van zonlicht en schaduw op een gestucte muur", en: "Stripes of sunlight and shadow on a plastered wall" },
  },
} satisfies Record<string, Img>;

export const TYPE_IMAGES: Record<PropertyType, Img> = {
  "apartment-building": {
    src: "/images/altbau-corner-warm.jpg",
    alt: { nl: "Bakstenen Altbau-hoekpand in warm avondlicht", en: "Brick Altbau corner building in warm evening light" },
  },
  apartment: {
    src: "/images/brick-apartments-golden.jpg",
    alt: { nl: "Appartementengebouw in het laatste zonlicht", en: "Apartment building in the last of the sun" },
  },
  house: {
    src: "/images/townhouses.jpg",
    alt: { nl: "Rij moderne eengezinswoningen", en: "Row of modern family houses" },
  },
  "mixed-use": {
    src: "/images/altbau-ground-floor.jpg",
    alt: { nl: "Altbau met een verlichte winkel op de begane grond", en: "Altbau with a lit shop on the ground floor" },
  },
  portfolio: {
    src: "/images/altbau-river-row.jpg",
    alt: { nl: "Meerdere Altbau-panden naast elkaar aan het water", en: "Several Altbau buildings side by side on the water" },
  },
};
