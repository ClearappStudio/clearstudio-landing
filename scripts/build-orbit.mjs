import {cpSync,mkdirSync,rmSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {catalogs,sections,rooms,showPath} from '../orbit/catalogue.mjs'
import {guides} from '../orbit/prisma-help.mjs'
const live=(process.env.CF_PAGES_BRANCH||process.env.GITHUB_REF_NAME)==='main'
const origin='https://clearstudio.app'
const write=(file,data)=>writeFileSync('dist/'+file,data)
const read=file=>readFileSync(file,'utf8')
rmSync('dist',{recursive:true,force:true})
cpSync('orbit','dist',{recursive:true})
// Keep asset URLs rooted without changing local SVG fragment references.
for(const f of readdirSync('dist').filter(f=>f.endsWith('.mjs')))
 write(f,read('orbit/'+f).replace(/(["'(])(work|art)\//g,'$1/$2/'))
const shell=read('orbit/index.html').replace(/(src|href)="([^"#?/:][^":]*?)"/g,'$1="/$2"')
const pages=new Map(),urls=[]
function add(path,title,description,image='art/tide.webp',lang='en',body=''){
 pages.set(path,{title,description,image,lang,body})
}
add('','Clear Studio — Ideas for a clearer digital life','Independent software, design, digital art and writing from Madrid.')
const intros=['Explore iPad apps, a book, a mail system and a digital exhibition.','Experiments in colour, attention and interface design.','Read short introductions or full essays about the ideas behind our work.','Clear Studio is an independent studio founded in Madrid by Francisco Olmedo.']
sections.forEach((name,i)=>{
 const path=name.toLowerCase()
 add(path,name,intros[i])
 for(const p of catalogs[i])add(path+'/'+p.id,p.name,p.body||'An exhibition of eight digital works about light and space.',({prisma:'work/prisma-01.webp',daylight:'work/day-en-v2.webp',book:'work/book.webp',gallery:'work/arrival.webp'})[p.image])
})
add(showPath,'Rooms of Light','Visit eight rooms of a digital exhibition.','work/arrival.webp')
for(const r of rooms)add(showPath+'/'+r.id,r.name+' · Rooms of Light',r.alt||'A work from the Rooms of Light exhibition.','work/'+r.id+'.webp')
add(showPath+'/digital-edition','Rooms of Light · Digital Edition','Explore the collection and individual digital editions.','work/arrival.webp')
for(const app of ['prisma','daylight'])for(const page of ['support','privacy'])for(const lang of ['','es','en']){
 const es=lang==='es',name=app==='prisma'?'PRISMA':'Daylight'
 const title=name+' · '+(page==='support'?(es?'Soporte':'Support'):(es?'Privacidad':'Privacy'))
 let body,description
 if(app==='prisma'){
  const doc=guides[page+'-'+(lang||'en')]
  description=doc.intro
  body=doc.date+doc.topics.map(([h,p])=>'<h2>'+h+'</h2>'+p).join('')
 }else{
  body=read('src/pages/Daylight-'+page+'-'+(lang||'en')+'.html')
  body=body.replace(/<script[^]*?<\/script>/g,'').replace(/<img[^>]*>/g,'')
  description=title+' · iPad'
 }
 add('projects/'+app+'/'+page+(lang?'/'+lang:''),title,description,app==='prisma'?'work/prisma-01.webp':'work/day-en-v2.webp',lang||'en',body)
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const nav=[...pages].filter(([p])=>!p.endsWith('/en')).map(([p,v])=>'<li><a href="/'+(p?p+'/':'')+'">'+esc(v.title)+'</a></li>').join('')
for(const [path,{title,description,image,lang,body}] of pages){
 const folder=path?path+'/':'',url=origin+'/'+folder.replace(/\/en\/$/,'/')
 if(!path.endsWith('/en'))urls.push(url)
 const heading=esc(title+(path?' — Clear Studio':''))
 const meta=`<title>${heading}</title>
  <link rel="canonical" href="${url}">
  <meta name="description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${heading}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/${image}">
  <meta name="twitter:card" content="summary_large_image">`
 const fallback=`<noscript><style>#universe{display:none}html,body{height:auto;overflow:auto;touch-action:auto}body{display:block;background:white;color:#142136;padding:5%;font:18px/1.6 sans-serif}article{max-width:65ch;margin:auto}article a{text-decoration:underline}</style><article lang="${lang}"><h1>${esc(title)}</h1><p>${esc(description)}</p>${body}<ul>${nav}</ul></article></noscript>`
 mkdirSync('dist/'+folder,{recursive:true})
 write(folder+'index.html',shell.replace(/<meta name="description"[^]*?<\/title>/,()=>meta).replace(/<noscript>[^]*?<\/noscript>/,()=>fallback).replace('noindex,nofollow',live?'index,follow':'noindex,nofollow'))
}
for(const p of ['guide','projects/clear-mail/guide']){
 mkdirSync('dist/'+p,{recursive:true})
 write(p+'/index.html',read('public/'+p+'/index.html').replace('/favicon.svg','/art/clear.svg').replace(/<link rel="shortcut icon".*>/,''))
}
write('_redirects',[
 ['/apps','/projects/'],['/projects/clear-projects','/projects/'],['/projects/wallpapers','/projects/digital-art-gallery/'],
 ['/clear-mail-preview','/projects/clear-mail/'],['/prisma','/projects/prisma/'],['/prisma/*','/projects/prisma/:splat'],
 ...['privacy','support'].flatMap(p=>['/projects/prisma/','/prisma/'].map(root=>[root+p+'.html','/projects/prisma/'+p+'/'])),
 ...rooms.map(r=>['/'+showPath+'/'+r.id+'/digital-edition','/'+showPath+'/digital-edition/'])
].map(([a,b])=>a+' '+b+' 301').join('\n')+'\n')
write('404.html','<!doctype html><meta name="viewport" content="width=device-width"><title>Page not found · Clear Studio</title><main style="margin:15%;font:24px Georgia;color:#142136">Page not found. <a href="/">Return to Clear Studio →</a></main>')
write('robots.txt',live?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
write('_headers','/*\n'+(live?'':'  X-Robots-Tag: noindex, nofollow\n')+'  Cache-Control: no-cache\n  X-Content-Type-Options: nosniff\n/*.mjs\n  Content-Type: text/javascript; charset=utf-8\n/art/*\n  Cache-Control: public, max-age=86400\n/work/*\n  Cache-Control: public, max-age=86400\n')
