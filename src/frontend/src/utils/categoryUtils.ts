import { Category } from "../backend.d";

export function categoryLabel(cat: Category): string {
  switch (cat) {
    case Category.newDrops:
      return "New Drops";
    case Category.fashion:
      return "Fashion";
    case Category.gadgets:
      return "Gadgets";
    case Category.accessories:
      return "Accessories";
    case Category.trending:
      return "Trending";
    default:
      return String(cat);
  }
}

export const ALL_CATEGORIES = [
  { value: "all", label: "All" },
  { value: Category.fashion, label: "Fashion" },
  { value: Category.gadgets, label: "Gadgets" },
  { value: Category.accessories, label: "Accessories" },
  { value: Category.trending, label: "Trending" },
  { value: Category.newDrops, label: "New Drops" },
];

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000; // nanoseconds to ms
  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(ms));
}
