import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ProductListing {
    id: bigint;
    title: string;
    owner: Principal;
    createdAt: Time;
    description: string;
    platform: Platform;
    keywords: Array<string>;
    category: string;
}
export type Time = bigint;
export interface ProfitCalculation {
    id: bigint;
    platformFee: number;
    owner: Principal;
    createdAt: Time;
    sellingPrice: number;
    productName: string;
    platform: Platform;
    shippingCost: number;
    costPrice: number;
    netProfit: number;
}
export interface UserStats {
    plan: Plan;
    usageCount: bigint;
    calculationCount: bigint;
    listingCount: bigint;
}
export interface UserProfile {
    name: string;
}
export enum Plan {
    pro = "pro",
    free = "free"
}
export enum Platform {
    flipkart = "flipkart",
    amazon = "amazon",
    meesho = "meesho"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createListing(title: string, description: string, platform: Platform, category: string, keywords: Array<string>): Promise<bigint>;
    deleteListing(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getListing(id: bigint): Promise<ProductListing | null>;
    getPlan(): Promise<Plan>;
    getUsage(): Promise<bigint>;
    getUserCalculations(user: Principal): Promise<Array<ProfitCalculation>>;
    getUserListings(user: Principal): Promise<Array<ProductListing>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserStats(): Promise<UserStats>;
    incrementUsage(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    saveCalculation(productName: string, costPrice: number, sellingPrice: number, platformFee: number, shippingCost: number, netProfit: number, platform: Platform): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateListing(id: bigint, title: string, description: string, platform: Platform, category: string, keywords: Array<string>): Promise<void>;
    upgradeToPro(): Promise<void>;
}
