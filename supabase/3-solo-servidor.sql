-- 3 · La tabla queda privada: solo la lee y escribe el servidor de la tienda
-- Correr DESPUÉS de subir a GitHub la versión que lee con la llave de servicio (lib/store.js nuevo).
-- Protege la dirección secreta del MCP, que ahora se guarda en esta tabla (fila "mcp").
drop policy if exists "filo leer catalogo" on public.filo_store;
revoke all on public.filo_store from anon, authenticated;
