-- Catlendar: base de datos y fotos privadas en Supabase.
-- Se pega completo en SQL Editor. Se puede ejecutar más de una vez sin borrar nada.

create table if not exists public.documentos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete restrict,
  id text not null check (id = 'profile' or id ~ '^day:\d{4}-\d{2}-\d{2}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 300000),
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists documentos_updated on public.documentos (user_id, updated_at);

-- El servidor lleva la cuenta de revisiones, así dos dispositivos no se pisan.
create or replace function public.documentos_rev() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.rev := case when tg_op = 'INSERT' then 1 else old.rev + 1 end;
  new.updated_at := clock_timestamp();
  return new;
end $$;
drop trigger if exists documentos_rev on public.documentos;
create trigger documentos_rev before insert or update on public.documentos
  for each row execute function public.documentos_rev();

-- Cada persona ve y cambia solo lo suyo. Nadie puede borrar el historial desde la app.
alter table public.documentos enable row level security;
revoke all on public.documentos from anon, authenticated;
grant select on public.documentos to authenticated;
grant insert (id, data) on public.documentos to authenticated;
grant update (data) on public.documentos to authenticated;
drop policy if exists "leer lo propio" on public.documentos;
create policy "leer lo propio" on public.documentos for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "crear lo propio" on public.documentos;
create policy "crear lo propio" on public.documentos for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "cambiar lo propio" on public.documentos;
create policy "cambiar lo propio" on public.documentos for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Fotos de evidencia: depósito privado, una carpeta por persona.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidencias', 'evidencias', false, 5242880, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];
drop policy if exists "evidencias: ver lo propio" on storage.objects;
create policy "evidencias: ver lo propio" on storage.objects for select to authenticated
  using (bucket_id = 'evidencias' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "evidencias: subir lo propio" on storage.objects;
create policy "evidencias: subir lo propio" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidencias' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "evidencias: quitar lo propio" on storage.objects;
create policy "evidencias: quitar lo propio" on storage.objects for delete to authenticated
  using (bucket_id = 'evidencias' and (storage.foldername(name))[1] = (select auth.uid())::text);
