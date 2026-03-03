import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  ExternalLink,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Category, type Product } from "../backend.d";
import { useGetFeaturedProduct, useGetProducts } from "../hooks/useQueries";
import { ALL_CATEGORIES, categoryLabel } from "../utils/categoryUtils";
import { SAMPLE_PRODUCTS } from "../utils/sampleData";

// ── Meta Tags ────────────────────────────────────────────────────────────────
function useMetaTags() {
  useEffect(() => {
    document.title = "Deal Theory 🧪 — Everything Under ₹1000";
    const setMeta = (name: string, content: string, prop = false) => {
      const attr = prop ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "Deal Theory is the formula for cheap-but-fire finds. Curated Gen Z fashion, gadgets, and must-haves — all under ₹1000.",
    );
    setMeta("og:title", "Deal Theory 🧪 — Everything Under ₹1000", true);
    setMeta(
      "og:description",
      "Curated Gen Z essentials — fashion, gadgets, must-haves. All under ₹1000.",
      true,
    );
    setMeta("og:type", "website", true);
    setMeta("twitter:card", "summary_large_image");
    setMeta(
      "twitter:title",
      "Deal Theory — The Formula for Cheap-but-Fire Finds",
    );
    setMeta(
      "twitter:description",
      "Gen Z India's go-to for budget fashion, gadgets & accessories under ₹1000.",
    );
  }, []);
}

// ── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, index }: { product: Product; index: number }) {
  const ocid = `products.item.${index + 1}`;
  const btnOcid = `products.view_deal_button.${index + 1}`;

  return (
    <motion.div
      data-ocid={ocid}
      className="product-card card-surface rounded-xl overflow-hidden flex flex-col cursor-pointer"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.07 }}
    >
      {/* Image */}
      <div className="relative aspect-square bg-surface-raised overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <ShoppingBag className="w-10 h-10 text-gold/40" />
            <span className="text-xs text-text-muted-dt/60 font-body">
              {categoryLabel(product.category)}
            </span>
          </div>
        )}
        {product.isFeatured && (
          <div className="absolute top-2 right-2">
            <span className="bg-gold text-black text-[10px] font-display font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex flex-col gap-1 flex-1">
          <p className="text-[10px] font-body font-semibold uppercase tracking-widest text-gold/70">
            {categoryLabel(product.category)}
          </p>
          <h3 className="font-display font-bold text-sm text-white leading-tight line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs text-text-muted-dt font-body truncate">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-display font-black text-lg text-gold">
            ₹{product.price.toString()}
          </span>
        </div>

        <a
          data-ocid={btnOcid}
          href={product.affiliateLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold w-full text-center py-2.5 rounded-lg text-sm font-display font-bold flex items-center justify-center gap-1.5"
        >
          View Deal <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </motion.div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="card-surface rounded-xl overflow-hidden">
      <div className="aspect-square skeleton-shimmer" />
      <div className="p-4 flex flex-col gap-3">
        <Skeleton className="h-3 w-16 bg-surface-raised" />
        <Skeleton className="h-4 w-3/4 bg-surface-raised" />
        <Skeleton className="h-3 w-full bg-surface-raised" />
        <Skeleton className="h-5 w-20 bg-surface-raised mt-1" />
        <Skeleton className="h-10 w-full bg-surface-raised" />
      </div>
    </div>
  );
}

// ── Featured Drop ─────────────────────────────────────────────────────────────
function FeaturedDropSection({
  product,
  isLoading,
}: {
  product: Product | null | undefined;
  isLoading: boolean;
}) {
  const p = product ?? SAMPLE_PRODUCTS[0];

  if (isLoading) {
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex gap-4 flex-col md:flex-row">
          <Skeleton className="aspect-square flex-1 rounded-xl bg-surface" />
          <div className="flex-1 flex flex-col gap-4 py-8">
            <Skeleton className="h-6 w-24 bg-surface" />
            <Skeleton className="h-10 w-3/4 bg-surface" />
            <Skeleton className="h-4 w-full bg-surface" />
            <Skeleton className="h-4 w-2/3 bg-surface" />
            <Skeleton className="h-8 w-32 bg-surface" />
            <Skeleton className="h-14 w-48 bg-surface" />
          </div>
        </div>
      </section>
    );
  }

  const features = p.description
    .split(/[.,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4)
    .slice(0, 3);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-surface/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display font-black text-3xl md:text-4xl text-white gold-underline mb-12">
            Featured Drop 🔥
          </h2>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-10 items-center">
          {/* Image */}
          <motion.div
            className="w-full md:w-[55%] aspect-square rounded-xl overflow-hidden bg-surface-raised flex-shrink-0"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {p.imageUrl ? (
              <img
                src={p.imageUrl}
                alt={p.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="w-24 h-24 text-gold/30" />
              </div>
            )}
          </motion.div>

          {/* Details */}
          <motion.div
            className="flex flex-col gap-6 w-full md:w-[45%]"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <p className="text-xs font-body font-semibold uppercase tracking-widest text-gold/70">
              {categoryLabel(p.category)} · Featured
            </p>
            <h3 className="font-display font-black text-3xl md:text-4xl text-white leading-tight">
              {p.name}
            </h3>

            {features.length > 0 && (
              <ul className="flex flex-col gap-3">
                {features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-3 text-sm text-text-muted-dt font-body"
                  >
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            )}

            <div>
              <span className="font-display font-black text-4xl text-gold">
                ₹{p.price.toString()}
              </span>
              <span className="text-sm text-text-muted-dt/60 ml-2 font-body">
                under ₹1000
              </span>
            </div>

            <a
              data-ocid="featured.grab_deal_button"
              href={p.affiliateLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-display font-black w-fit"
            >
              Grab Deal Now <ExternalLink className="w-4 h-4" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  useMetaTags();

  const { data: backendProducts, isLoading: productsLoading } =
    useGetProducts();
  const { data: featuredProduct, isLoading: featuredLoading } =
    useGetFeaturedProduct();

  const products =
    backendProducts && backendProducts.length > 0
      ? backendProducts
      : SAMPLE_PRODUCTS;

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<string>("newest");
  const productsRef = useRef<HTMLElement>(null);

  const filteredProducts = (() => {
    let list = [...products];
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    switch (sortOrder) {
      case "price-asc":
        list.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "trending":
        list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
      default:
        list.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    }
    return list;
  })();

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-base-black">
      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
        {/* Radial glow */}
        <div className="absolute inset-0 hero-glow pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 40%, rgba(245,182,66,0.12) 0%, transparent 60%)",
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-4 sm:px-6 max-w-4xl mx-auto gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex items-center gap-3"
          >
            <span className="font-display font-black text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tighter">
              DEAL THEORY
            </span>
            <span className="text-4xl sm:text-5xl md:text-6xl">🧪</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="font-body italic text-gold text-lg sm:text-xl font-medium"
          >
            "The formula for cheap-but-fire finds"
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-white leading-none tracking-tight"
          >
            Everything Under <span className="text-gold">₹1000</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="font-body text-text-muted-dt text-sm sm:text-base max-w-lg"
          >
            Gen Z Essentials • Fashion • Gadgets • Must-haves • Limited Deals
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-3 mt-2"
          >
            <button
              type="button"
              data-ocid="hero.shop_now_button"
              onClick={scrollToProducts}
              className="btn-gold px-8 py-3.5 rounded-xl text-base font-display font-black"
            >
              Shop Now
            </button>
            <a
              data-ocid="hero.dm_link_button"
              href="https://instagram.com/dealtheory"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-outline px-8 py-3.5 rounded-xl text-base font-display font-bold"
            >
              DM for Link
            </a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.button
          type="button"
          onClick={scrollToProducts}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-text-muted-dt/40 hover:text-text-muted-dt/60 transition-colors"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </motion.button>
      </section>

      {/* ── FEATURE HIGHLIGHTS ───────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-y border-border-subtle">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              {
                icon: Tag,
                title: "Everything under ₹1000",
                desc: "No overpriced stuff, ever.",
              },
              {
                icon: Sparkles,
                title: "Curated Gen Z Essentials",
                desc: "Only the fire ones make the cut.",
              },
              {
                icon: LayoutGrid,
                title: "Fashion · Gadgets · Must-haves",
                desc: "All categories, one formula.",
              },
              {
                icon: Zap,
                title: "Limited-Time Drops",
                desc: "First come, first copped.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="flex flex-col gap-3 p-5 card-surface rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-gold" strokeWidth={1.5} />
                </div>
                <h3 className="font-display font-bold text-sm text-white leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-text-muted-dt font-body leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT GRID ─────────────────────────────────────────────────── */}
      <section
        ref={productsRef}
        id="products"
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10"
          >
            <h2 className="font-display font-black text-3xl md:text-4xl text-white gold-underline">
              The Drops
            </h2>

            {/* Sort */}
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger
                data-ocid="products.sort.select"
                className="w-44 bg-surface border-border-subtle text-text-muted-dt font-body text-sm h-9"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface border-border-subtle">
                <SelectItem
                  value="newest"
                  className="text-foreground font-body text-sm"
                >
                  Newest
                </SelectItem>
                <SelectItem
                  value="price-asc"
                  className="text-foreground font-body text-sm"
                >
                  Price: Low to High
                </SelectItem>
                <SelectItem
                  value="trending"
                  className="text-foreground font-body text-sm"
                >
                  Trending
                </SelectItem>
              </SelectContent>
            </Select>
          </motion.div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none">
            {ALL_CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat.value}
                data-ocid="products.filter.tab"
                onClick={() => setActiveCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-body font-semibold whitespace-nowrap flex-shrink-0 transition-all ${
                  activeCategory === cat.value
                    ? "bg-gold text-black shadow-gold-sm"
                    : "bg-surface border border-border-subtle text-text-muted-dt hover:text-white hover:border-gold/40"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          {productsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
                <ProductCardSkeleton key={k} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <motion.div
              data-ocid="products.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-text-muted-dt font-body text-lg">
                No drops in this category yet — check back soon! 🧪
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory + sortOrder}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id.toString()}
                    product={product}
                    index={idx}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* ── FEATURED DROP ─────────────────────────────────────────────────── */}
      <FeaturedDropSection
        product={featuredProduct ?? SAMPLE_PRODUCTS[0]}
        isLoading={featuredLoading}
      />

      {/* ── ABOUT ─────────────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-0.5 bg-gold rounded-full" />
              <p className="text-xs font-body font-semibold uppercase tracking-widest text-gold/70">
                About
              </p>
            </div>

            <h2 className="font-display font-black text-3xl md:text-4xl text-white leading-tight">
              The Formula
            </h2>

            <div className="pl-4 border-l-2 border-gold/40">
              <p className="font-body text-base sm:text-lg text-text-muted-dt leading-relaxed">
                Deal Theory is your go-to formula for finding cheap-but-fire
                products without overpaying. We curate the best fashion,
                gadgets, and everyday must-haves —{" "}
                <span className="text-white font-medium">all under ₹1000.</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/blog"
                className="btn-gold-outline px-6 py-2.5 rounded-xl text-sm font-display font-bold inline-flex items-center gap-2"
              >
                Read the Blog
              </Link>
              <a
                href="https://instagram.com/dealtheory"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-text-muted-dt hover:text-gold font-body transition-colors"
              >
                <Star className="w-4 h-4 text-gold" />
                Follow on Instagram
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
