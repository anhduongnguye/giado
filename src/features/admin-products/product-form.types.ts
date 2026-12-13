import type { ProductCategorySlug } from "@/features/products/product-categories";

export type ProductFormField =
  | "name"
  | "category"
  | "summary"
  | "price"
  | "description"
  | "image"
  | "imageAlt"
  | "features";
export type ProductFormFieldErrors = Partial<Record<ProductFormField, string>>;

export type ProductFormState = {
  message?: string;
  fieldErrors?: ProductFormFieldErrors;
  values?: ProductFormValues;
};

export type ProductFormValues = {
  name: string;
  description: string;
  category: ProductCategorySlug;
  summary: string;
  price: string;
  image: string;
  imageAlt: string;
  features: string;
  isActive: boolean;
};
