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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  FileText,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  Star,
  StarOff,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Category, type Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateProduct,
  useDeleteProduct,
  useGetProducts,
  useIsCallerAdmin,
  useSetFeaturedProduct,
  useUpdateProduct,
} from "../hooks/useQueries";
import { categoryLabel } from "../utils/categoryUtils";
interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category: Category;
  affiliateLink: string;
  imageUrl: string;
  sortOrder: string;
}

const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  category: Category.fashion,
  affiliateLink: "",
  imageUrl: "",
  sortOrder: "0",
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
          <p className="text-text-muted-dt font-body text-sm">
            You do not have admin privileges.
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
            className="flex items-center gap-2 text-sm font-body font-medium text-gold border-b-2 border-gold pb-0 -mb-[1px] h-12"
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

export default function AdminProductsPage() {
  useEffect(() => {
    document.title = "Products — Deal Theory Admin";
  }, []);

  const { data: products, isLoading } = useGetProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const setFeatured = useSetFeaturedProduct();

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const openAdd = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      category: p.category,
      affiliateLink: p.affiliateLink,
      imageUrl: p.imageUrl,
      sortOrder: p.sortOrder.toString(),
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadProgress(10);
      // Create a local object URL for preview — in production, upload to your storage
      const objectUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, imageUrl: objectUrl }));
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
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: BigInt(Math.round(Number(formData.price) || 0)),
        category: formData.category,
        affiliateLink: formData.affiliateLink.trim(),
        imageUrl: formData.imageUrl.trim(),
        sortOrder: BigInt(Number(formData.sortOrder) || 0),
      };

      if (editingProduct) {
        await updateProduct.mutateAsync({ id: editingProduct.id, ...payload });
        toast.success("Product updated");
      } else {
        await createProduct.mutateAsync(payload);
        toast.success("Product added");
      }
      setFormOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget.id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete");
    }
    setDeleteTarget(null);
  };

  const handleSetFeatured = async (p: Product) => {
    try {
      await setFeatured.mutateAsync(p.id);
      toast.success(`"${p.name}" set as featured drop`);
    } catch {
      toast.error("Failed to set featured");
    }
  };

  const isSaving = createProduct.isPending || updateProduct.isPending;

  return (
    <AdminGuard>
      <div className="bg-base-black min-h-screen">
        <AdminNav />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display font-black text-2xl text-white">
                Products
              </h1>
              <p className="text-sm text-text-muted-dt font-body mt-0.5">
                {products?.length ?? 0} products
              </p>
            </div>
            <Button
              data-ocid="admin.products.add_button"
              onClick={openAdd}
              className="btn-gold px-5 py-2.5 rounded-xl font-display font-bold text-sm h-10 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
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
          ) : !products || products.length === 0 ? (
            <motion.div
              data-ocid="admin.products.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 card-surface rounded-xl"
            >
              <Package className="w-12 h-12 text-gold/30 mx-auto mb-4" />
              <p className="text-text-muted-dt font-body">
                No products yet. Add your first drop!
              </p>
            </motion.div>
          ) : (
            <div className="card-surface rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full admin-table">
                  <thead>
                    <tr className="border-b border-border-subtle">
                      <th className="text-left px-4 py-3 w-16">Image</th>
                      <th className="text-left px-4 py-3">Name</th>
                      <th className="text-left px-4 py-3">Category</th>
                      <th className="text-left px-4 py-3">Price</th>
                      <th className="text-left px-4 py-3">Featured</th>
                      <th className="text-left px-4 py-3">Sort</th>
                      <th className="text-right px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, idx) => (
                      <motion.tr
                        key={p.id.toString()}
                        data-ocid={`products.item.${idx + 1}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.03 }}
                        className="border-b border-border-subtle/50 hover:bg-surface-raised/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-raised flex-shrink-0">
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-5 h-5 text-gold/30" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-display font-bold text-sm text-white">
                            {p.name}
                          </p>
                          <p className="text-xs text-text-muted-dt font-body truncate max-w-[200px]">
                            {p.description}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-gold/10 text-gold px-2 py-1 rounded-full font-body font-semibold">
                            {categoryLabel(p.category)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-display font-bold text-gold text-sm">
                            ₹{p.price.toString()}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {p.isFeatured ? (
                            <Star className="w-4 h-4 text-gold fill-gold" />
                          ) : (
                            <StarOff className="w-4 h-4 text-text-muted-dt/40" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-text-muted-dt text-sm font-body">
                          {p.sortOrder.toString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              data-ocid={`admin.products.featured_button.${idx + 1}`}
                              onClick={() => handleSetFeatured(p)}
                              disabled={p.isFeatured}
                              title="Set as featured"
                              className="p-1.5 rounded-lg text-text-muted-dt hover:text-gold hover:bg-gold/10 transition-colors disabled:opacity-30"
                            >
                              <Star className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              data-ocid={`admin.products.edit_button.${idx + 1}`}
                              onClick={() => openEdit(p)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-text-muted-dt hover:text-white hover:bg-surface-raised transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              data-ocid={`admin.products.delete_button.${idx + 1}`}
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

        {/* Add/Edit Dialog */}
        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogContent
            data-ocid="admin.dialog"
            className="bg-surface border-border-subtle max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle className="font-display font-black text-white">
                {editingProduct ? "Edit Product" : "Add Product"}
              </DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Name *
                </Label>
                <Input
                  data-ocid="admin.products.form.name_input"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Oversized Acid Wash Tee"
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Description
                </Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Short product description..."
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 resize-none h-20"
                />
              </div>

              {/* Price + Category row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                    Price (₹)
                  </Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, price: e.target.value }))
                    }
                    placeholder="599"
                    className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                  />
                </div>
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

              {/* Affiliate link */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Affiliate Link
                </Label>
                <Input
                  value={formData.affiliateLink}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      affiliateLink: e.target.value,
                    }))
                  }
                  placeholder="https://amzn.to/..."
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                />
              </div>

              {/* Image */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Product Image
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    placeholder="Image URL..."
                    className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50 flex-1"
                  />
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      data-ocid="admin.products.form.upload_button"
                    />
                    <div className="flex items-center gap-1.5 px-3 h-10 bg-surface-raised border border-border-subtle rounded-md text-text-muted-dt hover:text-white hover:border-gold/40 transition-colors text-sm font-body cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploadProgress !== null
                        ? `${uploadProgress}%`
                        : "Upload"}
                    </div>
                  </label>
                </div>
                {formData.imageUrl && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-raised mt-1">
                    <img
                      src={formData.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Sort order */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-body text-text-muted-dt font-semibold uppercase tracking-wider">
                  Sort Order
                </Label>
                <Input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, sortOrder: e.target.value }))
                  }
                  placeholder="0"
                  className="bg-surface-raised border-border-subtle text-white font-body focus:border-gold/50"
                />
              </div>
            </div>

            <DialogFooter className="flex gap-2 mt-2">
              <Button
                data-ocid="admin.cancel_button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="border-border-subtle text-text-muted-dt hover:text-white font-body"
              >
                Cancel
              </Button>
              <Button
                data-ocid="admin.products.form.submit_button"
                onClick={handleSave}
                disabled={isSaving}
                className="btn-gold font-display font-bold"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Product"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
                Delete Product
              </AlertDialogTitle>
              <AlertDialogDescription className="font-body text-text-muted-dt">
                Are you sure you want to delete "{deleteTarget?.name}"? This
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
                disabled={deleteProduct.isPending}
                className="bg-destructive text-white hover:bg-destructive/80 font-display font-bold"
              >
                {deleteProduct.isPending ? (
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
