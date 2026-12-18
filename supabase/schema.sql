-- ALMEIDA PLADUR — Esquema PostgreSQL / Supabase com Row Level Security (RLS)
-- Executar no SQL Editor do projeto Supabase.

create extension if not exists "pgcrypto";

-- Enum para os 8 estados oficiais do pedido de orçamento
do $$ begin
  create type public.quote_status as enum (
    'Novo',
    'Em análise',
    'Visita agendada',
    'Orçamento em preparação',
    'Orçamento enviado',
    'Aceite',
    'Recusado',
    'Concluído'
  );
exception
  when duplicate_object then null;
end $$;

-- 1. Pedidos de orçamento (11 campos do caderno de encargos)
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  location text not null,
  property_type text not null,
  service text not null,
  area_m2 numeric(10, 2),
  description text not null,
  indicative_budget text,
  desired_timeline text,
  photo_urls jsonb not null default '[]'::jsonb,
  status public.quote_status not null default 'Novo',
  admin_notes text,
  gdpr_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Mensagens de contacto
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Projetos de portefólio
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  tags text[] not null default '{}',
  stage text not null default 'Registo de obra',
  location_label text not null default 'Região Norte, Portugal',
  summary text not null,
  description text not null,
  services_used text[] not null default '{}',
  gallery jsonb not null default '[]'::jsonb,
  image_kind text not null default 'real',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Serviços
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null,
  benefits text[] not null default '{}',
  technical_detail text not null,
  en_norms text[] not null default '{}',
  image_url text not null,
  sort_order int not null default 0
);

-- 5. Testemunhos (apenas entradas aprovadas visíveis publicamente)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  project_context text not null,
  quote text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Registo de auditoria de ações administrativas
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 7. Lista de administradores autorizados (proprietário principal + administradores adicionados)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text not null,
  role text not null check (role in ('owner', 'admin')) default 'admin',
  active boolean not null default true,
  added_by text,
  created_at timestamptz not null default now()
);

insert into public.admin_users (email, name, role, active)
values ('almeidanandinho2012@gmail.com', 'Nandinho de Almeida', 'owner', true)
on conflict (email) do nothing;

create or replace function public.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and active = true
      and role in ('owner', 'admin')
  );
$$;

-- Ativar RLS em todas as tabelas
alter table public.quote_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.audit_logs enable row level security;
alter table public.admin_users enable row level security;

-- Políticas públicas de inserção (captação de clientes)
create policy "Public can insert quote_requests"
  on public.quote_requests for insert
  to anon, authenticated
  with check (gdpr_consent = true);

create policy "Public can insert contact_messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

-- Políticas públicas de leitura (apenas catálogo publicado e testemunhos aprovados)
create policy "Public can view published projects"
  on public.projects for select
  to anon, authenticated
  using (published = true);

create policy "Public can view services"
  on public.services for select
  to anon, authenticated
  using (true);

create policy "Public can view approved testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (approved = true);

-- Políticas administrativas estritas (apenas proprietário e administradores ativos em admin_users)
create policy "Authorized admins manage quotes"
  on public.quote_requests for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins manage messages"
  on public.contact_messages for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins manage projects"
  on public.projects for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins manage services"
  on public.services for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins manage testimonials"
  on public.testimonials for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins read/insert audit_logs"
  on public.audit_logs for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

create policy "Authorized admins view admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_authorized_admin());

create policy "Authorized admins add admin_users"
  on public.admin_users for insert
  to authenticated
  with check (public.is_authorized_admin() and role = 'admin');

create policy "Authorized admins update non-owner admin_users"
  on public.admin_users for update
  to authenticated
  using (public.is_authorized_admin() and role <> 'owner')
  with check (public.is_authorized_admin() and role <> 'owner');

create policy "Authorized admins delete non-owner admin_users"
  on public.admin_users for delete
  to authenticated
  using (public.is_authorized_admin() and role <> 'owner');

-- Bucket privado para fotografias de pedidos de orçamento
insert into storage.buckets (id, name, public)
values ('quote-uploads', 'quote-uploads', false)
on conflict (id) do nothing;

-- Colunas de atribuição de funil e CRM (idempotente para bases existentes)
alter table public.quote_requests
  add column if not exists lead_source text not null default 'Website',
  add column if not exists utm_campaign text,
  add column if not exists utm_medium text,
  add column if not exists referrer text;

alter table public.contact_messages
  add column if not exists lead_source text not null default 'Website',
  add column if not exists utm_campaign text,
  add column if not exists utm_medium text;
