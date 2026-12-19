;(()=>{
  const $=selector=>document.querySelector(selector)
  const root=new URL('./',document.currentScript.src)
  const url=path=>new URL(path,root).href
  const menu=$('#menu-toggle'),nav=$('#navigation')
  const palette=$('#palette'),query=$('#palette input'),results=$('#results')
  const terminal=$('#terminal'),output=$('#console'),command=$('#command')
  const pages={home:'',blogs:'blogs/',projects:'projects/',music:'music/',now:'now/',tags:'tags/',categories:'categories/'}
  const social={GitHub:'https://github.com/rahulmysore23',LinkedIn:'https://linkedin.com/in/rahulmysore23',Email:'mailto:rahulmysore23@gmail.com',Letterboxd:'https://letterboxd.com/rahulmysore23/',MyAnimeList:'https://myanimelist.net/profile/Pre5ence',YouTube:'https://www.youtube.com/@rahulmysore23'}
  const closeMenu=()=>menu.setAttribute('aria-expanded','false')
  menu.onclick=()=>{
    const opening=menu.getAttribute('aria-expanded')!=='true'
    menu.setAttribute('aria-expanded',opening)
    if(opening)nav.querySelector('a').focus()
  }
  document.addEventListener('click',e=>{if(!e.target.closest('#menu-toggle'))closeMenu()})
  document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeMenu()})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
    if($('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]')||e.altKey)return
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'){
      e.preventDefault();openSearch()
    }else if(e.key==='\x60'&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();openTerminal()
    }
  })
  for(const modal of [terminal,palette]){
    modal.onclick=e=>{if(e.target===modal)modal.close()}
  }
  if(/Mac|iPhone|iPad/.test(navigator.platform))$('#search kbd').textContent='⌘ K'
  let entries=[],active=0,loaded=false
  const actions=[
    {title:'Open terminal',action:()=>openTerminal(),kind:'Command'},
    ...Object.entries(pages).map(([name,path])=>({title:name==='blogs'?'Blog':name[0].toUpperCase()+name.slice(1),url:url(path),kind:'Page'})),
    ...Object.entries(social).map(([title,url])=>({title,url,kind:'Connect ↗'}))
  ]
  function render(){
    const q=query.value.trim().toLowerCase()
    const matches=[...actions,...entries].map(item=>{
      const title=item.title.toLowerCase()
      const score=title.startsWith(q)?3:title.includes(q)?2:item.body?.toLowerCase().includes(q)?1:0
      return {item,score}
    }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
    results.replaceChildren()
    for(const {item} of matches){
      const row=document.createElement(item.url?'a':'button')
      if(item.url)row.href=item.url
      row.textContent=item.title
      const hint=document.createElement('small')
      hint.textContent=item.kind
      row.append(hint)
      row.onclick=()=>{palette.close();item.action?.()}
      results.append(row)
    }
    if(!matches.length)results.textContent=loaded?'No results':'Post search unavailable'
    active=0
    results.scrollTop=0
    results.firstElementChild?.classList.add('highlight')
  }
  async function openSearch(){
    closeMenu()
    palette.showModal()
    query.value=''
    query.focus()
    render()
    if(loaded)return
    try{
      const data=await (await fetch(url('index.json'))).json()
      entries=data.filter(p=>p.url.includes('/blogs/')).map(p=>({...p,kind:'Post',body:[p.body,...p.tags].join(' ')}))
      for(const page of data){
        const action=actions.find(item=>item.url===new URL(page.url,location.origin).href)
        if(action)action.body=page.body
      }
      loaded=true
      if(palette.open)render()
    }catch{ /* Local shortcuts still work offline. */ }
  }
  $('#search').onclick=openSearch
  if($('#find-page')){
    $('#find-page').onclick=openSearch
    $('#missing-path').textContent=location.pathname
  }
  query.oninput=render
  query.onkeydown=e=>{
    const items=results.children
    if(e.key==='Enter'){e.preventDefault();items[active]?.click();return}
    if(!items.length||!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    items[active].classList.remove('highlight')
    active=(active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
    items[active].classList.add('highlight')
    items[active].scrollIntoView({block:'nearest'})
  }
  const history=[]
  let cursor=0
  function line(text,style=''){
    const el=document.createElement('div')
    el.textContent=text
    el.className=style
    output.append(el)
    output.scrollTop=output.scrollHeight
    return el
  }
  function openTerminal(){
    closeMenu()
    terminal.showModal()
    if(!output.childElementCount)line('Welcome to rwxrahul. Type help to explore.')
    command.focus()
  }
  $('.term-bar button').onclick=()=>terminal.close()
  if($('#whoami'))$('#whoami').onclick=()=>{openTerminal();run('whoami')}
  function run(raw){
    const [name,arg='']=raw.toLowerCase().split(/\s+/)
    line('~ $ '+raw,'typed')
    switch(name){
      case 'help':line('whoami · neofetch · ls · cd <page> · links · clear · exit');break
      case 'whoami':line('Rahul Mysore — software engineer, Linux tinkerer, and guitarist.');break
      case 'neofetch':line('  >_   rwxrahul\n       Theme    Catppuccin Mocha\n       Stack    Go, Linux, Kubernetes\n       Music    Linkin Park');break
      case 'ls':
      case 'links':{
        const local=name==='ls'
        for(const [key,path] of Object.entries(local?pages:social)){
          const a=document.createElement('a')
          a.textContent=key+(local?'/':' ↗')
          a.href=local?url(path):path
          line('').append(a)
        }
        break
      }
      case 'cd':{
        const key=arg.replace(/^\.\//,'').replace(/^\/+|\/+$/g,'')||'home'
        const dest=key==='blog'?'blogs':key==='~'?'home':key
        if(Object.hasOwn(pages,dest))location.assign(url(pages[dest]))
        else line('Unknown page. Try ls.')
        break
      }
      case 'exit':terminal.close();break
      case 'clear':output.replaceChildren();break
      default:line('Command not found. Try help.')
    }
    output.scrollTop=output.scrollHeight
  }
  command.form.onsubmit=e=>{
    e.preventDefault()
    const value=command.value.trim()
    if(!value)return
    history.push(value);cursor=history.length
    command.value='';run(value);command.focus()
  }
  command.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    cursor=Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)))
    command.value=history[cursor]||''
  }
})()
