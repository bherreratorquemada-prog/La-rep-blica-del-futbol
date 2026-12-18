# LA REPÚBLICA DEL FÚTBOL

Plataforma digital de aficionados al fútbol español (Primera y Segunda División): votaciones, polémicas, multiverso interactivo, índice de juego con datos reales, guerra de aficiones y juegos.

**Estado actual (17 de diciembre de 2026):** publicada en producción en https://la-rep-blica-del-futbol.vercel.app/ (Vercel Hobby, despliegue automático desde GitHub `main`).

- **Contenido editorial real:** `/articulos`, 8 artículos originales evergreen (`lib/articles.ts`), con buscador en cliente (título, resumen, categoría, etiquetas y texto; sin acentos) y categorías navegables en `/articulos/categoria/[slug]` (Segunda División, Aficiones, Arbitraje, Economía, Cantera, Historia; la taxonomía en `lib/articles.ts` admite categorías nuevas, p. ej. Primera División ya definida, y solo se muestran las que tienen artículos). «Más artículos» prioriza la misma categoría.
- **Popularidad editorial:** contador agregado y anónimo de lecturas por artículo en Redis (`lrf:articulos:vistas`, `lib/viewsStore.ts`, endpoint `/api/articulos/vistas`: POST registra con validación de slug y rate limit, GET devuelve totales y el más leído). La página del artículo registra la lectura con `sendBeacon`, una vez por sesión del navegador, sin cookies nuevas. `/articulos` muestra «El más leído» solo si hay lecturas reales > 0.
- **Datos reales de liga:** `/resultados` con clasificación **completa**, últimos resultados y próximos partidos de Primera (20 equipos) y Segunda (22) desde **Football Charts** (football-charts.com; API gratuita sin clave, 25 peticiones/día por IP, temporada actual y anterior; `lib/football.ts`, caché de 12 horas = 12 peticiones/día, atribución «Data by football-charts.com» en la página, aviso elegante si la fuente falla y nunca datos inventados). Si Football Charts falla, cae a TheSportsDB (solo equipos en cabeza). Escudos de equipo servidos por TheSportsDB (`components/TeamBadge.tsx`, con monograma propio de reserva si la imagen falla; URLs de los 42 equipos en `lib/teams.ts`).
- **Votaciones reales:** Parlamento, Tribunal Supremo y voto destacado de portada guardan votos reales vía `/api/votos` (definiciones en `lib/polls.ts`, recuentos desde cero, validación, rate limit básico y cookie anti-doble-voto). **Persistencia:** si existen `UPSTASH_REDIS_REST_URL`/`TOKEN` o `KV_REST_API_URL`/`TOKEN`, los votos se guardan en Upstash Redis (compartidos y permanentes). Sin esas variables se cuentan en memoria del servidor: reales pero no permanentes, y la interfaz lo dice. **Único paso pendiente para persistencia compartida permanente:** en Vercel → Storage → crear una base de datos Redis gratuita (Upstash) y conectarla al proyecto; las variables se inyectan solas y no hace falta tocar código.
- **Bolsa del Fútbol real:** Índice República calculado solo con datos reales de la clasificación (500 + 10×puntos + 5×diferencia de goles + forma reciente; `lib/indice.ts`, fórmula explicada en la página). Índice de juego, no un mercado financiero.
- **Guerra de Aficiones real:** votación persistente `aficiones` con los 42 equipos de Primera y Segunda 2026/27 (`lib/teams.ts`); ranking ordenado por votos reales desde cero.
- **Multiverso real:** 4 escenarios editoriales decididos con votaciones persistentes + generador de universos con plantillas propias y equipos reales (juego de historia alternativa).
- **Mi República real:** perfil (alias, equipo favorito) e insignias desbloqueables según la actividad real del lector (votos, trivia, juegos, artículos leídos; `lib/activity.ts`). Sin cuenta se guarda en el navegador; con cuenta, alias y equipo se sincronizan vía Supabase.
- **Cuentas y comentarios (Supabase):** registro e inicio de sesión con correo y contraseña en `/cuenta` (confirmación por correo, recuperación de contraseña, estado de sesión en la cabecera), perfil sincronizado en `public.profiles` y comentarios públicos en cada artículo (`public.comments`: leer todos, publicar y borrar solo los propios; RLS en el proyecto de Supabase, región UE). Cliente en `lib/supabase.ts` (`@supabase/supabase-js`), componentes `AccountForm` y `Comments`. Requiere `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `NEXT_PUBLIC_SUPABASE_ANON_KEY`) en Vercel; sin variables, cuentas y comentarios quedan ocultos con aviso elegante y el resto funciona igual. La CSP permite `connect-src https://*.supabase.co`.
- **Laboratorio completo:** trivia de 10 preguntas con récord local, adivina el equipo con datos reales y duelo de penaltis.
- **Quiniela semanal (`/quiniela`):** pronósticos 1/X/2 sobre los próximos partidos reales de Primera y Segunda (los que devuelve la fuente, `lib/datosJuego.ts`), 3 puntos por acierto calculados al vuelo contra los resultados reales, clasificación de la jornada y general. Sin cuenta se guarda en el navegador; con cuenta, en `public.quinielas` (una por usuario y jornada, `jornada_key` = semana ISO del primer partido).
- **Ranking de Ciudadanos (`/ranking`):** puntos por actividad real con valores publicados en la página y en `lib/juegos.ts` (voto 5, comentario 10, quiniela guardada 15, acierto de quiniela 30, predicción 10, acierto de predicción 50), niveles Ciudadano/Diputado/Ministro/Presidente (0/200/750/2000), equipo favorito desde `public.profiles` y tu posición si hay sesión. Cada acción lleva clave única anti-doble-suma (`lib/puntos.ts`); sin cuenta se muestra la estimación local y CTA a crear cuenta. Estado vacío honesto: sin usuarios ni puntos inventados.
- **Predicciones con puntos (`/predicciones`):** preguntas generadas desde partidos reales próximos (ganador 1X2 y «¿más de 2 goles?», ambas resolubles con el marcador real de la fuente), saldo inicial de 1.000 puntos virtuales, apuestas de 10/25/50/100, acierto = recibes el doble de lo apostado, fallo = pierdes lo apostado. Sin cuenta, saldo y apuestas en el navegador; con cuenta, en `public.predicciones` y el saldo en `public.puntos.detalle`. Puntos de juego sin dinero real, dicho en la página, privacidad y términos.
- **SQL pendiente de ejecutar en Supabase:** `supabase/quiniela-ranking-predicciones.sql` crea `public.quinielas`, `public.puntos` y `public.predicciones` con RLS (lectura pública de alias/puntos para clasificaciones; insert/update/delete solo propios). Es idempotente. **Hasta ejecutarlo** en Supabase → SQL Editor, quiniela/predicciones/puntos funcionan en local y las clasificaciones compartidas muestran «en preparación» sin romper nada. No requiere variables nuevas: usa las mismas de Supabase ya configuradas.
- **Tarjeta de ciudadano compartible (`/tarjeta` y en Mi República):** imagen PNG 1080×1350 generada en el navegador con canvas (`components/TarjetaCiudadano.tsx`, sin librerías): alias, equipo favorito con escudo (cargado con CORS; si la fuente no lo permite, monograma propio para no contaminar el canvas), nivel y puntos de ciudadano, insignias conseguidas, frase de la casa y URL. Descarga directa y compartir con `navigator.share` (archivo) cuando el dispositivo lo permite; si no, descarga + texto copiado. Sin cuenta usa los datos locales; con cuenta, alias/equipo/puntos reales de Supabase. Nada se sube a ningún servidor.
- **Duelo de aficiones en directo (`components/DueloAficiones.tsx`):** en Guerra de Aficiones y mini en portada. Enfrenta a las dos aficiones más votadas con contador que se refresca cada ~15 s desde `/api/votos` (sondeo pausado con la pestaña oculta), barras proporcionales (sin animación con `prefers-reduced-motion`), diferencia de votos y voto directo reutilizando el flujo de la Guerra (un voto por lector, +5 puntos). Sin votos suficientes no inventa duelo: invita a votar.
- **El parte de hoy (`components/ParteRepublica.tsx`):** bloque de portada regenerado cada 30 min solo con datos reales: fecha, próximo partido y líder con puntos de Primera y Segunda, votación editorial más reñida según los votos reales de Redis (si aún no hay votos, la destacada sin cifras), artículo más leído si hay lecturas > 0 (si no, el más reciente de la redacción) y acceso a la quiniela. Si una fuente falla, ese dato se omite.
- **Calendario de la jornada (`/calendario`):** próximos partidos reales de Primera y Segunda agrupados por día (hora peninsular solo cuando la fuente la publica; si no, «hora por confirmar»), últimos resultados con marcador, cuenta atrás al próximo partido actualizada cada minuto y atribución a la fuente como en Resultados.
- **App instalable (PWA):** manifiesto (`app/manifest.ts` → `/manifest.webmanifest`: nombre La República del Fútbol, `short_name` República, `display: standalone`, colores carbón, iconos 192/512 generados por código en `app/icon-192/route.tsx` y `app/icon-512/route.tsx`, también maskable), `theme-color` y metas Apple en el layout, y banner discreto «Instalar la app» (`components/InstalarApp.tsx`: `beforeinstallprompt` en Android/Chrome; en iOS, instrucción Compartir → Añadir a pantalla de inicio; descartable y oculto si ya está instalada). Service worker mínimo (`public/sw.js`, registrado solo en producción): cachea solo estáticos propios e iconos y sirve `public/offline.html` sin conexión; **nunca** cachea `/api`, páginas con datos ni datos de usuario, y no es seguimiento (documentado en privacidad). CSP con `worker-src 'self'` y `manifest-src 'self'`. Las tiendas oficiales (App Store/Google Play) quedan para más adelante: la misma web se podrá empaquetar sin rehacerla.
- **Contacto:** página `/contacto` con el formulario, bloque de contacto al cierre de la portada y enlace en navegación y pie. Los mensajes se guardan en Redis (`lrf:contacto`) vía `/api/contacto` cuando existen las variables `KV_*`; si además existen `RESEND_API_KEY` y `CONTACT_EMAIL_TO`, también se envían por correo a la propietaria vía Resend (reply-to = email del visitante). Sin ninguna de las dos vías configuradas, el endpoint responde 503 honesto.
- **Analítica de visitas:** Vercel Web Analytics (`@vercel/analytics`, `components/AnalyticsGate.tsx`) integrada en el layout pero **condicionada al consentimiento**: solo se carga si el visitante acepta la categoría «analíticas» del banner; si rechaza o no ha elegido, no se carga. Es medición anónima y agregada, sin cookies. **Paso pendiente en Vercel:** activar Analytics en el panel del proyecto (pestaña Analytics → Enable) para que empiece a recoger datos; hasta entonces no recoge nada. GA4 sigue preparado y desactivado sin ID.
- **Datos deportivos, límites y clave opcional:** Football Charts sin clave permite 25 peticiones/día por IP; con clave gratuita propia (`FOOTBALL_CHARTS_API_KEY`, registro en football-charts.com/developers) sube a 200/día. La atribución en Resultados/Bolsa nombra la fuente que realmente sirvió los datos. Nota verificada en diciembre de 2026: el plan gratuito de **API-Football solo cubre temporadas 2022-2024, no la actual**, así que no sirve para la clasificación en curso y no se usa (la variable `API_FOOTBALL_KEY` que pueda existir en Vercel ya no tiene efecto).
- **Suscripción premium «Ciudadano de Oro» preparada y DESACTIVADA (4,99 €/mes):** página `/premium` con comparativa gratis/Oro y FAQ, sección exclusiva `/camara-alta` (3 piezas originales; el cuerpo solo se sirve desde el servidor tras comprobar suscripción activa), votación exclusiva `oro-gran-decision` (resultado público en portada, votar exige premium comprobado en `/api/votos`), puntos dobles en `lib/puntos.ts`, estadísticas reales (posición/puntos/forma) y comodín en la quiniela, preguntas Oro con premio triple y recarga semanal de saldo en predicciones, liga privada e insignia dorada en ranking/comentarios/perfil, tarjeta dorada exclusiva, insignias Oro, sin anuncios para premium (`AdSlot` desaparece) y artículos anticipados 12 h (campos `visibleDesde`/`premiumHasta` en `lib/articles.ts`; los actuales siguen públicos). **Hoy nadie es premium y no se cobra nada:** sin claves de Stripe, `/api/premium/checkout` responde 503 honesto y el CTA es lista de espera real con consentimiento (`/api/premium/lista-espera` → `public.lista_espera_premium` y/o Redis `lrf:premium:lista-espera`). Modelo en `supabase/premium.sql`: `public.suscripciones` (lectura solo propia; escribe únicamente el webhook con service role), `public.lista_espera_premium` y vista pública mínima `public.ciudadanos_oro` (solo `user_id`). Stripe sin SDK, API REST en `lib/stripe.ts` (solo servidor): checkout de suscripción, webhook con verificación de firma HMAC en `/api/premium/webhook`. AdSense y GA4 siguen preparados y desactivados hasta tener identificadores reales.

## Activar Ciudadano de Oro en enero de 2027 (paso a paso)

La estructura está completa; faltan solo cuentas y claves de la propietaria:

1. **Dominio propio** conectado en Vercel y `NEXT_PUBLIC_SITE_URL` actualizado (también Supabase Site/Redirect URLs).
2. **SQL:** ejecutar `supabase/premium.sql` una vez en Supabase → SQL Editor (idempotente).
3. **Stripe:** crear la cuenta de Stripe a nombre de la propietaria (verificación de identidad y cuenta bancaria para recibir el dinero), crear el producto «Ciudadano de Oro» con **precio recurrente 4,99 €/mes** y copiar su `price_...`.
4. **Variables en Vercel** (nunca en Git): `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_PREMIUM`, `STRIPE_WEBHOOK_SECRET` y `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Settings → API). Redesplegar.
5. **Webhook en Stripe:** endpoint `https://tudominio.com/api/premium/webhook` con eventos `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted` e `invoice.payment_failed`; copiar el secreto de firma a `STRIPE_WEBHOOK_SECRET`.
6. **Prueba real:** suscribirse con una cuenta propia, comprobar que llega el webhook, que `public.suscripciones` queda `activa`, que la web muestra insignia dorada/Cámara Alta/sin anuncios, y cancelar para verificar que al fin de periodo vuelve a gratuito. Avisar a la lista de espera.
7. Tener en cuenta la comisión de Stripe por pago y la fiscalidad de los ingresos (consultar con gestoría). Sorteo mensual y encuesta de mejoras se anuncian como beneficios al activar: publicar bases del sorteo antes de celebrarlo.

## Rotación editorial (máximo 8 artículos, desde ya)

Decisión de Blanca (18 de diciembre de 2026): nunca más de **8 artículos visibles** a la vez y rotación **desde ya**, no desde enero. Cada 24 horas se sustituyen todos por piezas nuevas. Solo si un artículo **destaca claramente** como el más leído (contador real de `/api/articulos/vistas`: al menos 10 lecturas en el ciclo, al menos 5 más que el segundo y al menos un 50 % más; `destacadoSlug` en `lib/viewsStore.ts`) se mantiene **4 horas más** y la octava pieza entra programada a esa hora. Si hay empate en cabeza o la ventaja es pequeña, **cambian los 8**. Popularidad solo con lecturas reales; cada pieza nueva parte de cero (slug único con fecha).

**Mecanismo implementado (sin push diario):** tabla `public.articulos` en Supabase (`supabase/articulos-rotacion.sql`: slug, titulo, descripcion, categoria, tags, seccion_href/label, intro, secciones jsonb, publicado_en, expira_en, estado programado/publicado/archivado, premium_hasta, vistas_al_publicar; RLS de lectura pública solo de vigentes y escritura solo con service role). La web lee los vigentes en servidor con ISR de 5 minutos (`lib/articulosDb.ts`) en portada, `/articulos`, `/articulos/[slug]`, categorías y sitemap, con **fallback a los 8 estáticos** de `lib/articles.ts` si Supabase no responde, la tabla no existe o no hay vigentes. `scripts/rotacion-articulos.mjs` hace el cambio: lee vigentes y lecturas reales, decide el destacado con la regla de arriba, inserta 7 u 8 piezas nuevas, prorroga el destacado 4 h si lo hay y archiva el resto; con `--limpieza` archiva expirados y verifica que quedan 8. Los slugs retirados dejan de estar vigentes y responden 404 (los 6 retirados históricos siguen redirigiendo a `/articulos` en `next.config.ts`).

**Crons preparados (desactivados hasta activar):** diario 07:00 Europe/Madrid «Rotación artículos República» (genera 8 piezas originales sin datos inventados y ejecuta el script) y 11:00 «Rotación artículos: limpieza +4 h» (`--limpieza`). Para activarlos faltan dos pasos de la propietaria: 1) ejecutar `supabase/articulos-rotacion.sql` en Supabase → SQL Editor; 2) facilitar `SUPABASE_SERVICE_ROLE_KEY` solo al entorno seguro del cron (nunca en el repo ni en el cliente) junto a `SUPABASE_URL`. Después, primera rotación de prueba verificada en producción y activar ambos crons. Hasta entonces la web muestra los 8 estáticos y no se pierde nada.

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
app/                  Rutas (App Router): inicio (con El parte de hoy), secciones, /quiniela, /predicciones y /ranking (juegos con puntos), /resultados y /calendario (datos reales), /tarjeta (tarjeta de ciudadano), /contacto, /cuenta (cuentas Supabase), artículos editoriales (/articulos, /articulos/[slug], /articulos/categoria/[slug]), legal, 404, sitemap, robots, manifest.ts + icon-192/icon-512 (PWA), api/contacto, api/votos, api/articulos/vistas
components/           Header (con estado de sesión y menú «Más» en escritorio), Footer, Crest, VoteCard, VerdictSummary, Quiz, FanWar, DueloAficiones (duelo en directo), ParteRepublica (parte de hoy), TarjetaCiudadano (imagen compartible), CuentaAtras, InstalarApp (PWA), Quiniela, Predicciones, Ranking, ProfileCard (perfil sincronizado), AccountForm (cuentas Supabase), Comments (comentarios de artículos), MultiverseGenerator, Games, ArticleTracker, ArticleBrowser (buscador), ArticleCard, CategoryChips, TeamBadge, CookieConsent, AnalyticsGate (Vercel Analytics con consentimiento), AdSlot, ContactForm, SectionHero
lib/                  site.ts (config y SEO), premium.ts (Ciudadano de Oro: estado, multiplicador, insignia), stripe.ts + supabaseAdmin.ts (solo servidor: pagos y verificación premium), camaraAlta.ts + camaraAltaContenido.ts (metadatos públicos / cuerpo solo servidor), data.ts (trivia), articles.ts (editorial + taxonomía de categorías), polls.ts (votaciones), voteStore.ts (almacén de votos), viewsStore.ts (contador de lecturas), redis.ts (cliente Upstash compartido), football.ts (datos Football Charts, reserva TheSportsDB), datosJuego.ts (partidos/resultados para juegos), juegos.ts (reglas, puntos y niveles), puntos.ts (puntos de ciudadano y estado local/sincronizado), indice.ts (Índice República), teams.ts (42 equipos 2026/27), activity.ts (perfil e insignias locales), supabase.ts (cliente Supabase y sesión; null sin variables)
supabase/             quiniela-ranking-predicciones.sql, premium.sql y articulos-rotacion.sql (rotación editorial, máximo 8); ejecutar una vez en Supabase → SQL Editor
scripts/              rotacion-articulos.mjs (cambio diario de artículos vía Supabase, solo cron con service role)
public/               favicon.svg, ads.txt, sw.js (service worker PWA: solo estáticos propios), offline.html (la imagen OG 1200×630 y los iconos PNG se generan por código: app/opengraph-image.tsx, app/icon.tsx, app/apple-icon.tsx, app/icon-192, app/icon-512)
```

Stack: Next.js (App Router) + TypeScript + Tailwind CSS 4. Sin claves ni credenciales en el código.

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Para qué | Estado |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (canonical, sitemap, OG) | Poner el dominio real al desplegar |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | ID de editor AdSense (`ca-pub-…`) | Vacío = publicidad desactivada |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID de GA4 (`G-…`) | Vacío = analítica desactivada |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (alias `NEXT_PUBLIC_SUPABASE_ANON_KEY`) | Cuentas, perfil sincronizado y comentarios (Supabase, UE) | Sin ellas, cuentas/comentarios ocultos y el resto funciona. Valores en Supabase → Settings → API; ponerlos solo en Vercel |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor | Jamás en el frontend ni en Git |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (o `KV_REST_API_URL` / `KV_REST_API_TOKEN`) | Persistencia compartida permanente de votos | Sin ellas, votos en memoria del servidor; en Vercel se inyectan al conectar un Redis gratuito de Upstash |
| `FOOTBALL_CHARTS_API_KEY` | Clave gratuita opcional de Football Charts (200 peticiones/día en vez de 25 sin clave) | Vacío = sin clave, suficiente con la caché de 12 h. Registro gratuito en football-charts.com/developers; ponerla solo en Vercel, nunca en Git |
| `STRIPE_SECRET_KEY` + `STRIPE_PRICE_ID_PREMIUM` + `STRIPE_WEBHOOK_SECRET` | Suscripción Ciudadano de Oro 4,99 €/mes (Stripe) | Vacío = pagos desactivados y lista de espera; activar en enero según la guía de arriba. Solo servidor, nunca en Git |
| `SUPABASE_SERVICE_ROLE_KEY` | Webhook de Stripe escribe `public.suscripciones`; lista de espera | Solo servidor, jamás en el frontend ni en Git |
| `RESEND_API_KEY` + `CONTACT_EMAIL_TO` | Enviar los mensajes de contacto por correo (Resend) | Sin ellas, los mensajes solo se guardan en Redis. `CONTACT_EMAIL_FROM` opcional (defecto `onboarding@resend.dev`; para remitir desde dominio propio hay que verificarlo en Resend) |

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

## Activar la analítica de visitas (Vercel Web Analytics)

1. El código ya está integrado y respeta el consentimiento analítico del banner.
2. En el panel de Vercel del proyecto, pestaña **Analytics**, pulsa **Enable** (plan Hobby incluido). Sin este paso no se recoge ningún dato.
3. Las visitas de quienes rechacen las analíticas no se miden: es intencionado.

## Clasificación completa (Football Charts gratis)

Ya activa sin hacer nada: Football Charts da la tabla completa actual de Primera y Segunda sin clave (25 peticiones/día por IP; la web usa 12/día con caché de 12 horas). Opcional, para ampliar el límite a 200/día: regístrate gratis en [football-charts.com/developers](https://www.football-charts.com/developers), copia tu clave y ponla en Vercel como `FOOTBALL_CHARTS_API_KEY`, y redespliega. Nunca pongas la clave en el repo. (API-Football gratis no sirve: solo cubre temporadas 2022-2024, verificado en diciembre de 2026.)

## Activar el correo de contacto (Resend)

1. Cuenta gratuita en [resend.com](https://resend.com) y crea una API Key.
2. En Vercel → Settings → Environment Variables: `RESEND_API_KEY` (la clave) y `CONTACT_EMAIL_TO` (el correo destino de la propietaria). Redespliega.
3. Sin dominio verificado, Resend solo permite remitir desde `onboarding@resend.dev` y, en el plan gratuito sin verificar, puede limitar los destinatarios a tu propio correo de la cuenta. Al tener dominio propio, verifícalo en Resend y pon `CONTACT_EMAIL_FROM` con una dirección de ese dominio.

## Activar Google Analytics 4 y Search Console

1. Crea la propiedad GA4 y copia el ID `G-XXXXXXXXXX` a `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Solo medirá con consentimiento analítico.
2. En [Search Console](https://search.google.com/search-console) añade el dominio, verifica la propiedad (DNS o metaetiqueta) y envía `https://tudominio.com/sitemap.xml`.
3. Vincula GA4 con AdSense desde los paneles de Google cuando ambas cuentas existan.

## Seguridad

- Cabeceras: HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` (en `next.config.ts`).
- HTTPS: lo termina el hosting (Vercel/Netlify/etc. lo dan por defecto); HSTS ya va en cabeceras. No actives redirecciones que dejen el dominio inaccesible antes de tener certificado.
- Formulario de contacto con validación en cliente y servidor, honeypot antispam y rate limit básico en memoria; los mensajes se guardan en Redis (`lrf:contacto`, últimos 500) cuando existen las variables `KV_*`.
- `.env*` fuera de Git salvo `.env.example` sin secretos.

## Datos que debe aportar la propietaria

- Responsable legal publicado en `/privacidad` (nombre, NIF, domicilio y email de contacto facilitados por la propietaria).
- Dominio definitivo (para `NEXT_PUBLIC_SITE_URL`, canonical, sitemap y ads.txt).
- Cuenta e ID de AdSense tras la aprobación de Google; ID de GA4 si se quiere analítica.
- Proveedor de hosting y, en su caso, proyecto de Supabase para cuentas reales.
- Cuenta de Stripe de la propietaria y claves para activar Ciudadano de Oro en enero (precio 4,99 €/mes ya decidido; condiciones en `/terminos` y `/premium`).

## Estado de las 21 tareas

**Completadas en esta versión:** 1 Privacidad (con datos del responsable publicados), 2 Términos, 3 Secretos fuera del frontend, 4 HTTPS preparado (HSTS + CSP; certificado del hosting), 5 Cookies con consentimiento por categorías, 6 SEO (metadata, canonical, OG/Twitter, Schema.org), 7 Imagen al compartir 1200×630, 8 Favicon, 9 Sitemap y robots, 10 ALT descriptivos, 11 Imágenes optimizadas (PNG ligero + SVG; sin fotos pesadas), 12 Rendimiento (fuentes autoalojadas, JS mínimo, espacios de anuncio reservados anti-CLS), 13 Contraste AA, 14 Versión móvil responsive, 15 Página 404 propia, 16 Enlaces internos funcionales, 17 Validación de formularios cliente+servidor, 18 Antispam (honeypot + rate limit), 20 CTA principal claro («Jugar ahora»).

**Preparadas, pendientes de configuración:** 19 Analítica GA4 (falta ID), 21 AdSense (falta aprobación e ID; ads.txt con instrucciones, sin líneas inventadas).

**Necesitan intervención externa:** despliegue con dominio y HTTPS, datos legales del responsable, CMP certificada de Google para el EEE.

**Pendientes de aprobación de Google:** cuenta de AdSense y revisión del sitio; nadie puede garantizar la aprobación ni los ingresos.
