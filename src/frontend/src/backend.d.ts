import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BlogPost {
    id: bigint;
    metaDescription: string;
    bodyContent: string;
    title: string;
    isPublished: boolean;
    createdAt: bigint;
    slug: string;
    updatedAt: bigint;
    featuredImageUrl: string;
    metaTitle: string;
    introText: string;
    excerpt: string;
    category: Category;
}
export interface UserProfile {
    name: string;
}
export interface Product {
    id: bigint;
    sortOrder: bigint;
    name: string;
    createdAt: bigint;
    description: string;
    imageUrl: string;
    isFeatured: boolean;
    category: Category;
    affiliateLink: string;
    price: bigint;
}
export enum Category {
    newDrops = "newDrops",
    accessories = "accessories",
    gadgets = "gadgets",
    trending = "trending",
    fashion = "fashion"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBlogPost(title: string, slug: string, excerpt: string, introText: string, bodyContent: string, featuredImageUrl: string, category: Category, metaTitle: string, metaDescription: string): Promise<BlogPost>;
    createProduct(name: string, description: string, price: bigint, category: Category, affiliateLink: string, imageUrl: string, sortOrder: bigint): Promise<Product>;
    deleteBlogPost(id: bigint): Promise<boolean>;
    deleteProduct(id: bigint): Promise<boolean>;
    getBlogPostBySlug(slug: string): Promise<BlogPost | null>;
    getBlogPosts(publishedOnly: boolean): Promise<Array<BlogPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFeaturedProduct(): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    publishBlogPost(id: bigint, isPublished: boolean): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setFeaturedProduct(id: bigint): Promise<boolean>;
    updateBlogPost(id: bigint, title: string, slug: string, excerpt: string, introText: string, bodyContent: string, featuredImageUrl: string, category: Category, metaTitle: string, metaDescription: string): Promise<boolean>;
    updateProduct(id: bigint, name: string, description: string, price: bigint, category: Category, affiliateLink: string, imageUrl: string, sortOrder: bigint): Promise<boolean>;
}
