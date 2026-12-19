globalThis.dailyLists=true;
for(const pre of document.querySelectorAll('article pre')){
  pre.tabIndex=0
  const box=document.createElement('div')
  box.className='snippet'
  const copy=document.createElement('button')
  copy.textContent='Copy'
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(pre.innerText)
      copy.textContent='Copied!'
    }catch{copy.textContent='Copy failed'}
    setTimeout(()=>copy.textContent='Copy',1600)
  }
  pre.replaceWith(box)
  box.append(copy,pre)
}
for(const button of document.querySelectorAll('.filters button')){
  button.onclick=()=>{
    for(const b of button.parentNode.children) b.setAttribute('aria-pressed',b===button)
    for(const card of document.querySelectorAll('[data-category]'))
      card.hidden=button.textContent!=='All' && card.dataset.category!==button.textContent
  }
}
const menu=document.querySelector('header')
function sizeMenu(){
  document.documentElement.style.setProperty('--menu-height',menu.offsetHeight+'px')
}
sizeMenu()
new ResizeObserver(sizeMenu).observe(menu)
const reader=document.querySelector('.reader')
if(reader){
  const toc=reader.querySelector('details')
  const mobile=matchMedia('(max-width:900px)')
  const layout=()=>toc.open=!mobile.matches
  layout()
  mobile.addEventListener('change',layout)
  const links=[...toc.querySelectorAll('a')]
  const headings=links.map(a=>document.getElementById(a.hash.slice(1)))
  const bar=reader.querySelector('progress')
  const remaining=reader.querySelector('.remaining')
  const article=reader.querySelector('article')
  const timeline=toc.querySelector('.timeline')
  let active
  const bookmark='rwx:reading:'+location.pathname
  const offset=()=>menu.offsetHeight+(mobile.matches ? 75 : 0)
  function remember(){
    const rect=article.getBoundingClientRect()
    const fraction=(offset()-rect.top)/rect.height
    try{
      if(rect.bottom<=innerHeight+1||scrollY<120)localStorage.removeItem(bookmark)
      else if(fraction>0&&fraction<1)localStorage.setItem(bookmark,String(fraction))
    }catch{}
  }
  addEventListener('pagehide',remember)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
  window.addEventListener('load',async()=>{
    await document.fonts.ready
    if(location.hash||scrollY>0)return
    try{
      const y=Number(localStorage.getItem(bookmark))
      if(y>0&&y<1){
        const rect=article.getBoundingClientRect()
        window.scrollTo(0,rect.top+y*rect.height-offset())
      }
    }catch{}
  },{once:true})
  function update(){
    const rect=article.getBoundingClientRect()
    const finished=rect.bottom<=innerHeight+1
    const covered=offset()
    const ratio=finished?1:Math.max(0,(covered-rect.top)/Math.max(1,rect.height-innerHeight+covered))
    const percent=Math.floor(100*ratio)
    bar.value=percent
    remaining.textContent=finished?'100% · Finished':percent+'% · '+Math.ceil((1-ratio)*Number(remaining.dataset.minutes))+' min left'
    const current=finished?links.at(-1):links[headings.findLastIndex(h=>h.getBoundingClientRect().top<=Math.max(covered+58,innerHeight*.23))]
    if(current===active) return
    active?.removeAttribute('aria-current')
    active=current
    if(!active) return
    active.setAttribute('aria-current','location')
    if(!mobile.matches) timeline.scrollTop=active.offsetTop-timeline.clientHeight/2
  }
  for(const event of ['scroll','resize','load','hashchange']) addEventListener(event,update,{passive:true})
  new ResizeObserver(update).observe(article)
  toc.addEventListener('click',e=>{
    if(mobile.matches && e.target.closest('a')) toc.open=false
  })
  update()
}
let audio
for(const track of document.querySelectorAll('.playlist button')){
  track.onclick=()=>{
    const id=track.dataset.id
    const video=!/^\d+$/.test(id)
    const url=video?'https://www.youtube.com/watch?v='+id:'https://api.soundcloud.com/tracks/'+id
    const player=document.querySelector('#player')
    const source=document.querySelector('#source')
    const frame=document.createElement('iframe')
    frame.title=track.querySelector('span').firstChild.textContent
    frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
    frame.src=video?'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1':'https://w.soundcloud.com/player/?auto_play=true&visual=true&url='+encodeURIComponent(url)
    player.replaceChildren(frame)
    const link=document.createElement('a')
    link.href=video?url:'https://w.soundcloud.com/player/?url='+encodeURIComponent(url)
    link.textContent='Open in '+(video?'YouTube':'SoundCloud')+' ↗'
    const close=document.createElement('button')
    close.textContent='Stop ×'
    close.onclick=()=>{
      player.replaceChildren(sleeve)
      source.replaceChildren(channel)
      track.setAttribute('aria-pressed',false)
      track.focus()
    }
    source.replaceChildren(link,close)
    for(const other of document.querySelectorAll('.playlist button')) other.setAttribute('aria-pressed',track===other)
    player.scrollIntoView({block:'nearest'})
  }
}
const sleeve=document.querySelector('.record')
const channel=document.querySelector('#source a')

// The static content stays visible if the live service can't be reached.
const siteRoot=new URL('./',document.currentScript.src)
for(const [id,endpoint] of [['anime','anime'],['films','movies']]){
  const section=document.querySelector('.activity #'+id)
  if(!section)continue
  const list=section.querySelector('.posters')
  const stamp=section.querySelector('.stamp')
  const daily=globalThis.dailyLists
  const feedUrl=daily ? 'https://raw.githubusercontent.com/rahulmysore23/rahulmysore23.github.io/media-cache/'+endpoint+'.json' : new URL('api/'+endpoint,siteRoot)
  let last='',busy=false,checked=stamp.textContent
  const element=(tag,text)=>{
    const el=document.createElement(tag)
    el.textContent=text||''
    return el
  }
  function card(item){
    const a=element('a')
    a.href=item.url
    const art=element('div')
    if(item.image){
      const img=element('img')
      img.alt=''
      img.src=new URL(item.image.replace(/^\//,''),siteRoot)
      img.onerror=()=>img.replaceWith(document.createTextNode(item.title))
      art.append(img)
    }else art.textContent=item.title
    if(item.rating)art.append(element('b','★ '+Number(item.rating)+'/5'))
    const detail=id==='anime'?'Episode '+item.watched+(item.total?' of '+item.total:''):
      new Date(item.watched+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
    a.append(art,element('strong',item.title),element('small',detail))
    if(item.total){
      const progress=element('progress')
      progress.max=item.total
      progress.value=item.watched
      progress.setAttribute('aria-label','Episode progress')
      a.append(progress)
    }
    return a
  }
  async function refresh(){
    if(busy || document.hidden)return
    busy=true
    try{
      const response=await fetch(feedUrl,{cache:'no-store',signal:AbortSignal.timeout(15000)})
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.stale||!data.checked)throw Error()
      const key=JSON.stringify(data.items)
      if(key!==last){
        list.replaceChildren(...data.items.map(card))
        if(!data.items.length)list.append(element('p','Nothing on my list right now.'))
        last=key
      }
      if(daily){
        checked='Checked '+new Date(data.checked).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
        stamp.textContent=checked+' · Updates daily'
        return
      }
      checked='Checked '+new Date(data.checked).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
      stamp.textContent=checked+' · Refreshes every minute'
    }catch{stamp.textContent=checked+' · Showing saved data.'}
    finally{busy=false}
  }
  refresh()
  setInterval(refresh,daily?3600000:60000)
  document.addEventListener('visibilitychange',refresh)
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const instrument=document.querySelector('.instrument')

function setupWave(root){
  root.hidden=false
  const surface=root.querySelector('.strings')
  const canvas=surface.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  const sound=root.querySelector('.sound')
  const motion=root.querySelector('.motion')
  const notes=['D','F','G','A','C','D','F','G','A','C','D','F','G','A','C']
  const intervals=[0,3,5,7,10,12,15,17,19,22,24,27,29,31,34]
  let width,height,frame,gradient,phase=0,last=0
  let paused=reduced.matches,visible=true,hover=-1,held=-1
  const pulses=[]
  const keys=notes.map((name,index)=>{
    const button=document.createElement('button')
    button.setAttribute('aria-label','Play '+name+(3+Math.floor((intervals[index]+2)/12)))
    button.onclick=e=>{if(e.detail===0)play(index)}
    surface.append(button)
    return button
  })
  function play(index){
    pulses.push({index,time:performance.now()})
    if(pulses.length>16)pulses.shift()
    request()
    if(sound.getAttribute('aria-pressed')==='false'||!window.AudioContext)return
    audio ||= new AudioContext()
    if(audio.state==='suspended')audio.resume()
    const now=audio.currentTime
    const hz=146.832*Math.pow(2,intervals[index]/12)
    for(const [partial,strength] of [[1,.095],[2,.02],[3,.008]]){
      const tone=audio.createOscillator(),gain=audio.createGain()
      tone.frequency.value=hz*partial
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(strength,now+.012)
      gain.gain.exponentialRampToValueAtTime(.0001,now+1.6/partial)
      tone.connect(gain).connect(audio.destination)
      tone.start(now)
      tone.stop(now+1.65/partial)
    }
  }
  function pointer(e){
    const box=surface.getBoundingClientRect()
    const index=Math.min(keys.length-1,Math.max(0,Math.floor(keys.length*(e.clientX-box.left)/box.width)))
    hover=index
    if(held>=0&&held!==index){held=index;play(index)}
    request()
  }
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    surface.setPointerCapture(e.pointerId)
    pointer(e);held=hover;play(held)
  }
  surface.onpointermove=e=>{if(e.isPrimary)pointer(e)}
  surface.onlostpointercapture=surface.onpointerleave=()=>{held=hover=-1;request()}
  sound.onclick=()=>sound.setAttribute('aria-pressed',sound.getAttribute('aria-pressed')!=='true')
  function toggle(value){
    paused=value
    motion.setAttribute('aria-label',paused?'Animate wave':'Pause wave')
    motion.querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8z':'M8 5v14m8-14v14')
    request()
  }
  motion.onclick=()=>toggle(!paused)
  reduced.addEventListener('change',()=>toggle(reduced.matches))
  function request(){
    if(!frame&&visible&&width)frame=requestAnimationFrame(draw)
  }
  function draw(time){
    frame=0
    if(!paused)phase+=Math.min(50,time-last)*.00065
    last=time
    ctx.clearRect(0,0,width,height)
    ctx.strokeStyle=gradient
    const center=i=>(i+.5)/notes.length
    const envelope=x=>Math.sin(Math.PI*x)**.65
    const age=p=>(time-p.time)/1050
    while(pulses.length&&age(pulses[0])>=1)pulses.shift()
    const amp=Math.min(83,height*.39)
    for(let j=0;j<16;j++){
      const k=j/15
      ctx.beginPath()
      ctx.globalAlpha=.32+.34*k
      for(let px=0;px<=width;px+=3){
        const x=px/width
        let wave=envelope(x)*(.64*Math.sin(13*x+phase+4*k)+.36*Math.sin(23*x-phase*1.5-3*k))
        if(hover>=0)wave+=.21*Math.cos(4*k)*Math.exp(-200*(x-center(hover))**2)
        for(const pulse of pulses){
          const d=Math.abs(x-center(pulse.index)),t=age(pulse)
          wave+=.52*(1-t)*Math.sin(6*k+35*d-9*t)*Math.exp(-155*(d-.26*t)**2)
        }
        ctx.lineTo(px,height/2+amp*wave)
      }
      ctx.stroke()
    }
    ctx.textAlign='center'
    ctx.font='14px Jet,monospace'
    ctx.fillStyle=noteColor
    for(const pulse of pulses){
      const t=age(pulse)
      ctx.globalAlpha=1-t
      ctx.fillText(notes[pulse.index],width*center(pulse.index),height*(.48-.32*t))
    }
    if(!paused||pulses.length)request()
  }
  let noteColor
  function resizeWave(){
    width=surface.clientWidth;height=surface.clientHeight
    const ratio=Math.min(2,devicePixelRatio)
    canvas.width=width*ratio;canvas.height=height*ratio
    ctx.scale(ratio,ratio)
    gradient=ctx.createLinearGradient(0,0,width,0)
    const light=document.documentElement.dataset.theme==='latte'
    noteColor=light?'#36394f':'#cdd6f4'
    const colors=light?['#087e8b','#1556bb','#7022bc','#bc3687','#99400c']:['#89dceb','#89b4fa','#cba6f7','#f5c2e7','#fab387']
    colors.forEach((color,i)=>gradient.addColorStop(i/4,color))
    request()
  }
  new ResizeObserver(resizeWave).observe(surface)
  window.addEventListener("themechange",resizeWave)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(surface)
  toggle(paused)
}

const interests=document.querySelector('.interests')
if(interests){
  interests.hidden=false
  const shelf=interests.querySelector('.stickers')
  const pick=document.querySelector('#pick')
  let selected='Tap a sticker'
  let waveReady=false
  function shuffle(chosen){
    const items=Array.from(shelf.children)
    const focused=document.activeElement
    items.forEach(item=>item.getAnimations().forEach(anim=>anim.finish()))
    const before=new Map(items.map(item=>[item,item.getBoundingClientRect()]))
    // A single permutation cycle guarantees every sticker changes position.
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*i)
      ;[items[i],items[j]]=[items[j],items[i]]
    }
    shelf.append(...items)
    if(shelf.contains(focused)) focused.focus({preventScroll:true})
    selected=chosen?.dataset.label||'Shuffled!'
    pick.textContent=selected
    if(reduced.matches)return
    for(const item of items){
      const start=before.get(item),end=item.getBoundingClientRect()
      const x=start.left-end.left,y=start.top-end.top
      item.animate([
        {translate:x+'px '+y+'px'},
        {translate:x*.47+'px '+(y*.47-24-Math.random()*30)+'px',rotate:(x>0?15:-15)+'deg'},
        {translate:'0px 0px',rotate:'0deg'}
      ],{duration:540,easing:'cubic-bezier(.22,.75,.26,1)'})
    }
  }
  for(const item of shelf.children){
    item.onclick=()=>shuffle(item)
    item.onpointerenter=item.onfocus=()=>pick.textContent=item.dataset.label
    item.onblur=()=>pick.textContent=selected
  }
  shelf.onpointerleave=()=>pick.textContent=selected
  document.querySelector('#shuffle').onclick=()=>shuffle()
  document.querySelector('#mode').onclick=()=>{
    interests.hidden=true
    instrument.hidden=false
    if(!waveReady){setupWave(instrument);waveReady=true}
    instrument.querySelector('.strings button').focus({preventScroll:true})
  }
  document.querySelector('#back-to-stickers').onclick=()=>{
    instrument.hidden=true
    interests.hidden=false
    document.querySelector('#mode').focus({preventScroll:true})
  }
}
const detail=document.querySelector('.detail')
if(detail){
  const tiles=[...document.querySelectorAll('.tiles section')]
  let current
  function preview(tile){
    current=tile
    const visible=tiles.filter(t=>!t.hidden)
    const name=tile.querySelector('h2').textContent
    detail.querySelector('h2').textContent=name
    const img=detail.querySelector('img')
    img.alt=name+' project screenshot or diagram'
    img.src=tile.querySelector('.enlarge').dataset.image
    detail.querySelector('output').textContent=(visible.indexOf(tile)+1)+' / '+visible.length
    detail.querySelector('.project-links').replaceWith(tile.querySelector('.project-links').cloneNode(true))
    if(!detail.open)detail.showModal()
  }
  function step(delta){
    const visible=tiles.filter(t=>!t.hidden)
    preview(visible[(visible.indexOf(current)+delta+visible.length)%visible.length])
  }
  for(const tile of tiles)tile.querySelector('button').onclick=()=>preview(tile)
  detail.querySelector('.detail-head button').onclick=()=>detail.close()
  detail.onclick=e=>{if(e.target===detail)detail.close()}
  detail.querySelectorAll('.pager button').forEach((button,i)=>button.onclick=()=>step(i?1:-1))
  detail.onkeydown=e=>{
    if(e.key==='ArrowLeft')step(-1)
    if(e.key==='ArrowRight')step(1)
  }
}
