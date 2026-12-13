alter table public.accounts
  add column address text not null default '',
  add constraint accounts_address_check
    check (char_length(address) <= 300);

grant update (address)
  on public.accounts to service_role;
