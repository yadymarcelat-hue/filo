-- 1 · Tienda Filo: tabla del catálogo y carpeta de fotos
-- Ejecutado el 2026-11-29. Pegar en Supabase > SQL Editor > New query > Run (una sola vez).
create table if not exists public.filo_store (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table public.filo_store enable row level security;
drop policy if exists "filo leer catalogo" on public.filo_store;
create policy "filo leer catalogo" on public.filo_store for select using (true);
-- Solo el servidor (llave de servicio) puede escribir; no hay políticas de escritura.


-- Carpeta pública para las fotos de los productos
insert into storage.buckets (id, name, public, file_size_limit)
values ('filo', 'filo', true, 10485760)
on conflict (id) do update set public = true;
