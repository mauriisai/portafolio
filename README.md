# Portafolio: Mauricio Valdez

Portada (`/`) y tres demos independientes, sin base de datos (los datos viven en el código o en el `localStorage` del navegador).

| Ruta | Proyecto | Área |
|---|---|---|
| `/proyectos/marca` | Costa Alta Residences | Sitio de marca (GSAP + Lenis) |
| `/proyectos/dashboard` | Folio | Aplicación de gestión (roles, CRUD, gráficas) |
| `/proyectos/tienda` | Tierra Roja | Comercio electrónico (catálogo, carrito, checkout simulado) |

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build    # compilación de producción, igual a la de Vercel
```

Si en `dev` alguna página aparece sin estilos después de muchos cambios, detén el servidor, borra la carpeta `.next` y vuelve a levantarlo.

## Despliegue en Vercel (plan Hobby, gratis)

1. **Sube el repositorio a GitHub.** Crea un repositorio vacío en github.com (sin README) y luego:
   ```bash
   git add .
   git commit -m "Portafolio: portada y tres demos"
   git branch -M main
   git remote add origin https://github.com/<usuario>/portafolio.git
   git push -u origin main
   ```
2. **Crea la cuenta** en vercel.com con "Continue with GitHub" y elige el plan Hobby.
3. **Importa el proyecto:** *Add New… → Project*, elige el repositorio y pulsa *Import*. Vercel detecta Next.js; no hay que cambiar nada ni configurar variables de entorno. Pulsa *Deploy*.
4. **Verifica.** En 1 o 2 minutos obtienes una URL `https://<proyecto>.vercel.app`. Abre la portada y las tres demos, también desde el celular.
5. **Actualizaciones:** cada `git push` a `main` vuelve a publicar en automático, y las otras ramas generan una URL de vista previa.
6. **Al terminar la demostración**, entra a *Settings → Advanced → Delete Project* en Vercel. El plan Hobby no vence, así que el sitio sigue en línea hasta que lo borres.

Los datos de contacto de la portada están en la constante `CONTACTO` de `src/app/page.tsx`.

## Separar un proyecto

Cada proyecto vive completo en su carpeta. Sus únicas piezas compartidas son estas:

| Proyecto | Carpeta propia | Imágenes | Compartido | Dependencias |
|---|---|---|---|---|
| Costa Alta | `src/app/proyectos/marca` | `src/assets/costa-alta` | — | gsap, lenis |
| Folio | `src/app/proyectos/dashboard` | — | `src/components/ui`, `src/lib/utils.ts` | zustand, recharts, lucide-react, @base-ui/react, cn, cva |
| Tierra Roja | `src/app/proyectos/tienda` | `src/assets/tierra-roja` | `src/components/ui/dialog.tsx`, `src/lib/utils.ts` | zustand, lucide-react, @base-ui/react, cn |

El CSS de cada proyecto se importa con una sola línea en `src/app/globals.css`.

**Opción rápida (mismo repositorio, otro dominio):** crea un segundo proyecto en Vercel con el mismo repositorio y, en esa rama o copia, agrega en `next.config.ts` un redirect de `/` a `/proyectos/<proyecto>`.

**Opción limpia (repositorio propio):**
1. Crea un proyecto nuevo con `npx create-next-app@latest` (TypeScript, Tailwind, App Router y carpeta `src`).
2. Copia la carpeta del proyecto, sus imágenes y las piezas compartidas de la tabla, con las mismas rutas.
3. Copia `src/app/globals.css` y deja solo la línea `@import` de ese proyecto. Copia también `next.config.ts` y `components.json`.
4. Instala las dependencias de la tabla.
5. Opcional: mueve el contenido de `src/app/proyectos/<proyecto>` a `src/app` para que quede en la raíz del dominio, y actualiza los enlaces internos que empiezan con `/proyectos/<proyecto>`.
6. Ejecuta `npm run build` y despliega igual que arriba.
