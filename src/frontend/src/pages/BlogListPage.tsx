import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { BlogPost } from "../backend.d";
import { useGetBlogPosts } from "../hooks/useQueries";
import { ALL_CATEGORIES, categoryLabel } from "../utils/categoryUtils";
import { formatDate } from "../utils/categoryUtils";
import { SAMPLE_BLOG_POSTS } from "../utils/sampleData";

function useMetaTags() {
  useEffect(() => {
    document.title = "The Formula 📝 — Deal Theory Blog";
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
      "Curated drops, smart deals, no fluff. The Deal Theory blog covers budget fashion, gadgets, and accessories under ₹1000 in India.",
    );
    setMeta("og:title", "The Formula 📝 — Deal Theory Blog", true);
    setMeta("og:description", "Curated drops, smart deals, no fluff.", true);
    setMeta("og:type", "website", true);
  }, []);
}

function BlogCard({ post, index }: { post: BlogPost; index: number }) {
  return (
    <motion.div
      data-ocid={`blog.item.${index + 1}`}
      className="blog-card card-surface rounded-xl overflow-hidden flex flex-col"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.1 }}
    >
      {/* Image */}
      <div className="relative" style={{ aspectRatio: "16/9" }}>
        {post.featuredImageUrl ? (
          <img
            src={post.featuredImageUrl}
            alt={post.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-surface-raised flex items-center justify-center">
            <span className="text-4xl font-display font-black text-gold/20">
              {post.title.charAt(0)}
            </span>
          </div>
        )}
        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-gold text-black text-[10px] font-display font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
            {categoryLabel(post.category)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <p className="text-xs text-text-muted-dt/60 font-body">
          {formatDate(post.createdAt)}
        </p>
        <h3 className="font-display font-black text-base text-white leading-tight line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-text-muted-dt font-body line-clamp-2 leading-relaxed flex-1">
          {post.excerpt}
        </p>
        <Link
          to="/blog/$slug"
          params={{ slug: post.slug }}
          className="text-sm font-body font-semibold text-gold no-underline hover:underline inline-flex items-center gap-1 mt-auto"
        >
          Read More →
        </Link>
      </div>
    </motion.div>
  );
}

function BlogCardSkeleton() {
  return (
    <div className="card-surface rounded-xl overflow-hidden">
      <div className="skeleton-shimmer" style={{ aspectRatio: "16/9" }} />
      <div className="p-5 flex flex-col gap-3">
        <Skeleton className="h-3 w-20 bg-surface-raised" />
        <Skeleton className="h-5 w-full bg-surface-raised" />
        <Skeleton className="h-4 w-full bg-surface-raised" />
        <Skeleton className="h-4 w-2/3 bg-surface-raised" />
        <Skeleton className="h-4 w-20 bg-surface-raised mt-2" />
      </div>
    </div>
  );
}

export default function BlogListPage() {
  useMetaTags();

  const { data: backendPosts, isLoading } = useGetBlogPosts(true);
  const posts =
    backendPosts && backendPosts.length > 0 ? backendPosts : SAMPLE_BLOG_POSTS;

  const [activeCategory, setActiveCategory] = useState<string>("all");

  const BLOG_CATEGORIES = [
    { value: "all", label: "All" },
    { value: "fashion", label: "Fashion" },
    { value: "gadgets", label: "Gadgets" },
    { value: "trending", label: "Trending" },
    { value: "newDrops", label: "New Drops" },
  ];

  const filtered =
    activeCategory === "all"
      ? posts
      : posts.filter((p) => p.category === activeCategory);

  return (
    <div className="bg-base-black min-h-screen">
      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-4"
          >
            <h1 className="font-display font-black text-4xl md:text-6xl text-white">
              The Formula <span>📝</span>
            </h1>
            <p className="font-body text-text-muted-dt text-lg max-w-xl">
              Curated drops, smart deals, no fluff.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Filter tabs */}
          <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat.value}
                data-ocid="blog.filter.tab"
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

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {["a", "b", "c", "d", "e", "f"].map((k) => (
                <BlogCardSkeleton key={k} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              data-ocid="blog.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-text-muted-dt font-body text-lg">
                No posts yet in this category — check back soon! 🧪
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {filtered.map((post, idx) => (
                  <BlogCard key={post.id.toString()} post={post} index={idx} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>
    </div>
  );
}
