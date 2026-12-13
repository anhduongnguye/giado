export type ProductCategory = {
  slug: string;
  name: string;
  description: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};

export type Product = {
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

export type AdminProduct = Product & {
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
  slug: string;
  name: string;
  description: string;
  label: string;
  sortOrder: number;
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
