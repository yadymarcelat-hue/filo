-- 2 · Permisos sobre la tabla del catálogo
-- Ejecutado el 2026-11-29. Arregla el error "permission denied for table filo_store"
-- (los proyectos nuevos de Supabase no dan estos permisos solos).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.filo_store to anon, authenticated;
grant select, insert, update, delete on public.filo_store to service_role;
