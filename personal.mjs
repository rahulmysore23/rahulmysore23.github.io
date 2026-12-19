import fs from 'node:fs'
const load=name=>JSON.parse(fs.readFileSync(name+'.json','utf8'))
const anime=load('anime'), movies=load('movies')
const books=[
 ['9780804139298','Zero to One','Peter Thiel with Blake Masters'],
 ['9781119387503','Inspired','Marty Cagan'],
 ['9780199754410','The Difficulty of Being Good','Gurcharan Das']
]
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
function shelf(feed,isAnime,esc){
 const name=isAnime?'MyAnimeList':'Letterboxd'
 const url=isAnime?'https://myanimelist.net/animelist/Pre5ence?status=1':'https://letterboxd.com/rahulmysore23/'
 return `<section class="collection" id="${isAnime?'anime':'films'}">
 <div class="heading"><h2>${isAnime?'Anime I’m watching':'Films I’ve watched recently'}</h2><a href="${url}">${name} ↗</a></div>
 <div class="posters">${feed.items.map(item=>{
   const rating=item.rating?`<b>★ ${Number(item.rating)}/5</b>`:''
   const detail=isAnime?`Episode ${item.watched}${item.total?' of '+item.total:''}`:date(item.watched)
   return `<a href="${esc(item.url)}">
   <div>${item.image?`<img src="${esc(item.image)}" alt="">`:esc(item.title)}${rating}</div>
   <strong>${esc(item.title)}</strong><small>${detail}</small>
   ${isAnime&&item.total?`<progress aria-label="Episode progress" value="${item.watched}" max="${item.total}"></progress>`:''}</a>`
 }).join('')||'<p>Nothing on my list right now.</p>'}</div>
 <small class="stamp">Updated ${date(feed.updated)}</small></section>`
}
export function now(body,md){
 return `<div class="lab activity"><div class="eyebrow">~/now</div><h1>Life lately<span>.</span></h1>
 <div class="lead">${md.render(body)}</div>
 <div class="jump"><a href="#anime">Anime ↓</a><a href="#films">Films ↓</a><a href="#reading">Books ↓</a></div>
 ${shelf(anime,true,md.utils.escapeHtml)}${shelf(movies,false,md.utils.escapeHtml)}
 <section class="collection" id="reading"><h2>Books I’m reading right now</h2>
 <div class="reading">${books.map(([id,title,author])=>`<a href="https://openlibrary.org/isbn/${id}"><img src="/shelf/${id}.jpg" loading="lazy" alt=""><div><strong>${title}</strong><small>${author}</small></div></a>`).join('')}</div></section>
 <div class="jam"><p>What should I watch or read next?</p><a href="mailto:rahulmysore23@gmail.com">Send a recommendation ↗</a></div></div>`
}
export const mediaText=[...anime.items,...movies.items].map(i=>i.title).concat(books.flat()).join(' ')
