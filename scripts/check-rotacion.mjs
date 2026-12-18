// Chequeo público sin secretos: producción debe mostrar máximo 8 artículos.
const site=(process.env.SITE_URL||'https://la-rep-blica-del-futbol.vercel.app').replace(/\/$/,'');
const [home,sitemap,views]=await Promise.all(['/','/sitemap.xml','/api/articulos/vistas'].map(async p=>{const r=await fetch(site+p);return {p,status:r.status,text:await r.text()}}));
const slugs=[...new Set([...sitemap.text.matchAll(/\/articulos\/([a-z0-9-]+)/g)].map(m=>m[1]).filter(s=>s!=='categoria'))];
console.log(JSON.stringify({site,status:Object.fromEntries([home,sitemap,views].map(x=>[x.p,x.status])),articulosSitemap:slugs.length,slugs},null,2));
if(home.status!==200||slugs.length>8)process.exit(1);
