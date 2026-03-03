import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  FileText,
  FlaskConical,
  Loader2,
  Package,
  ShieldAlert,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsCallerAdmin } from "../hooks/useQueries";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  useEffect(() => {
    document.title = "Admin — Deal Theory";
  }, []);

  // Redirect if authenticated and admin
  useEffect(() => {
    if (isAuthenticated && isAdmin === true && !adminLoading) {
      navigate({ to: "/admin/products" });
    }
  }, [isAuthenticated, isAdmin, adminLoading, navigate]);

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        if (msg === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <div className="bg-base-black min-h-[85vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="card-surface rounded-2xl p-8 flex flex-col gap-6">
          {/* Logo */}
          <div className="flex flex-col items-center gap-3 mb-2">
            <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center">
              <FlaskConical className="w-7 h-7 text-gold" strokeWidth={2} />
            </div>
            <div className="text-center">
              <h1 className="font-display font-black text-xl text-white tracking-tight">
                DEAL THEORY 🧪
              </h1>
              <p className="text-xs text-text-muted-dt font-body mt-1">
                Admin Dashboard
              </p>
            </div>
          </div>

          {/* Auth state */}
          {!isAuthenticated ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-text-muted-dt font-body text-center leading-relaxed">
                Sign in to manage products and blog posts.
              </p>
              <Button
                onClick={handleAuth}
                disabled={isLoggingIn}
                className="btn-gold w-full py-3 rounded-xl font-display font-bold h-12"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </div>
          ) : adminLoading ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="w-6 h-6 text-gold animate-spin" />
              <p className="text-sm text-text-muted-dt font-body">
                Checking access...
              </p>
            </div>
          ) : isAdmin ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="w-6 h-6 text-gold animate-spin" />
              <p className="text-sm text-text-muted-dt font-body">
                Redirecting...
              </p>
            </div>
          ) : (
            <div
              data-ocid="admin.error_state"
              className="flex flex-col items-center gap-4 py-2"
            >
              <ShieldAlert className="w-8 h-8 text-destructive" />
              <div className="text-center">
                <p className="text-sm font-display font-bold text-white mb-1">
                  Access Denied
                </p>
                <p className="text-xs text-text-muted-dt font-body">
                  Your account doesn't have admin privileges.
                </p>
              </div>
              <Button
                onClick={handleAuth}
                variant="outline"
                className="border-border-subtle text-text-muted-dt hover:text-white font-body text-sm"
              >
                Sign Out
              </Button>
            </div>
          )}

          {/* Nav shortcuts if admin */}
          {isAuthenticated && isAdmin && (
            <div className="flex gap-2 mt-2">
              <Link
                to="/admin/products"
                className="flex-1 flex flex-col items-center gap-2 p-3 rounded-xl bg-surface-raised border border-border-subtle hover:border-gold/40 transition-colors"
              >
                <Package className="w-5 h-5 text-gold" />
                <span className="text-xs font-body text-text-muted-dt">
                  Products
                </span>
              </Link>
              <Link
                to="/admin/blog"
                className="flex-1 flex flex-col items-center gap-2 p-3 rounded-xl bg-surface-raised border border-border-subtle hover:border-gold/40 transition-colors"
              >
                <FileText className="w-5 h-5 text-gold" />
                <span className="text-xs font-body text-text-muted-dt">
                  Blog
                </span>
              </Link>
            </div>
          )}

          <div className="text-center mt-2">
            <Link
              to="/"
              className="text-xs text-text-muted-dt/50 hover:text-text-muted-dt font-body transition-colors"
            >
              ← Back to site
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
