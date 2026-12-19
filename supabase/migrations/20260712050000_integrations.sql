create table if not exists public.integration_configs (
  provider text primary key,
  enabled boolean not null default false,
  public_config jsonb not null default '{}'::jsonb,
  secret_reference text,
  health_status text not null default 'not_configured' check (health_status in ('not_configured','healthy','degraded','error')),
  last_tested_at timestamptz,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

alter table public.integration_configs enable row level security;

create policy "admin integration configs" on public.integration_configs
  for all to authenticated
  using (private.is_admin(array['admin','super_admin']::public.app_role[]))
  with check (private.is_admin(array['admin','super_admin']::public.app_role[]));

grant select, insert, update, delete on public.integration_configs to authenticated;

comment on column public.integration_configs.secret_reference is
  'Reference to a server-side secret or Vault entry. Never store secret values in this table or browser storage.';
