import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BlogPost, Category, Product } from "../backend.d";
import { useActor } from "./useActor";

// ── Products ──────────────────────────────────────────────────────────────────

export function useGetProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFeaturedProduct() {
  const { actor, isFetching } = useActor();
  return useQuery<Product | null>({
    queryKey: ["featuredProduct"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getFeaturedProduct();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      price: bigint;
      category: Category;
      affiliateLink: string;
      imageUrl: string;
      sortOrder: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createProduct(
        data.name,
        data.description,
        data.price,
        data.category,
        data.affiliateLink,
        data.imageUrl,
        data.sortOrder,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["featuredProduct"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      description: string;
      price: bigint;
      category: Category;
      affiliateLink: string;
      imageUrl: string;
      sortOrder: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateProduct(
        data.id,
        data.name,
        data.description,
        data.price,
        data.category,
        data.affiliateLink,
        data.imageUrl,
        data.sortOrder,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["featuredProduct"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["featuredProduct"] });
    },
  });
}

export function useSetFeaturedProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setFeaturedProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["featuredProduct"] });
    },
  });
}

// ── Blog Posts ────────────────────────────────────────────────────────────────

export function useGetBlogPosts(publishedOnly: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<BlogPost[]>({
    queryKey: ["blogPosts", publishedOnly],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBlogPosts(publishedOnly);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBlogPostBySlug(slug: string) {
  const { actor, isFetching } = useActor();
  return useQuery<BlogPost | null>({
    queryKey: ["blogPost", slug],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getBlogPostBySlug(slug);
    },
    enabled: !!actor && !isFetching && !!slug,
  });
}

export function useCreateBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      slug: string;
      excerpt: string;
      introText: string;
      bodyContent: string;
      featuredImageUrl: string;
      category: Category;
      metaTitle: string;
      metaDescription: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createBlogPost(
        data.title,
        data.slug,
        data.excerpt,
        data.introText,
        data.bodyContent,
        data.featuredImageUrl,
        data.category,
        data.metaTitle,
        data.metaDescription,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
    },
  });
}

export function useUpdateBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      title: string;
      slug: string;
      excerpt: string;
      introText: string;
      bodyContent: string;
      featuredImageUrl: string;
      category: Category;
      metaTitle: string;
      metaDescription: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateBlogPost(
        data.id,
        data.title,
        data.slug,
        data.excerpt,
        data.introText,
        data.bodyContent,
        data.featuredImageUrl,
        data.category,
        data.metaTitle,
        data.metaDescription,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
    },
  });
}

export function useDeleteBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteBlogPost(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
    },
  });
}

export function usePublishBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      isPublished,
    }: { id: bigint; isPublished: boolean }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.publishBlogPost(id, isPublished);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogPosts"] });
    },
  });
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
