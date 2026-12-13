create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9._-]{0,63}$'),
  password_hash text not null check (password_hash ~ '^[a-f0-9]{32}:[a-f0-9]{128}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.admin_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  account_id uuid not null references public.accounts (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index admin_sessions_account_id_idx on public.admin_sessions (account_id);
create index admin_sessions_expires_at_idx on public.admin_sessions (expires_at);

alter table public.accounts enable row level security;
alter table public.admin_sessions enable row level security;

revoke all on public.accounts, public.admin_sessions from public, anon, authenticated, service_role;
grant select, insert on public.accounts to service_role;
grant select, insert, delete on public.admin_sessions to service_role;

create function public.revoke_admin_sessions_on_account_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public.admin_sessions where account_id = new.id;
  return new;
end;
$$;

revoke all on function public.revoke_admin_sessions_on_account_change() from public, anon, authenticated, service_role;

create trigger revoke_admin_sessions_on_account_change
after update of password_hash, is_active on public.accounts
for each row
when (
  old.password_hash is distinct from new.password_hash
  or old.is_active is distinct from new.is_active
)
execute function public.revoke_admin_sessions_on_account_change();
