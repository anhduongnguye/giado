export type AdminAccountProfile = {
  id: string;
  username: string;
  displayName: string;
  phone: string | null;
  email: string | null;
  address: string;
  createdAt: string;
};

export type AccountProfileValues = {
  displayName: string;
  phone: string;
  email: string;
  address: string;
};

export type AccountProfileFormState = {
  message?: string;
  success?: string;
  fieldErrors?: Partial<Record<keyof AccountProfileValues, string>>;
  values?: AccountProfileValues;
};

export type AccountPasswordFormState = {
  message?: string;
  fieldErrors?: Partial<
    Record<"currentPassword" | "newPassword" | "confirmPassword", string>
  >;
};
