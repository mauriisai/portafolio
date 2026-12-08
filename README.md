# Portafolio: Mauricio Valdez

Portada (`/`) y cuatro demos independientes, sin base de datos (los datos viven en el código, en el `localStorage` o en el IndexedDB del navegador).

| Ruta | Proyecto | Área |
|---|---|---|
| `/proyectos/marca` | Costa Alta Residences | Sitio de marca (GSAP + Lenis) |
| `/proyectos/dashboard` | Folio | Aplicación de gestión (roles, CRUD, gráficas) |
| `/proyectos/tienda` | Tierra Roja | Comercio electrónico (catálogo, carrito, checkout simulado) |
| `/proyectos/aula` | Trazos | Plataforma educativa (bitácora de clases para familias, fotos y videos, asistencia, avances) |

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
   git commit -m "Portafolio: portada y cuatro demos"
   git branch -M main
   git remote add origin https://github.com/<usuario>/portafolio.git
   git push -u origin main
   ```
2. **Crea la cuenta** en vercel.com con "Continue with GitHub" y elige el plan Hobby.
3. **Importa el proyecto:** *Add New… → Project*, elige el repositorio y pulsa *Import*. Vercel detecta Next.js; no hay que cambiar nada ni configurar variables de entorno. Pulsa *Deploy*.
4. **Verifica.** En 1 o 2 minutos obtienes una URL `https://<proyecto>.vercel.app`. Abre la portada y las cuatro demos, también desde el celular.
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
| Trazos | `src/app/proyectos/aula` | `src/assets/aula` | `src/components/ui` (button, dialog, alert-dialog, dropdown-menu), `src/lib/utils.ts` | zustand, lucide-react, @base-ui/react, cn, cva |

El CSS de cada proyecto se importa con una sola línea en `src/app/globals.css`.

**Opción rápida (mismo repositorio, otro dominio):** crea un segundo proyecto en Vercel con el mismo repositorio y, en esa rama o copia, agrega en `next.config.ts` un redirect de `/` a `/proyectos/<proyecto>`.

**Opción limpia (repositorio propio):**
1. Crea un proyecto nuevo con `npx create-next-app@latest` (TypeScript, Tailwind, App Router y carpeta `src`).
2. Copia la carpeta del proyecto, sus imágenes y las piezas compartidas de la tabla, con las mismas rutas.
3. Copia `src/app/globals.css` y deja solo la línea `@import` de ese proyecto. Copia también `next.config.ts` y `components.json`.
4. Instala las dependencias de la tabla.
5. Opcional: mueve el contenido de `src/app/proyectos/<proyecto>` a `src/app` para que quede en la raíz del dominio, y actualiza los enlaces internos que empiezan con `/proyectos/<proyecto>`.
6. Ejecuta `npm run build` y despliega igual que arriba.

## Trazos: notas de la demo

- **Perfiles:** dos maestras y dos familias en la entrada. Las reglas de visibilidad están en `src/app/proyectos/aula/_lib/acceso.ts`: una familia ve solo las publicaciones donde aparece alguno de sus hijos, y los nombres de los demás niños se ocultan.
- **Padrón editable:** las maestras crean y editan grupos (`/panel/grupos`) y alumnos (`/panel/ninos`), incluidos sus encargados nuevos o existentes. El padrón se guarda en el navegador (`_lib/registro.ts`, clave `trazos-registro-v1`) y parte de los datos de `_lib/datos.ts`; *Restablecer datos de la demo* lo devuelve a ese estado. Un grupo con clases registradas o publicaciones no se elimina, para conservar el historial.
- **Vínculos:** la relación encargado–niño se guarda en los vínculos del padrón. La relación maestra–niño se deriva de los grupos, para no duplicarla: por eso un alumno nuevo debe quedar en al menos uno de los grupos de la maestra.
- **Archivos subidos:** las fotos se redimensionan a 1600 px y se convierten a WebP en el navegador. Los videos (hasta 80 MB) se guardan tal cual con una portada extraída del primer segundo. Todo va al IndexedDB del navegador (`_lib/medios.ts`). "Restablecer datos de la demo" lo borra.
- **En producción:** la API (por ejemplo, Spring Boot) aplicaría las reglas de `acceso.ts`, los archivos irían a un almacenamiento S3/R2 con URLs firmadas que expiran y los avisos se enviarían por correo o WhatsApp.
- **Nombre:** la marca se define en `MARCA` (`_lib/catalogo.ts`), en el `metadata` de `layout.tsx`, en el logotipo de `_components/Marca.tsx` y en la portada `src/assets/portafolio/aula.jpg`. Esa portada es provisional y conviene reemplazarla con una captura real.
