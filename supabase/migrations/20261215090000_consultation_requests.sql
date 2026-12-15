create table public.consultation_requests (
  phone text primary key check (phone ~ '^0[35789][0-9]{8}$'),
  requested_at timestamptz not null default now()
);

alter table public.consultation_requests enable row level security;
revoke all on public.consultation_requests from anon, authenticated;
grant select, insert, update on public.consultation_requests to service_role;
