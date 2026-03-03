import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { BlogPost } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDeleteBlogPost,
  useGetBlogPosts,
  useIsCallerAdmin,
  usePublishBlogPost,
} from "../hooks/useQueries";
import { categoryLabel, formatDate } from "../utils/categoryUtils";

function AdminGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: isAdmin, isLoading } = useIsCallerAdmin();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: "/admin" });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || isLoading) {
    return (
      <div className="bg-base-black min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-base-black min-h-screen flex items-center justify-center px-4">
        <div className="text-center flex flex-col gap-4">
          <p className="text-white font-display font-black text-2xl">
            Access Denied
          </p>
          <Link to="/" className="text-gold hover:underline font-body text-sm">
            ← Back to site
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function AdminNav() {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="border-b border-border-subtle bg-base-black/95 backdrop-blur-sm sticky top-16 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 h-12">
          <Link
            to="/admin/products"
            className="flex items-center gap-2 text-sm font-body font-medium text-text-muted-dt hover:text-white transition-colors"
          >
            <Package className="w-4 h-4" />
            Products
          </Link>
          <Link
            to="/admin/blog"
            className="flex items-center gap-2 text-sm font-body font-medium text-gold border-b-2 border-gold pb-0 -mb-[1px] h-12"
          >
            <FileText className="w-4 h-4" />
            Blog
          </Link>
          <a
            href="/"
            className="flex items-center gap-2 text-sm font-body font-medium text-text-muted-dt hover:text-white transition-colors ml-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            View Site
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-body font-medium text-text-muted-dt hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminBlogListPage() {
  useEffect(() => {
    document.title = "Blog Posts — Deal Theory Admin";
  }, []);

  const { data: posts, isLoading } = useGetBlogPosts(false);
  const deleteBlogPost = useDeleteBlogPost();
  const publishBlogPost = usePublishBlogPost();

  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBlogPost.mutateAsync(deleteTarget.id);
      toast.success("Post deleted");
    } catch {
      toast.error("Failed to delete");
    }
    setDeleteTarget(null);
  };

  const handleTogglePublish = async (p: BlogPost) => {
    try {
      await publishBlogPost.mutateAsync({
        id: p.id,
        isPublished: !p.isPublished,
      });
      toast.success(p.isPublished ? "Post unpublished" : "Post published");
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <AdminGuard>
      <div className="bg-base-black min-h-screen">
        <AdminNav />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display font-black text-2xl text-white">
                Blog Posts
              </h1>
              <p className="text-sm text-text-muted-dt font-body mt-0.5">
                {posts?.length ?? 0} posts
              </p>
            </div>
            <Link to="/admin/blog/new">
              <Button
                data-ocid="admin.blog.add_button"
                className="btn-gold px-5 py-2.5 rounded-xl font-display font-bold text-sm h-10 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Post
              </Button>
            </Link>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {["a", "b", "c", "d", "e"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-16 w-full bg-surface rounded-xl"
                />
              ))}
            </div>
          ) : !posts || posts.length === 0 ? (
            <motion.div
              data-ocid="admin.blog.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 card-surface rounded-xl"
            >
              <FileText className="w-12 h-12 text-gold/30 mx-auto mb-4" />
              <p className="text-text-muted-dt font-body">
                No blog posts yet. Write your first formula!
              </p>
              <Link to="/admin/blog/new" className="mt-4 inline-block">
                <Button className="btn-gold mt-4 font-display font-bold">
                  New Post
                </Button>
              </Link>
            </motion.div>
          ) : (
            <div className="card-surface rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full admin-table">
                  <thead>
                    <tr className="border-b border-border-subtle">
                      <th className="text-left px-4 py-3">Title</th>
                      <th className="text-left px-4 py-3">Category</th>
                      <th className="text-left px-4 py-3">Status</th>
                      <th className="text-left px-4 py-3">Created</th>
                      <th className="text-right px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((p, idx) => (
                      <motion.tr
                        key={p.id.toString()}
                        data-ocid={`blog.item.${idx + 1}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.03 }}
                        className="border-b border-border-subtle/50 hover:bg-surface-raised/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <p className="font-display font-bold text-sm text-white line-clamp-1">
                            {p.title}
                          </p>
                          <p className="text-xs text-text-muted-dt font-body">
                            /{p.slug}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-gold/10 text-gold px-2 py-1 rounded-full font-body font-semibold">
                            {categoryLabel(p.category)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-body font-semibold ${
                              p.isPublished
                                ? "bg-green-900/30 text-green-400"
                                : "bg-surface-raised text-text-muted-dt"
                            }`}
                          >
                            {p.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-muted-dt text-xs font-body">
                          {formatDate(p.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              data-ocid={`admin.blog.publish_button.${idx + 1}`}
                              onClick={() => handleTogglePublish(p)}
                              title={p.isPublished ? "Unpublish" : "Publish"}
                              className="p-1.5 rounded-lg text-text-muted-dt hover:text-gold hover:bg-gold/10 transition-colors"
                            >
                              {p.isPublished ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                            <Link
                              to="/admin/blog/edit/$id"
                              params={{ id: p.id.toString() }}
                            >
                              <button
                                type="button"
                                data-ocid={`admin.blog.edit_button.${idx + 1}`}
                                title="Edit"
                                className="p-1.5 rounded-lg text-text-muted-dt hover:text-white hover:bg-surface-raised transition-colors"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            </Link>
                            <button
                              type="button"
                              data-ocid={`admin.blog.delete_button.${idx + 1}`}
                              onClick={() => setDeleteTarget(p)}
                              title="Delete"
                              className="p-1.5 rounded-lg text-text-muted-dt hover:text-destructive hover:bg-destructive/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Delete confirm */}
        <AlertDialog
          open={!!deleteTarget}
          onOpenChange={(o) => !o && setDeleteTarget(null)}
        >
          <AlertDialogContent
            data-ocid="admin.dialog"
            className="bg-surface border-border-subtle"
          >
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display font-black text-white">
                Delete Post
              </AlertDialogTitle>
              <AlertDialogDescription className="font-body text-text-muted-dt">
                Are you sure you want to delete "{deleteTarget?.title}"? This
                can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                data-ocid="admin.cancel_button"
                className="border-border-subtle text-text-muted-dt hover:text-white font-body"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                data-ocid="admin.confirm_button"
                onClick={handleDelete}
                disabled={deleteBlogPost.isPending}
                className="bg-destructive text-white hover:bg-destructive/80 font-display font-bold"
              >
                {deleteBlogPost.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminGuard>
  );
}
