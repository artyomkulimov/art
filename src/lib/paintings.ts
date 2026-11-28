import { getCollection } from "astro:content";
import yaml from "@/data/paintings.yaml?raw";

// Keep paintings in the order they are written in paintings.yaml.
const order = [...yaml.matchAll(/^- id: (.+)$/gm)].map((m) => m[1].trim());

/** All paintings, in the order they appear in src/data/paintings.yaml. */
export const getPaintings = async () => {
  const entries = await getCollection("paintings");
  return entries
    .map((e) => ({ id: e.id, ...e.data }))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
};

export type Painting = Awaited<ReturnType<typeof getPaintings>>[number];

const SIZE_IN_MEDIUM = /,?\s*(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*cm/;

/** The medium without the size, which gets its own line. */
export const mediumOf = (p: Painting) =>
  p.medium.replace(SIZE_IN_MEDIUM, "").trim();

/** Real size in cm, from `size` or from "… 123 × 185 cm" in `medium`. */
export const sizeOf = (p: Painting) => {
  if (p.size) {
    return `${p.size.approx ? "≈ " : ""}${p.size.h} × ${p.size.w} cm`;
  }
  const m = p.medium.match(SIZE_IN_MEDIUM);
  return m ? `${m[1]} × ${m[2]} cm` : undefined;
};
