const fs = require('node:fs')
const path = require('node:path')
const createViews=require('./views.js')
const catalogue=require('./menu.js')
const views=createViews(catalogue,{lang:0,cart:{}})
const out=path.join(__dirname,'dist')
const base=new URL(process.env.SITE_URL||'http://localhost:8080/')
if(!['http:','https:'].includes(base.protocol)||base.search||base.hash)throw Error('SITE_URL should be an HTTP(S) site root')
if(!base.pathname.endsWith('/'))base.pathname+='/'
fs.mkdirSync(out,{recursive:true})
function write(name,text){
  fs.writeFileSync(path.join(__dirname,name),text)
  fs.writeFileSync(path.join(out,name),text)
}
for(const slug of views.pages){
  const v=views.render(slug)
  write(slug+'.html',`<!doctype html>
<html lang="uz-Latn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#f8f4e9">
  <meta name="description" content="${v.description}">
  <title>${v.title}</title>
  <link rel="icon" href="assets/mark.svg">
  <style media="(prefers-reduced-motion:no-preference)">@view-transition{navigation:auto}</style>
  <script src="theme.js"></script>
  <link rel="stylesheet" href="style.css">
  <script defer src="menu.js"></script>
  <script defer src="views.js"></script>
  <script defer src="app.js"></script>
</head>
<body data-page="${slug}">
  <header><div class="wrap">${v.header}</div></header>
  <main class="wrap">${v.main}</main>
  <footer><div class="wrap">${v.footer}</div></footer>
  <aside aria-live="polite"></aside>
  <dialog aria-labelledby="panel-title"><div id="panel"></div></dialog>
</body>
</html>
`)
}
const addresses=views.pages.map(slug=>new URL(slug+'.html',base).href.replaceAll('&','&amp;'))
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')}
</urlset>
`)
for(const name of ['style.css','theme.js','views.js','menu.js','app.js','assets','fonts']){
  fs.cpSync(path.join(__dirname,name),path.join(out,name),{recursive:true})
}
console.log('AYVON',views.pages.length,'pages',base.href,'→',out)
