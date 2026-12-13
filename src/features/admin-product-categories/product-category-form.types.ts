export type ProductCategoryFormField =
  | "name"
  | "description"
  | "label"
  | "sortOrder";

export type ProductCategoryFormValues = {
  name: string;
  description: string;
  label: string;
  sortOrder: string;
  isActive: boolean;
};

export type ProductCategoryFormState = {
  message?: string;
  fieldErrors?: Partial<Record<ProductCategoryFormField, string>>;
  values?: ProductCategoryFormValues;
};
