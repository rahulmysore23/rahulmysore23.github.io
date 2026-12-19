import fs from 'node:fs'
const repos=fs.existsSync('repos.json')?JSON.parse(fs.readFileSync('repos.json','utf8')):null
function stats(p){
  const repo=repos?.data[p.links.GitHub?.split('/')[4].toLowerCase()]
  if(!repo)return ''
  return `<small class="stats" title="GitHub repository · Checked ${repos.checked}">★ ${repo.stars} ${repo.stars===1?'star':'stars'} · ${repo.forks} ${repo.forks===1?'fork':'forks'}</small>`
}
export const tracks=[
 ['Once Upon a Time','Vikram · Guitar instrumental','L8zIcmq7JBg'],
 ['In Loving Memory','Alter Bridge · Intro','3vsIfpn4_WY'],
 ['Kanulanu Thaake','Arijit Singh · Acoustic cover','_kxUEP23kdE'],
 ['Wither Away','Unravelers · SoundCloud','564906204'],
 ['Somewhere','Unravelers · SoundCloud','615150819']
]
export function music(){
 return `<section class="lab"><div class="eyebrow">~/music</div><h1>Off the clock<span>.</span></h1>
 <p class="lead">Three guitar covers and two tracks I made with a friend as Unravelers.</p>
 <div class="jukebox"><div><div id="player"><div class="record"><div class="vinyl"></div><div class="sleeve"><small>RAHUL MYSORE</small><strong>After<br>hours.</strong><small>VOL. 01 &nbsp; / &nbsp; 05 TRACKS</small></div></div></div><div id="source"><a href="https://www.youtube.com/@rahulmysore23">YouTube channel ↗</a></div></div>
 <div class="playlist">${tracks.map(([name,detail,id],i)=>`${i===0?'<h2>Side A · Covers</h2>':i===3?'<h2>Side B · Originals</h2>':''}
 <button data-id="${id}" aria-pressed="false"><small>0${i+1}</small><span>${name}<small>${detail}</small></span><i aria-hidden="true"></i></button>`).join('')}</div></div>
 <a class="lp" id="linkin-park" href="https://www.youtube.com/@LinkinPark"><img src="/stickers/hybrid.jpg" alt="Hybrid Theory album cover"><div><small>From my record shelf</small><h2>Linkin Park</h2><p>I’m a huge Linkin Park fan.</p></div><span>Listen on YouTube ↗</span></a>
 </section>`
}
import {illustration} from './project-art.mjs'
export function gallery(projects){
 return `<section class="portfolio">
 <div class="eyebrow">~/projects</div>
 <div class="gallery-top"><h1>Projects<span>.</span></h1>
 <div class="filters" role="group" aria-label="Filter projects">${['All','Tools','Web','Games'].map(c=>`<button aria-pressed="${c==='All'}">${c}</button>`).join('')}</div></div>
 <div class="tiles">${projects.map(p=>`<section data-category="${p.category}">
 <div class="project-cover">${illustration(p.art)}<button class="enlarge" data-image="/images/${p.screen.split('/images/').pop()}" aria-label="Preview ${p.name}" aria-haspopup="dialog">
 <svg class="expand" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7"/></svg></button></div>
 <h2>${p.name}</h2><small>${p.stack}</small>
 <p>${p.description}</p>
 ${p.award?`<strong>${p.award}</strong>`:''}
 <div class="project-links">${stats(p)}${Object.entries(p.links).map(([label,url])=>`<a href="${url}">${label} ↗</a>`).join('')}</div>
 </section>`).join('')}</div>
 <dialog class="detail" aria-labelledby="project-title">
 <div class="detail-head"><h2 id="project-title"></h2><button aria-label="Close preview">×</button></div>
 <img alt="">
 <div class="detail-foot"><div class="project-links"></div><div class="pager"><button aria-label="Previous project">←</button><output></output><button aria-label="Next project">→</button></div></div>
 </dialog></section>`
}
