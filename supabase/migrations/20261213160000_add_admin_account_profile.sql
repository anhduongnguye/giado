alter table public.accounts
  add column display_name text not null default '',
  add column phone text,
  add column email text;

update public.accounts
set display_name = username
where btrim(display_name) = '';

alter table public.accounts
  add constraint accounts_display_name_check
    check (char_length(btrim(display_name)) between 1 and 100),
  add constraint accounts_phone_check
    check (phone is null or phone ~ '^\+?[0-9]{8,15}$'),
  add constraint accounts_email_check
    check (
      email is null or
      (
        char_length(email) between 3 and 254 and
        email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'
      )
    );

create unique index accounts_single_manager_idx
  on public.accounts ((true));

grant update (display_name, phone, email, password)
  on public.accounts to service_role;
