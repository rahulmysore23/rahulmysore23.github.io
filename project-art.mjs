// Original project illustrations. Each SVG lives in a shared 540 × 300 coordinate system.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const text=(x,y,size,content,color='#191929')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${content}</text>`
const paper='#f5e0dc',ink='#191929',mint='#a6e3a1',lilac='#cba6f7'
const art={
 terminal:['#244849','#132632',`
 ${repeat(30,i=>`<path d="M-10 ${54+i*7} Q180 ${-80+i*15} 277 145 T560 ${62+i*7}" stroke="#94e2d5" opacity=".25" fill="none"/>`)}
 <g transform="rotate(-5 270 150)">
 <rect x="101" y="49" width="350" height="218" rx="13" fill="#0c1823"/>
 <rect x="94" y="40" width="350" height="218" rx="13" fill="#151724" stroke="#83e8c4" stroke-width="2"/>
 ${text(117,80,19,'$ sysdmon',mint)}
 ${[42,103,87,100,12,38,44,80,44,33,72,41,37,88,92,67,100,70,20,33].map((n,i)=>`<rect x="${319+i*5}" y="${78-n*.26}" width="3" height="${n*.26}" fill="#89dceb"/>`).join('')}
 <rect x="108" y="103" width="322" height="33" rx="4" fill="#254143"/>
 ${['docker','nginx','sshd','postgresql'].map((name,i)=>circle(125,120+34*i,4,i===2?'#fab387':mint)+text(141,125+34*i,15,name+'.service','#cdd6f4')+text(339,125+34*i,14,i===2?'stopped':'running',i===2?'#fab387':mint)).join('')}</g>`],
 ticket:['#784653','#39243f',`
 ${repeat(20,i=>`<circle cx="430" cy="55" r="${24+i*17}" fill="none" stroke="#ffb085" opacity=".24"/>`)}
 <g transform="rotate(9 270 150)"><rect x="98" y="68" width="344" height="170" rx="12" fill="#cb797b" stroke="${ink}" stroke-width="3"/></g>
 <g transform="rotate(-10 270 150)">
 <path d="M94 61h352v76a14 14 0 0 0 0 28v74H94v-74a14 14 0 0 0 0-28Z" fill="#ffd297" stroke="${ink}" stroke-width="3"/>
 <path d="M355 62V239" stroke="${ink}" stroke-width="2" stroke-dasharray="6 5"/>
 ${text(115,93,15,'ADMIT ONE     ✦')}${text(113,148,35,'BLOCK-A-TICK')}
 <path d="M116 171H330" stroke="${ink}"/>${text(116,212,17,'# 0001  /  NFT')}
 ${repeat(22,i=>`<rect x="${371+i*2.6}" y="88" width="${i%3===0?2.5:1}" height="123" fill="${ink}"/>`)}</g>`],
 chat:['#504382','#292641',`
 ${repeat(12,i=>`<path d="M0 ${i*38}l540 -240" stroke="#b4befe" opacity=".15"/>`)}
 <g transform="rotate(-7 270 150)"><path d="M97 60h250v112H166l-42 32v-32H97Z" fill="${lilac}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
 ${text(125,118,27,'Ask D-Chat')}</g>
 <g transform="rotate(6 270 150)"><path d="M240 133h198v88h-24v31l-44-31H240Z" fill="${paper}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
 ${repeat(3,i=>circle(302+i*34,177,9,ink))}</g>`],
 board:['#41577d','#1b293f',`
 <g transform="translate(270 150) rotate(-14) skewX(11) scale(1.24 .91)">
 <rect x="-130" y="-119" width="260" height="260" rx="24" fill="${ink}"/>
 <rect x="-130" y="-130" width="260" height="260" rx="24" fill="#accaff"/>
 <path d="M0 -105v70M0 35v70M-105 0h70M35 0h70" stroke="${ink}" stroke-width="3"/>
 ${[35,70,105].map(r=>`<rect x="-${r}" y="-${r}" width="${2*r}" height="${2*r}" fill="none" stroke="${ink}" stroke-width="3"/>`).join('')}
 ${[[-105,-105],[70,70],[0,35],[70,-70],[105,0],[0,-70],[-70,0],[-35,-35]].map(([x,y],i)=>circle(x,y,15,'#324262')+circle(x,y-5,15,i%2?ink:paper)).join('')}</g>`],
 workflow:['#674679','#2b2037',`
 <path d="M157 150H270V60H360M270 150H360M270 150V240H360" stroke="${paper}" stroke-width="3" fill="none"/>
 <rect x="95" y="92" width="124" height="116" rx="26" fill="${lilac}"/>${text(112,168,46,'{ }')}
 ${['01','02','03'].map((s,i)=>`<rect x="334" y="${30+i*90}" width="112" height="60" rx="14" fill="${ink}"/>`+text(354,67+i*90,18,s,paper)+circle(418,60+i*90,7,mint)).join('')}`],
 map:['#355659','#1b3439',`
 <g transform="rotate(19 270 150)" stroke="#9dd6c7" opacity=".5">
 ${repeat(22,i=>`<path d="M${i*32-60} -120v520M-80 ${i*31-100}h700"/>`)}
 <path d="M-100 380L600 0" stroke-width="8"/></g>
 <path d="M80 -50Q65 120 240 158T466 340" stroke="#83a8e6" stroke-width="23" fill="none"/>
 <path d="M270 234Q156 128 220 70A73 73 0 0 1 320 70Q384 128 270 234" fill="#ffd59b" stroke="${ink}" stroke-width="5"/>${circle(270,111,27,ink)}`],
 web:['#503850','#271e35',`
 ${repeat(12,i=>`<path d="M270 150l${360*Math.sin(i*Math.PI/6)} ${360*Math.cos(i*Math.PI/6)}" stroke="${lilac}"/>`)}
 ${repeat(6,i=>`<polygon points="${repeat(12,j=>(270+(i+1)*42*Math.sin(j*Math.PI/6))+','+(150+(i+1)*42*Math.cos(j*Math.PI/6))+' ')}" stroke="${lilac}" fill="none"/>`)}
 ${circle(270,150,71,ink)}${text(220,168,54,'</>'.replace('<','&lt;'),paper)}`],
 inbox:['#53477e','#24233b',`
 <g transform="rotate(-10 270 150)"><rect x="135" y="65" width="270" height="170" rx="14" fill="#b4befe"/>
 <path d="M137 230L270 120L403 230M135 73L270 184L405 73" stroke="${ink}" stroke-width="5" fill="#e7e0f8" stroke-linejoin="round"/>
 ${circle(400,77,43,mint)}<path d="M378 76l16 16 27-31" stroke="${ink}" stroke-width="8" fill="none"/></g>`],
 pixel:['#363763','#181825',`
 ${repeat(70,i=>circle((i*113)%540,(i*i*53)%300,1.5,'#b4befe'))}
 ${text(69,106,28,'$ dotnet run',mint)}
 ${text(208,166,34,'&gt;(o)&gt;','#f9e2af')}
 ${repeat(5,i=>text(395,26+i*26,25,'║ ║',mint))}${repeat(4,i=>text(395,218+i*26,25,'║ ║',mint))}`]
}
export function illustration(key){
 const [a,b,content]=art[key]
 return `<svg class="poster" viewBox="0 0 540 300" aria-hidden="true"><defs><linearGradient id="fill-${key}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="540" height="300" fill="url(#fill-${key})"/><g class="drawing">${content}</g></svg>`
}
