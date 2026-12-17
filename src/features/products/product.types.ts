import type { AdminVariant, Catalog } from "./catalog";
export type ProductCategory = {
  thumbnail: string | null;
  slug: string;
  name: string;
  description: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
};

export type Product = Catalog & {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  image: string | null;
  imageAlt: string;
  features: readonly string[];
};

export type AdminProduct = Omit<Product, "variants"> & {
  variants: AdminVariant[];
  updated_at: string;
  id: string;
  isActive: boolean;
  createdAt: string;
};

export type NewProductInput = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  price: number;
  image: string | null;
  imageAlt: string;
  description: string;
  features: string[];
  isActive: boolean;
};

export type ProductUpdateInput = Partial<Omit<NewProductInput, "slug">>;

export type NewProductCategoryInput = {
  thumbnail?: string | null;
  slug: string;
  name: string;
  description: string;
  priority: number;
  isActive: boolean;
};

export type ProductCategoryUpdateInput = Partial<
  Omit<NewProductCategoryInput, "slug">
>;

export type CreateProductCategoryResult =
  | { ok: true }
  | { ok: false; reason: "slug-taken" | "failed" };

export type CreateProductResult =
  | { ok: true; id: string }
  | { ok: false; reason: "slug-taken" | "failed" };
