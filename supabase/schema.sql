-- Run this in your Supabase SQL Editor to set up the MacLifolio CMS

-- 1. Key-value table for portfolio sections (profile, projects, blogPosts, techStack, gallery, socials)
create table if not exists public.portfolio_content (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

-- Public read access for visitors
create policy "Public can read portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

-- Admin write access — require a completed 2FA (AAL2) session, not just a
-- password sign-in (AAL1). The `aal` claim is set by Supabase Auth in the JWT
-- after a successful TOTP challenge, so this makes 2FA binding at the DB layer
-- even if the client gate were bypassed.
create policy "2FA admins can insert portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check ((auth.jwt() ->> 'aal') = 'aal2');

create policy "2FA admins can update portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using ((auth.jwt() ->> 'aal') = 'aal2')
  with check ((auth.jwt() ->> 'aal') = 'aal2');

create policy "2FA admins can delete portfolio content"
  on public.portfolio_content
  for delete
  to authenticated
  using ((auth.jwt() ->> 'aal') = 'aal2');

-- 2. Storage bucket for images and resume PDF
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

create policy "Public can view portfolio assets"
  on storage.objects
  for select
  to public
  using (bucket_id = 'portfolio-assets');

create policy "2FA admins can upload portfolio assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-assets' and (auth.jwt() ->> 'aal') = 'aal2');

create policy "2FA admins can update portfolio assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-assets' and (auth.jwt() ->> 'aal') = 'aal2')
  with check (bucket_id = 'portfolio-assets' and (auth.jwt() ->> 'aal') = 'aal2');

create policy "2FA admins can delete portfolio assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-assets' and (auth.jwt() ->> 'aal') = 'aal2');

-- 3. Two-factor authentication (TOTP / MFA)
-- Supabase Auth ships TOTP MFA on all projects — no SQL changes required.
-- In the dashboard: Authentication → Providers → ensure Email is enabled, and
-- Authentication → Multi-Factor Auth → confirm "Authenticator (TOTP)" is enabled.
-- The CMS forces enrolment on first sign-in and challenges on every subsequent
-- sign-in, upgrading the session from AAL1 to AAL2 before granting access.
