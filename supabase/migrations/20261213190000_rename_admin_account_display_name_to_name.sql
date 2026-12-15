alter table public.accounts
  rename column display_name to name;

alter table public.accounts
  rename constraint accounts_display_name_check to accounts_name_check;
