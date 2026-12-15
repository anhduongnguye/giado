export type ProductCategoryFormField =
  | "name"
  | "description"
  | "priority";

export type ProductCategoryFormValues = {
  name: string;
  description: string;
  priority: string;
  isActive: boolean;
};

export type ProductCategoryFormState = {
  message?: string;
  fieldErrors?: Partial<Record<ProductCategoryFormField, string>>;
  values?: ProductCategoryFormValues;
};
