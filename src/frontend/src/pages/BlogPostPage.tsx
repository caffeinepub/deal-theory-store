import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Calendar, ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useGetBlogPostBySlug } from "../hooks/useQueries";
import { categoryLabel, formatDate } from "../utils/categoryUtils";

// Blog body renderer — uses innerHTML which is safe here (admin-only content)
function BlogBodyContent({ html }: { html: string }) {
  const ref = (el: HTMLDivElement | null) => {
    if (el) el.innerHTML = html;
  };
  return (
    <div
      ref={ref}
      className="blog-content font-body text-base leading-relaxed"
    />
  );
}

// Parse [VIEW_DEAL:url:price:name] blocks in body content
function parseBodyContent(body: string): string {
  return body.replace(
    /\[VIEW_DEAL:([^:]+):([^:]+):([^\]]+)\]/g,
    (_match, url, price, name) =>
      `<div class="view-deal-block" style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;padding:20px;margin:24px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div>
          <p style="font-family:'Cabinet Grotesk',sans-serif;font-weight:800;font-size:1rem;color:#fff;margin:0 0 4px;">${name}</p>
          <p style="font-family:Satoshi,sans-serif;font-size:1.25rem;font-weight:900;color:#f5b642;margin:0;">₹${price}</p>
        </div>
        <a href="${url}" target="_blank" rel="noopener noreferrer" style="background:#f5b642;color:#0f0f0f;font-family:'Cabinet Grotesk',sans-serif;font-weight:700;font-size:0.875rem;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">
          View Deal ↗
        </a>
      </div>`,
  );
}

export default function BlogPostPage() {
  const params = useParams({ from: "/blog/$slug" });
  const slug = params.slug;

  const { data: post, isLoading, isError } = useGetBlogPostBySlug(slug);

  // Meta tags
  useEffect(() => {
    if (post) {
      document.title = post.metaTitle || `${post.title} — Deal Theory`;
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
      if (post.metaDescription) setMeta("description", post.metaDescription);
      setMeta("og:title", post.metaTitle || post.title, true);
      if (post.metaDescription)
        setMeta("og:description", post.metaDescription, true);
      if (post.featuredImageUrl)
        setMeta("og:image", post.featuredImageUrl, true);
      setMeta("og:type", "article", true);
      setMeta(
        "twitter:card",
        post.featuredImageUrl ? "summary_large_image" : "summary",
      );
      setMeta("twitter:title", post.metaTitle || post.title);
    } else {
      document.title = "Deal Theory Blog";
    }
  }, [post]);

  if (isLoading) {
    return (
      <div className="bg-base-black min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <Skeleton className="h-5 w-28 mb-10 bg-surface" />
          <Skeleton
            className="w-full rounded-xl mb-8 bg-surface"
            style={{ aspectRatio: "16/9" }}
          />
          <Skeleton className="h-4 w-24 mb-4 bg-surface" />
          <Skeleton className="h-10 w-3/4 mb-6 bg-surface" />
          <Skeleton className="h-5 w-full mb-3 bg-surface" />
          <Skeleton className="h-5 w-full mb-3 bg-surface" />
          <Skeleton className="h-5 w-2/3 bg-surface" />
        </div>
      </div>
    );
  }

  if (isError || post === null || post === undefined) {
    return (
      <div className="bg-base-black min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center flex flex-col gap-6 max-w-sm"
        >
          <span className="text-6xl">🧪</span>
          <h1 className="font-display font-black text-3xl text-white">
            Post Not Found
          </h1>
          <p className="text-text-muted-dt font-body">
            This formula doesn't exist yet — or was removed.
          </p>
          <Link
            to="/blog"
            className="btn-gold inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-display font-bold w-fit mx-auto"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </motion.div>
      </div>
    );
  }

  const parsedBody = parseBodyContent(post.bodyContent);

  return (
    <div className="bg-base-black min-h-screen">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-16">
        {/* Back */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-text-muted-dt hover:text-gold transition-colors font-body mb-10"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </motion.div>

        {/* Featured Image */}
        {post.featuredImageUrl && (
          <motion.div
            className="rounded-xl overflow-hidden mb-8 w-full"
            style={{ aspectRatio: "16/9" }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img
              src={post.featuredImageUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* Meta line */}
          <div className="flex items-center gap-4 mb-5 flex-wrap">
            <span className="bg-gold text-black text-[10px] font-display font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
              {categoryLabel(post.category)}
            </span>
            <span className="text-xs text-text-muted-dt font-body flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(post.createdAt)}
            </span>
          </div>

          {/* Title */}
          <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-gold leading-tight mb-6">
            {post.title}
          </h1>

          {/* Intro text */}
          {post.introText && (
            <p className="font-body text-base sm:text-lg text-white/80 leading-relaxed mb-8 border-l-2 border-gold/40 pl-4">
              {post.introText}
            </p>
          )}

          {/* Body content */}
          {post.bodyContent && <BlogBodyContent html={parsedBody} />}

          {/* CTA footer */}
          <div className="mt-14 pt-8 border-t border-border-subtle flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
            <p className="text-sm text-text-muted-dt font-body">
              Found a great deal? Follow us for more drops.
            </p>
            <a
              href="https://instagram.com/dealtheory"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-outline inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-display font-bold flex-shrink-0"
            >
              @dealtheory <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>
      </article>
    </div>
  );
}
