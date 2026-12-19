import {assets} from './assets.mjs'
import {now,mediaText} from './personal.mjs'
import {gallery,music,tracks} from './studio.mjs'
import fs from 'node:fs'
import Markdown from 'markdown-it'
import * as yaml from 'js-yaml'
import hljs from 'highlight.js'

const md = new Markdown({html:true,linkify:true,highlight:(code,lang)=>
  hljs.getLanguage(lang) ? hljs.highlight(code,{language:lang}).value : ''})
const esc = md.utils.escapeHtml
const read = path => fs.readFileSync(path,'utf8')
const write = (path,data) => fs.writeFileSync('dist/'+path,data)
fs.rmSync('dist',{recursive:true,force:true})
fs.cpSync('public','dist',{recursive:true})
const origin=new URL(process.env.SITE_URL||'https://rahulmysore23.github.io').origin
const {rewrite,sizes}=await assets()
const routes=[]
const pages = fs.readdirSync('content',{recursive:true}).filter(f=>f.endsWith('.md')).map(file=>{
  const [,meta,body] = read('content/'+file).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  return {...yaml.load(meta), body, url:'/'+file.slice(0,-3)+'/'}
})
const posts = pages.filter(p=>p.url.startsWith('/blogs/')).sort((a,b)=>new Date(b.date)-new Date(a.date))
const date = p => new Date(p.date instanceof Date ? p.date : String(p.date).slice(0,10)).toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric',timeZone:'UTC'})
const slug = s=>s.toLowerCase().replaceAll(' ','-')
const link = (url,title)=>`<a href="${url}">${esc(title)}</a>`
function render(url,title,html){
  fs.mkdirSync('dist'+url,{recursive:true})
  const nav = ['Blog','Projects','Music','Now'].map(name=>{
    const path='/'+(name==='Blog'?'blogs':slug(name))+'/'
    return `<a href="${path}" ${url.startsWith(path)?'aria-current="page"':''}>${name}</a>`
  }).join('')
  const is404=url==='/404/'
  if(!is404)routes.push(url)
  const blurb=url==='/'?'Rahul Mysore writes about Linux, Go, building scalable systems, music and life at startups.':html.match(/<p>([\s\S]*?)<\/p>/)?.[1]?.replace(/<[^>]*>/g,'').replace(/^— /,'').trim()
  const summary=blurb || (url==='/blogs/'?'Read Rahul Mysore’s notes on Linux, Go, development tools and startups.':title+' · Writing and projects by Rahul Mysore.')
  const description=esc((summary.length>160?summary.slice(0,155).replace(/\s+\S*$/,'')+'…':summary).replaceAll('&amp;','&'))
  const metadata=is404?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${origin+url}">
<meta name="description" content="${description}">
<meta property="og:title" content="${esc(title)} · rwxrahul">
<meta property="og:type" content="${url.startsWith('/blogs/')&&url!='/blogs/'?'article':'website'}">
<meta property="og:url" content="${origin+url}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/share.png">
<meta property="og:image:alt" content="Rahul Mysore — Code, music, and everything in between.">
<meta name="twitter:card" content="summary_large_image">`
  write(is404?'404.html':url+'index.html',read('layout.html').replace('@meta',()=>metadata).replace('@title',()=>esc(title)).replace('@nav',nav).replace('@main',()=>rewrite(html)))
}
const projects=JSON.parse(read('projects.json'))
const minutes=p=>Math.max(1,Math.ceil(p.body.trim().split(/\s+/).length/220))
function rows(list){
  return list.map(p=>`<a class="row" href="${p.url}"><time>${date(p)}</time><strong>${esc(p.title)}</strong><small>${minutes(p)} min read</small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg></a>`).join('')
}
function related(p){
  const topics=x=>new Set([...x.tags,...(x.categories||[])].map(slug))
  const current=topics(p)
  const ranked=posts.filter(other=>other!==p).map(other=>({
    other,score:[...topics(other)].reduce((n,t)=>n+(current.has(t)?(t==='tech'?1:5):0),0)
  })).sort((a,b)=>b.score-a.score)
  const matches=ranked.filter(x=>x.score>=5)
  const list=(matches.length?matches:ranked).slice(0,2).map(x=>x.other)
  return list.length?`<section class="related"><h2>${matches.length?'Related posts':'Keep reading'}</h2>${rows(list)}</section>`:''
}
function post(p){
  const tags=p.tags.map(t=>link('/tags/'+slug(t)+'/','#'+t)).join('')
  const tokens=md.parse(p.body,{})
  const toc=[]
  const ids=new Set()
  for(const [i,t] of tokens.entries()){
    if(t.type!=='heading_open') continue
    const title=tokens[i+1].content.replace(/[*_`]/g,'')
    const base=title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'section'
    let id=base
    for(let n=2;ids.has(id);n++) id=base+'-'+n
    ids.add(id)
    t.attrSet('id',id)
    if(t.tag==='h1') t.tag=tokens[i+2].tag='h2'
    toc.push(`<a href="#${id}" class="${t.tag}">${esc(title)}</a>`)
  }
  const body=md.renderer.render(tokens,md.options,{})
  return `<div class="reader">
  <article id="start"><a class="back" href="/blogs/">← All posts</a>
  <h1>${esc(p.title)}</h1><time>${date(p)} · ${minutes(p)} min read</time>
  <div class="tags">${tags}</div><div class="prose">${body}</div></article>
  <aside><details open><summary>On this page</summary><div class="timeline">${toc.join('')}</div></details>
  <progress max="100" value="0" aria-label="Article progress"></progress>
  <div class="remaining" data-minutes="${minutes(p)}"></div>
  <a class="back" href="#start">↑ Back to top</a></aside></div>${related(p)}`
}
render('/','Rahul Mysore',read('home.html'))
render('/blogs/','Blog','<h1><b>~/</b>Blog</h1>'+rows(posts))
for(const p of pages){
  if(posts.includes(p)) render(p.url,p.title,post(p))
  else if(p.url==='/now/'){render(p.url,p.title,now(p.body,md));p.body+=' '+mediaText}
  else if(p.url==='/music/'){
    render(p.url,p.title,music())
    p.body='Linkin Park Hybrid Theory '+tracks.flat().join(' ')
  }else if(p.url==='/projects/'){
    render(p.url,p.title,gallery(projects))
    p.body+=' '+projects.map(item=>item.name+' '+item.description).join(' ')
  }else render(p.url,p.title,`<article><h1>${esc(p.title)}</h1>${md.render(p.body)}</article>`)
}
for(const field of ['tags','categories']){
  const title=field==='tags'?'Tags':'Categories'
  const groups=Map.groupBy(posts.flatMap(p=>(p[field]||[]).map(t=>({t,p}))),x=>slug(x.t))
  const sorted=[...groups].sort(([a,x],[b,y])=>y.length-x.length||a.localeCompare(b))
  const bubbles=sorted.map(([name,items])=>{
    const url='/'+field+'/'+name+'/'
    const count=items.length
    const label=field==='tags'?'#'+items[0].t:name==='aboutme'?'About me':name.replaceAll('-',' ').replace(/^./,c=>c.toUpperCase())
    const total=count+(count===1?' post':' posts')
    render(url,label,`<section class="topic-list"><a class="back" href="/${field}/">← All ${field}</a>
      <h1>${esc(label)} <small>${total}</small></h1>${rows(items.map(x=>x.p))}</section>`)
    return `<a href="${url}" aria-label="${esc(label)}, ${total}">${esc(label)} <span>${count}</span></a>`
  }).join('')
  const tabs=['Tags','Categories'].map(t=>`<a href="/${t.toLowerCase()}/" ${title===t?'aria-current="page"':''}>${t}</a>`).join('')
  render('/'+field+'/',title,`<section class="topics">
    <a class="back" href="/blogs/">← All posts</a>
    <div class="topic-head"><h1>${title}<small>${groups.size}</small></h1><div class="switch">${tabs}</div></div>
    <div class="bubbles ${field==='categories'?'folders':''}">${bubbles}</div></section>`)
}
render('/404/','Page not found',`<section class="missing"><p class="prompt">$ cd <span id="missing-path">./unknown</span></p>
<h1>404<span> · </span>Page not found</h1><p>bash: cd: No such file or directory</p>
<div class="connect"><a href="/">← Home</a><a href="/blogs/">Read the blog →</a><button id="find-page">Search site</button></div></section>`)
write('index.json',JSON.stringify(pages))
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(path=>'<url><loc>'+esc(origin+path)+'</loc></url>').join('')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
const studio=sizes.get('/studio.png')
write('site.css',read('public/site.css').replaceAll('url(/studio.png)','url('+studio.src+')'))

const rss=`<rss version="2.0"><channel><title>rwxrahul</title><link>${origin}</link><description>Rahul Mysore’s blog</description>${posts.map(p=>`<item><title>${esc(p.title)}</title><link>${origin+p.url}</link><guid>${origin+p.url}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`
write('index.xml',rss)
write('blogs/index.xml',rss)

// Keep only artwork referenced by this build. Feeds also use original shelf files.
const files=fs.readdirSync('dist',{recursive:true})
const refs=new Set(files.filter(f=>/\.(html|css)$/.test(f)).flatMap(f=>
  [...read('dist/'+f).matchAll(/(?:href="|src="|data-image="|url\()\/([^")?#]+)/g)].map(m=>decodeURI(m[1]))))
for(const f of files){
  if(!/\.(png|webp|jpe?g|svg)$/i.test(f)||f.startsWith('shelf/')||['icon.svg','share.png'].includes(f)) continue
  if(!refs.has(f)) fs.unlinkSync('dist/'+f)
}
