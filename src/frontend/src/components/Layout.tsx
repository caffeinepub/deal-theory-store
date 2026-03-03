import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { FlaskConical, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const currentPath = router.state.location.pathname;

  const isAdmin = currentPath.startsWith("/admin");

  return (
    <div className="min-h-screen bg-base-black flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-base-black/95 backdrop-blur-sm border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              data-ocid="nav.home_link"
              className="flex items-center gap-2 group"
              onClick={() => setMobileOpen(false)}
            >
              <FlaskConical
                className="w-5 h-5 text-gold group-hover:drop-shadow-[0_0_6px_rgba(245,182,66,0.6)] transition-all"
                strokeWidth={2.5}
              />
              <span className="font-display font-black text-lg tracking-tight text-white group-hover:text-gold transition-colors">
                DEAL THEORY
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              <Link
                to="/"
                data-ocid="nav.home_link"
                className="font-body text-sm font-medium text-text-muted-dt hover:text-gold transition-colors"
                activeProps={{ className: "text-gold" }}
              >
                Home
              </Link>
              <Link
                to="/blog"
                data-ocid="nav.blog_link"
                className="font-body text-sm font-medium text-text-muted-dt hover:text-gold transition-colors"
                activeProps={{ className: "text-gold" }}
              >
                Blog
              </Link>
              <a
                href="https://instagram.com/dealtheory"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-sm font-medium text-text-muted-dt hover:text-gold transition-colors"
              >
                Instagram
              </a>
              {!isAdmin && (
                <Link
                  to="/admin"
                  data-ocid="nav.admin_link"
                  className="font-body text-xs font-medium text-text-muted-dt/50 hover:text-text-muted-dt transition-colors"
                >
                  Admin
                </Link>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 text-text-muted-dt hover:text-white transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border-subtle bg-surface">
            <nav className="flex flex-col px-4 py-4 gap-1">
              <Link
                to="/"
                data-ocid="nav.home_link"
                className="font-body text-sm font-medium py-3 px-3 rounded-md text-text-muted-dt hover:text-white hover:bg-surface-raised transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/blog"
                data-ocid="nav.blog_link"
                className="font-body text-sm font-medium py-3 px-3 rounded-md text-text-muted-dt hover:text-white hover:bg-surface-raised transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Blog
              </Link>
              <a
                href="https://instagram.com/dealtheory"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-sm font-medium py-3 px-3 rounded-md text-text-muted-dt hover:text-white hover:bg-surface-raised transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Instagram ↗
              </a>
              <Link
                to="/admin"
                data-ocid="nav.admin_link"
                className="font-body text-sm font-medium py-3 px-3 rounded-md text-text-muted-dt/50 hover:text-text-muted-dt hover:bg-surface-raised transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Admin
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border-subtle bg-base-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-gold" strokeWidth={2.5} />
              <span className="font-display font-black text-base tracking-tight text-white">
                DEAL THEORY
              </span>
            </div>
            <p className="text-sm text-text-muted-dt italic font-body">
              The formula for cheap-but-fire finds
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-text-muted-dt/60 mb-1">
              Connect
            </p>
            <a
              href="https://instagram.com/dealtheory"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-text-muted-dt hover:text-gold transition-colors"
            >
              Instagram @dealtheory
            </a>
            <a
              href="mailto:hello@dealtheory.in"
              className="text-sm text-text-muted-dt hover:text-gold transition-colors"
            >
              hello@dealtheory.in
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border-subtle flex flex-col gap-3">
          <p className="text-xs text-text-muted-dt/60 leading-relaxed max-w-2xl">
            <strong className="text-text-muted-dt/80">
              Affiliate Disclaimer:
            </strong>{" "}
            Deal Theory earns a small commission on purchases made through our
            links, at no extra cost to you. We only recommend products we
            genuinely believe in.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-text-muted-dt/50">
              © {year} Deal Theory. All rights reserved.
            </p>
            <p className="text-xs text-text-muted-dt/40">
              Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-text-muted-dt/60 transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
