alter table public.accounts rename column password_hash to password;

create or replace function public.revoke_admin_sessions_on_account_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public.admin_sessions where account_id = new.id;
  return new;
end;
$$;

drop trigger revoke_admin_sessions_on_account_change on public.accounts;

create trigger revoke_admin_sessions_on_account_change
after update of password, is_active on public.accounts
for each row
when (
  old.password is distinct from new.password
  or old.is_active is distinct from new.is_active
)
execute function public.revoke_admin_sessions_on_account_change();
