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
1. Supabase (proyecto gestor-tareas) > SQL Editor: pegar y correr `supabase/filo.sql`.
2. Vercel > Add New > Project > importar el repo `filo`.
3. Variables de entorno (Settings > Environment Variables): ver `.env.example`.
   Las tres de Supabase son las mismas de gestor-tareas; `ADMIN_PASSWORD` la inventas tú.
4. Deploy.

## Notas
- El catálogo inicial (54 productos) sale de `data/catalogo.json` y las fotos de `public/catalogo/` (recortadas del video de Canva, en baja resolución). Al guardar el primer cambio en el admin, el catálogo pasa a vivir en Supabase (`filo_store`). Las fotos nuevas se suben al bucket `filo`.
- Probar en local: `npm install && npm run dev` (contraseña local: `filo-local`; los cambios se guardan en `data/local-store.json`).
