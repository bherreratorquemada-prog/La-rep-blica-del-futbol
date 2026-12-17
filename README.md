# LA REPÚBLICA DEL FÚTBOL

Plataforma digital de aficionados al fútbol español (Primera y Segunda División): votaciones, polémicas, multiverso IA, bolsa ficticia, guerra de aficiones y juegos.

**Estado actual:** primera versión visual y funcional, en local. Contenido de demostración claramente identificado (noticias, votos y cotizaciones ficticias). Todavía no hay cuentas, suscripciones ni pagos reales; la arquitectura está preparada para Supabase. **No está publicada en producción.**

## Ejecutar en local

Requisitos: Node.js 20+ y npm.

```bash
npm install
cp .env.example .env.local   # opcional para desarrollo
npm run dev                  # http://localhost:3000
```

Producción local:

```bash
npm run build
npm run start
```

Otros comandos: `npm run lint`, `npm run typecheck`.

## Estructura

```
app/                  Rutas (App Router): inicio, 7 secciones, legal, 404, sitemap, robots, api/contacto
components/           Header, Footer, Crest, VoteCard, Quiz, CookieConsent, AdSlot, ContactForm, SectionHero
lib/                  site.ts (config y SEO), data.ts (datos demo ficticios)
public/               favicon.svg, ads.txt (la imagen OG 1200×630 y los iconos PNG se generan por código: app/opengraph-image.tsx, app/icon.tsx, app/apple-icon.tsx)
```

Stack: Next.js (App Router) + TypeScript + Tailwind CSS 4. Sin claves ni credenciales en el código.

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Para qué | Estado |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (canonical, sitemap, OG) | Poner el dominio real al desplegar |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | ID de editor AdSense (`ca-pub-…`) | Vacío = publicidad desactivada |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID de GA4 (`G-…`) | Vacío = analítica desactivada |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase futuro | Aún no se usan |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor | Jamás en el frontend ni en Git |

## Cookies, consentimiento y CMP

- Banner propio con aceptar todas / rechazar todas / configurar por categorías (necesarias, analíticas, publicitarias, personalización), con reapertura desde el pie («Configurar cookies») para retirar el consentimiento.
- Nada no necesario se carga antes del consentimiento: GA4 solo con consentimiento analítico y AdSense solo con consentimiento publicitario, y únicamente si sus identificadores están configurados.
- Se envían señales de **Google Consent Mode v2** (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`, etc.).
- Para servir anuncios personalizados en el EEE, Google exige una **CMP certificada** (p. ej. la propia de Google en AdSense: Privacidad y mensajes). Al activarla, sustituye/complementa el banner propio siguiendo su asistente; el código ya respeta el consentimiento antes de cargar scripts.

## Activar Google AdSense (cuando toque)

1. Crea la cuenta en [Google AdSense](https://adsense.google.com) y añade el dominio ya desplegado con HTTPS.
2. Google te dará un código de verificación y, tras aprobar el sitio, tu ID de editor `ca-pub-XXXXXXXXXXXXXXXX`.
3. Pon ese ID en `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (en el hosting, no en Git) y redespliega. El script se cargará una sola vez y solo tras consentimiento publicitario.
4. Sustituye el comentario de `public/ads.txt` por la línea oficial que te dé Google (`google.com, pub-…, DIRECT, f08c47fec0942fa0`) y comprueba `https://tudominio.com/ads.txt`.
5. Activa la CMP certificada de Google para el EEE y, si quieres, los anuncios automáticos (Auto Ads) desde el panel de AdSense. Los espacios manuales reservados ya existen (`components/AdSlot.tsx`); para unidades manuales, pasa el `slot` de cada bloque.
6. Nunca incentives clics ni coloques anuncios junto a botones de juego o formularios: los espacios actuales están entre secciones.

## Activar Google Analytics 4 y Search Console

1. Crea la propiedad GA4 y copia el ID `G-XXXXXXXXXX` a `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Solo medirá con consentimiento analítico.
2. En [Search Console](https://search.google.com/search-console) añade el dominio, verifica la propiedad (DNS o metaetiqueta) y envía `https://tudominio.com/sitemap.xml`.
3. Vincula GA4 con AdSense desde los paneles de Google cuando ambas cuentas existan.

## Seguridad

- Cabeceras: HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` (en `next.config.ts`).
- HTTPS: lo termina el hosting (Vercel/Netlify/etc. lo dan por defecto); HSTS ya va en cabeceras. No actives redirecciones que dejen el dominio inaccesible antes de tener certificado.
- Formulario demo con validación en cliente y servidor, honeypot antispam y rate limit básico en memoria (`app/api/contacto/route.ts`). En producción multi-instancia, mover el rate limit a un almacén compartido.
- `.env*` fuera de Git salvo `.env.example` sin secretos.

## Datos que debe aportar la propietaria

- Responsable legal: nombre/razón social, NIF, domicilio y email de contacto (marcados `[PENDIENTE: …]` en `/privacidad`).
- Dominio definitivo (para `NEXT_PUBLIC_SITE_URL`, canonical, sitemap y ads.txt).
- Cuenta e ID de AdSense tras la aprobación de Google; ID de GA4 si se quiere analítica.
- Proveedor de hosting y, en su caso, proyecto de Supabase para cuentas reales.
- Condiciones comerciales si algún día hay suscripciones (precio, renovación, cancelación, reembolsos): hoy no existen y no se han inventado.

## Estado de las 21 tareas

**Completadas en esta versión:** 1 Privacidad (con campos pendientes de datos), 2 Términos, 3 Secretos fuera del frontend, 4 HTTPS preparado (HSTS + CSP; certificado del hosting), 5 Cookies con consentimiento por categorías, 6 SEO (metadata, canonical, OG/Twitter, Schema.org), 7 Imagen al compartir 1200×630, 8 Favicon, 9 Sitemap y robots, 10 ALT descriptivos, 11 Imágenes optimizadas (PNG ligero + SVG; sin fotos pesadas), 12 Rendimiento (fuentes autoalojadas, JS mínimo, espacios de anuncio reservados anti-CLS), 13 Contraste AA, 14 Versión móvil responsive, 15 Página 404 propia, 16 Enlaces internos funcionales, 17 Validación de formularios cliente+servidor, 18 Antispam (honeypot + rate limit), 20 CTA principal claro («Jugar ahora»).

**Preparadas, pendientes de configuración:** 19 Analítica GA4 (falta ID), 21 AdSense (falta aprobación e ID; ads.txt con instrucciones, sin líneas inventadas).

**Necesitan intervención externa:** despliegue con dominio y HTTPS, datos legales del responsable, CMP certificada de Google para el EEE.

**Pendientes de aprobación de Google:** cuenta de AdSense y revisión del sitio; nadie puede garantizar la aprobación ni los ingresos.
