import { type BlogPost, Category, type Product } from "../backend.d";

// Sample products for initial display before backend loads
export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: BigInt(1),
    name: "Oversized Acid Wash Tee",
    description: "Drop-shoulder cotton tee with vintage acid wash finish",
    price: BigInt(599),
    category: Category.fashion,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-fashion-tee.dim_600x600.jpg",
    isFeatured: true,
    sortOrder: BigInt(1),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: BigInt(2),
    name: "Cargo Jogger Pants",
    description: "6-pocket cargo joggers in jet black — streetwear essential",
    price: BigInt(899),
    category: Category.fashion,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-fashion-cargo.dim_600x600.jpg",
    isFeatured: false,
    sortOrder: BigInt(2),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: BigInt(3),
    name: "Wireless TWS Earbuds",
    description: "13mm drivers, 20hr battery, noise isolation under ₹999",
    price: BigInt(799),
    category: Category.gadgets,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-gadget-earbuds.dim_600x600.jpg",
    isFeatured: false,
    sortOrder: BigInt(3),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: BigInt(4),
    name: "Mini LED Ring Light",
    description: "Clip-on ring light for Reels & content creation",
    price: BigInt(449),
    category: Category.gadgets,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-gadget-ringlight.dim_600x600.jpg",
    isFeatured: false,
    sortOrder: BigInt(4),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: BigInt(5),
    name: "Retro Analog Watch",
    description: "Slim leather strap watch, aged gold dial, minimalist face",
    price: BigInt(699),
    category: Category.accessories,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-accessories-watch.dim_600x600.jpg",
    isFeatured: false,
    sortOrder: BigInt(5),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
  {
    id: BigInt(6),
    name: "Matte Black Tumbler",
    description: "700ml insulated steel bottle, leak-proof, 12hr cold/hot",
    price: BigInt(549),
    category: Category.accessories,
    affiliateLink: "https://www.amazon.in",
    imageUrl: "/assets/generated/product-accessories-bottle.dim_600x600.jpg",
    isFeatured: false,
    sortOrder: BigInt(6),
    createdAt: BigInt(Date.now() * 1_000_000),
  },
];

export const SAMPLE_BLOG_POSTS: BlogPost[] = [
  {
    id: BigInt(1),
    title: "5 Fashion Hits Under ₹1000 That Hit Different",
    slug: "fashion-hits-under-1000",
    excerpt:
      "We went deep on Amazon and Meesho so you don't have to. Here's the formula.",
    introText:
      "Budget fashion in India has leveled up. These aren't your average mall copies — these are actual fire pieces that'll have people asking where you copped.",
    bodyContent:
      "<h2>The Picks</h2><p>From oversized tees to cargo pants, Gen Z fashion is about attitude — not price tags. We curated these five pieces specifically for that streetwear vibe without burning a hole in your pocket.</p><p>Each item was tested by our team and verified for quality and delivery reliability.</p>",
    featuredImageUrl: "/assets/generated/blog-fashion-picks.dim_800x450.jpg",
    category: Category.fashion,
    metaTitle: "5 Fashion Hits Under ₹1000 | Deal Theory",
    metaDescription:
      "Top Gen Z fashion picks under ₹1000 in India. Curated streetwear drops from Deal Theory.",
    isPublished: true,
    createdAt: BigInt((Date.now() - 2 * 24 * 60 * 60 * 1000) * 1_000_000),
    updatedAt: BigInt((Date.now() - 2 * 24 * 60 * 60 * 1000) * 1_000_000),
  },
  {
    id: BigInt(2),
    title: "Budget Gadgets That Go Hard: Our ₹500-₹1000 Tech Picks",
    slug: "budget-gadgets-under-1000",
    excerpt:
      "From earbuds to ring lights — these gadgets punch way above their price.",
    introText:
      "Content creators, students, and everyday phone users — these budget picks will seriously upgrade your setup without draining your wallet.",
    bodyContent:
      "<h2>Why Cheap Doesn't Mean Bad</h2><p>The Indian budget tech space has exploded. Brands like Boult, Noise, and several Amazon sellers are producing gadgets that genuinely compete with premium options at 1/5th the price.</p><p>We put together this guide specifically for the Gen Z audience who wants to look and sound good online without paying flagship prices.</p>",
    featuredImageUrl: "/assets/generated/blog-gadget-picks.dim_800x450.jpg",
    category: Category.gadgets,
    metaTitle: "Budget Tech Gadgets Under ₹1000 India | Deal Theory",
    metaDescription:
      "Best budget gadgets for Gen Z India under ₹1000. Earbuds, ring lights, and more.",
    isPublished: true,
    createdAt: BigInt((Date.now() - 5 * 24 * 60 * 60 * 1000) * 1_000_000),
    updatedAt: BigInt((Date.now() - 5 * 24 * 60 * 60 * 1000) * 1_000_000),
  },
  {
    id: BigInt(3),
    title: "Accessory Game: The Formula for Looking Expensive on a Budget",
    slug: "accessory-game-budget-formula",
    excerpt:
      "Watches, bottles, and bags that make any fit look 10x more expensive.",
    introText:
      "Accessories are the cheat code. A ₹699 watch can make a ₹300 outfit look premium. Here's what we've found that actually works.",
    bodyContent:
      "<h2>The Accessory Formula</h2><p>The secret to looking expensive on a budget is all about accessories. When you pair budget fashion with the right watch, bottle, or bag — nobody can tell the difference.</p><p>We've tested these accessories ourselves and they all cleared the vibe check.</p>",
    featuredImageUrl: "",
    category: Category.accessories,
    metaTitle: "Best Budget Accessories Under ₹1000 India | Deal Theory",
    metaDescription:
      "How to look expensive on a budget with accessories under ₹1000 in India.",
    isPublished: true,
    createdAt: BigInt((Date.now() - 7 * 24 * 60 * 60 * 1000) * 1_000_000),
    updatedAt: BigInt((Date.now() - 7 * 24 * 60 * 60 * 1000) * 1_000_000),
  },
];
