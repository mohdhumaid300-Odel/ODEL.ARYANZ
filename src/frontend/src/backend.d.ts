import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    name: string;
}
export interface Product {
    id: bigint;
    name: string;
    createdAt: bigint;
    description: string;
    stock: bigint;
    category: Category;
    imageId?: string;
    price: number;
}
export enum Category {
    tools = "tools",
    safety = "safety",
    fasteners = "fasteners",
    plumbing = "plumbing",
    general = "general",
    electrical = "electrical"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(name: string, description: string, price: number, category: Category, imageId: string | null, stock: bigint): Promise<bigint>;
    deleteProduct(id: bigint): Promise<void>;
    filterByCategory(category: Category): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<Category>>;
    getProduct(id: bigint): Promise<Product>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listProducts(): Promise<Array<Product>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(keyword: string): Promise<Array<Product>>;
    seedInitialProducts(): Promise<void>;
    updateProduct(id: bigint, name: string, description: string, price: number, category: Category, imageId: string | null, stock: bigint): Promise<void>;
}
