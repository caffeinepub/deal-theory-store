import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  FileText,
  Loader2,
  LogOut,
  Package,
  Save,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { type BlogPost, Category } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateBlogPost,
  useGetBlogPosts,
  useIsCallerAdmin,
  usePublishBlogPost,
  useUpdateBlogPost,
} from "../hooks/useQueries";
import { generateSlug } from "../utils/categoryUtils";
interface BlogFormData {
  title: string;
  slug: string;
  category: Category;
  excerpt: string;
  introText: string;
  featuredImageUrl: string;
  bodyContent: string;
  metaTitle: string;
  metaDescription: string;
  isPublished: boolean;
}

const EMPTY_FORM: BlogFormData = {
  title: "",
  slug: "",
  category: Category.fashion,
  excerpt: "",
  introText: "",
  featuredImageUrl: "",
  bodyContent: "",
  metaTitle: "",
  metaDescription: "",
  isPublished: false,
};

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
            className="flex items-center gap-2 text-sm font-body font-medium text-text-muted-dt hover:text-white transition-colors"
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

export default function AdminBlogFormPage() {
  const navigate = useNavigate();
  // useParams with strict:false — id will be undefined on /admin/blog/new
  const { id: editId } = useParams({ strict: false }) as { id?: string };

  const isEditing = !!editId;

  const { data: allPosts, isLoading: postsLoading } = useGetBlogPosts(false);
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const publishPost = usePublishBlogPost();

  const [formData, setFormData] = useState<BlogFormData>(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Load existing post data for edit
  useEffect(() => {
    if (isEditing && allPosts && editId) {
      const post = allPosts.find((p) => p.id.toString() === editId);
      if (post) {
        setFormData({
          title: post.title,
          slug: post.slug,
          category: post.category,
          excerpt: post.excerpt,
          introText: post.introText,
          featuredImageUrl: post.featuredImageUrl,
          bodyContent: post.bodyContent,
          metaTitle: post.metaTitle,
          metaDescription: post.metaDescription,
          isPublished: post.isPublished,
        });
        setSlugEdited(true);
      }
    }
  }, [isEditing, allPosts, editId]);

  useEffect(() => {
    document.title = isEditing
      ? "Edit Post — Deal Theory Admin"
      : "New Post — Deal Theory Admin";
  }, [isEditing]);

  const handleTitleChange = (title: string) => {
    setFormData((prev) => {
      const updates: Partial<BlogFormData> = { title };
      if (!slugEdited) {
        updates.slug = generateSlug(title);
      }
      return { ...prev, ...updates };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadProgress(10);
      const objectUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, featuredImageUrl: objectUrl }));
      setUploadProgress(100);
      toast.success(
        "Image selected — paste a hosted URL for permanent storage",
      );
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!formData.slug.trim()) {
      toast.error("Slug is required");
      return;
    }
    try {
      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        excerpt: formData.excerpt.trim(),
        introText: formData.introText.trim(),
        bodyContent: formData.bodyContent.trim(),
        featuredImageUrl: formData.featuredImageUrl.trim(),
        category: formData.category,
        metaTitle: formData.metaTitle.trim() || formData.title.trim(),
        metaDescription: formData.metaDescription.trim(),
      };

      if (isEditing && editId) {
        const post = allPosts?.find((p) => p.id.toString() === editId);
        if (!post) throw new Error("Post not found");
        await updatePost.mutateAsync({ id: post.id, ...payload });
        // Update published status if changed
        if (formData.isPublished !== post.isPublished) {
          await publishPost.mutateAsync({
            id: post.id,
            isPublished: formData.isPublished,
          });
        }
        toast.success("Post updated");
      } else {
        const newPost = await createPost.mutateAsync(payload);
        if (formData.isPublished) {
          await publishPost.mutateAsync({ id: newPost.id, isPublished: true });
        }
        toast.success("Post created");
      }
      navigate({ to: "/admin/blog" });
    } catch {
      toast.error("Failed to save post");
    }
  };

  const isSaving =
    createPost.isPending || updatePost.isPending || publishPost.isPending;

  if (isEditing && postsLoading) {
    return (
      <AdminGuard>
        <div className="bg-base-black min-h-screen">
          <AdminNav />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col gap-4">
              {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-12 w-full bg-surface rounded-xl"
                />
              ))}
            </div>
          </div>
        </div>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <div className="bg-base-black min-h-screen">
        <AdminNav />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link
                to="/admin/blog"
                className="flex items-center gap-1.5 text-text-muted-dt hover:text-white transition-colors font-body text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Blog Posts
              </Link>
              <span className="text-border-subtle">/</span>
              <h1 className="font-display font-black text-xl text-white">
                {isEditing ? "Edit Post" : "New Post"}
              </h1>
            </div>
            <Button
              data-ocid="admin.blog.form.submit_button"
              onClick={handleSave}
              disabled={isSaving}
              className="btn-gold px-5 py-2.5 rounded-xl font-display font-bold text-sm h-10 flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Post
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 flex flex-col gap-5">
              {/* Title */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Title *
                  </Label>
                  <Input
                    data-ocid="admin.blog.form.title_input"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="5 Fashion Hits Under ₹1000..."
                    className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 text-base h-12"
                  />
                </div>

                {/* Slug */}
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Slug *
                  </Label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted-dt/60 font-body whitespace-nowrap">
                      /blog/
                    </span>
                    <Input
                      value={formData.slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setFormData((p) => ({ ...p, slug: e.target.value }));
                      }}
                      placeholder="fashion-hits-under-1000"
                      className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                    />
                  </div>
                </div>
              </div>

              {/* Excerpt */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-3">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Excerpt (2 lines)
                </Label>
                <Textarea
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, excerpt: e.target.value }))
                  }
                  placeholder="Short summary shown in blog listing..."
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 resize-none h-20"
                />
              </div>

              {/* Intro */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-3">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Intro Text
                </Label>
                <Textarea
                  value={formData.introText}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, introText: e.target.value }))
                  }
                  placeholder="Opening paragraph shown prominently at the top of the post..."
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 resize-none h-28"
                />
              </div>

              {/* Body Content */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-3">
                <div>
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Body Content (HTML)
                  </Label>
                  <p className="text-xs text-text-muted-dt/60 font-body mt-1">
                    Use{" "}
                    <code className="bg-surface-raised px-1 rounded text-gold/80 text-[11px]">
                      [VIEW_DEAL:url:price:name]
                    </code>{" "}
                    to embed product deal buttons
                  </p>
                </div>
                <Textarea
                  data-ocid="admin.blog.form.textarea"
                  value={formData.bodyContent}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, bodyContent: e.target.value }))
                  }
                  placeholder="<h2>The Picks</h2><p>...</p>[VIEW_DEAL:https://amzn.to/xyz:599:Oversized Tee]"
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 resize-none h-56 font-mono text-sm"
                />
              </div>

              {/* SEO */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-4">
                <h3 className="font-display font-bold text-sm text-white">
                  SEO
                </h3>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Meta Title
                  </Label>
                  <Input
                    value={formData.metaTitle}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, metaTitle: e.target.value }))
                    }
                    placeholder="SEO title (defaults to post title)"
                    className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                  />
                  <p className="text-xs text-text-muted-dt/60 font-body">
                    {formData.metaTitle.length}/60 chars
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Meta Description
                  </Label>
                  <Textarea
                    value={formData.metaDescription}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        metaDescription: e.target.value,
                      }))
                    }
                    placeholder="SEO description (under 160 chars)"
                    className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 resize-none h-20"
                    maxLength={160}
                  />
                  <p className="text-xs text-text-muted-dt/60 font-body">
                    {formData.metaDescription.length}/160 chars
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-5">
              {/* Publish */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-4">
                <h3 className="font-display font-bold text-sm text-white">
                  Settings
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-body text-white font-medium">
                      Published
                    </p>
                    <p className="text-xs text-text-muted-dt font-body">
                      Visible to readers
                    </p>
                  </div>
                  <Switch
                    checked={formData.isPublished}
                    onCheckedChange={(v) =>
                      setFormData((p) => ({ ...p, isPublished: v }))
                    }
                    className="data-[state=checked]:bg-gold"
                  />
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Category
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) =>
                      setFormData((p) => ({ ...p, category: v as Category }))
                    }
                  >
                    <SelectTrigger className="bg-surface-raised border-border-subtle text-white font-body text-sm h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-border-subtle">
                      <SelectItem
                        value={Category.fashion}
                        className="text-foreground font-body text-sm"
                      >
                        Fashion
                      </SelectItem>
                      <SelectItem
                        value={Category.gadgets}
                        className="text-foreground font-body text-sm"
                      >
                        Gadgets
                      </SelectItem>
                      <SelectItem
                        value={Category.accessories}
                        className="text-foreground font-body text-sm"
                      >
                        Accessories
                      </SelectItem>
                      <SelectItem
                        value={Category.trending}
                        className="text-foreground font-body text-sm"
                      >
                        Trending
                      </SelectItem>
                      <SelectItem
                        value={Category.newDrops}
                        className="text-foreground font-body text-sm"
                      >
                        New Drops
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Featured Image */}
              <div className="card-surface rounded-xl p-5 flex flex-col gap-4">
                <h3 className="font-display font-bold text-sm text-white">
                  Featured Image
                </h3>

                {formData.featuredImageUrl ? (
                  <div
                    className="rounded-lg overflow-hidden bg-surface-raised"
                    style={{ aspectRatio: "16/9" }}
                  >
                    <img
                      src={formData.featuredImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="rounded-lg bg-surface-raised flex items-center justify-center"
                    style={{ aspectRatio: "16/9" }}
                  >
                    <p className="text-xs text-text-muted-dt/60 font-body">
                      No image
                    </p>
                  </div>
                )}

                <Input
                  value={formData.featuredImageUrl}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      featuredImageUrl: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 text-sm"
                />

                <label className="cursor-pointer w-full">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    data-ocid="admin.blog.form.upload_button"
                  />
                  <div className="flex items-center justify-center gap-2 w-full h-10 bg-surface-raised border border-border-subtle rounded-md text-text-muted-dt hover:text-white hover:border-gold/40 transition-colors text-sm font-body cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadProgress !== null
                      ? `Uploading ${uploadProgress}%`
                      : "Upload Image"}
                  </div>
                </label>
              </div>

              {/* Actions */}
              <Button
                data-ocid="admin.blog.form.submit_button"
                onClick={handleSave}
                disabled={isSaving}
                className="btn-gold w-full py-3 rounded-xl font-display font-bold h-12 flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Post
                  </>
                )}
              </Button>

              <Link to="/admin/blog" className="block">
                <Button
                  variant="outline"
                  className="w-full border-border-subtle text-text-muted-dt hover:text-white font-body"
                >
                  Cancel
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminGuard>
  );
}
