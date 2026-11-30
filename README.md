# Filo · tienda de sacos tejidos

Tienda sencilla (Next.js en Vercel + Supabase) con catálogo por categorías, detalle de producto con colores, compra por WhatsApp (311 507 6813) y panel `/admin`.

## Cómo se administra
Entra a `https://<tu-tienda>/admin` con la contraseña `ADMIN_PASSWORD`.
- **Agotar un color:** toca el color en la lista (queda tachado). Otro toque lo reactiva.
- **Agotar todo el producto:** botón *Agotar todo* / *Reactivar*.
- **Ordenar:** flechas ⤒ ↑ ↓ en cada producto. Ese es el orden de la tienda. Los agotados se muestran siempre al final.
- **Nuevo producto / Editar:** nombre, precio, categoría, colores con foto, fotos extra, "mostrar en el banner", "ocultar".
- **Categorías:** pestaña *Categorías* (crear, renombrar, ordenar, borrar).
Todo se guarda solo ("Guardado ✓") y la tienda se actualiza al instante.

## Puesta en marcha (una sola vez)
1. Supabase (proyecto **filo**) > SQL Editor: correr en orden los archivos de `supabase/` (`1-tabla-y-fotos.sql`, `2-permisos.sql`, …). Cada consulta nueva que se ejecute se guarda ahí con el siguiente número.
2. Vercel > Add New > Project > importar el repo `filo`.
3. Variables de entorno (Settings > Environment Variables): ver `.env.example`.
   Las tres de Supabase salen del proyecto filo (Settings > API Keys y Data API); `ADMIN_PASSWORD` la inventas tú.
4. Deploy.

## Notas
- La tienda arranca vacía con 6 categorías (definidas en `lib/store.js`). Todo lo que se guarda en el admin vive en Supabase (`filo_store`) y las fotos en el bucket `filo`.
- Probar en local: `npm install && npm run dev` (contraseña local: `filo-local`; los cambios se guardan en `.local-store.json`).

## MCP (administrar desde Claude)
Se maneja desde el admin, pestaña **Claude (MCP)**: activar/apagar, copiar la dirección del conector, cambiarla y ver lo que Claude ha hecho.
Herramientas: `listar_productos`, `listar_categorias`, `agotar_producto`, `agotar_color`, `crear_producto`, `editar_producto`, `crear_categoria`.
La configuración se guarda en Supabase (fila `mcp` de `filo_store`); por eso la tabla es privada (`supabase/3-solo-servidor.sql`).
