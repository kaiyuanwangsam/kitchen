const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
const wide=['eggs','rice','steak','salmon','stew','teriyaki','cheeseburger'] // landscape photos
// Paths use the original photograph's coordinates scaled to a 400-unit long edge.
const cutouts={
 cheeseburger:['115 -30 280 350','M140 145 C140 85 190 40 255 40 C320 40 370 85 370 145 C370 205 320 250 255 250 C190 250 140 205 140 145Z'],
 teriyaki:['45 0 280 266','M59 141 C59 65 120 4 196 4 C272 4 334 65 334 141 C334 217 272 278 196 278 C120 278 59 217 59 141Z'],
 stew:['0 20 400 280','M4 160 C4 80 90 22 200 22 C310 22 396 80 396 160 C396 240 310 298 200 298 C90 298 4 240 4 160Z'],
 salmon:['36 4 366 298','M60 95 C85 45 140 15 200 10 C280 5 350 45 378 115 C392 145 400 175 396 205 C392 250 340 292 270 298 C210 302 160 285 130 262 C100 242 70 215 55 185 C40 160 40 125 60 95Z'],
 steak:['38 14 330 280','M62 156 C58 94 100 40 176 37 C246 34 306 54 326 110 C344 162 346 222 306 250 C266 274 196 274 136 266 C88 260 66 214 62 156Z'],
 braised:['-14 58 328 318','M8 205 C8 120 70 76 152 76 C234 76 292 120 292 205 C292 290 245 356 150 358 C55 356 8 290 8 205Z'],
 tomatobeef:['-3 41 287 350','M2 230 C2 125 72 46 158 46 C226 46 279 110 279 205 C279 300 226 385 146 386 C56 386 2 330 2 230Z'],
 noodles:['-5 63 310 285','M2 166 Q5 147 19 136 C91 49 270 65 291 188 Q292 195 291 203 Q291 230 279 249 L269 262 Q259 281 233 295 Q214 319 197 318 Q187 330 163 327 L141 333 Q109 328 101 328 Q74 318 60 308 Q27 292 14 264 Q0 235 2 166Z'],
 wrap:['-3 65 306 343','M2 229 C2 52 297 45 298 232 C298 448 2 458 2 229Z'],
 disanxian:['-9 69 318 333','M1 231 C1 42 294 27 299 230 C302 428 1 442 1 231Z'],
 pasta:['7 36 302 284','M20 177 C20 108 83 53 156 53 C234 53 295 110 295 177 C295 246 233 303 157 304 C83 305 20 248 20 177Z'],
 hotdog:['-22 61 390 267','M73 322 L72 291 L81 274 L83 234 L94 218 Q81 154 90 145 L94 121 L101 116 L117 80 L126 63 L140 55 L155 30 L174 15 L195 14 L204 8 L211 12 L223 6 L232 37 L244 44 L238 56 L220 53 Q268 94 253 180 L244 205 L246 228 Q282 279 278 336 Q269 358 221 364 L191 375 L174 369 L135 379 L120 370 L112 347Z','rotate(77 175 195)'],
 kungpao:['-13 66 326 346','M1 224 C4 65 224 29 286 175 Q291 188 293 201 Q300 305 213 364 Q191 377 168 384 C73 401 2 347 1 224Z'],
 eggs:['106 39 238 198','M119 137 C119 91 167 55 224 55 C283 55 331 92 331 137 C331 183 283 221 225 221 C166 221 119 184 119 137Z'],
 rice:['42 -16 369 308','M60 171 C44 75 148 2 243 2 Q321 2 365 43 Q372 50 375 55 C418 139 363 214 305 236 Q295 258 263 262 Q247 277 222 270 Q198 278 178 267 Q149 271 123 242 Q67 223 60 171Z'],
}

let section='全部'
const cnNum='〇一二三四五六七八九'
// Sections of the page, by each dish's region (中式 / 西式). Any other region gets its own section after these.
const sections=[['cn','中式','Chinese Kitchen'],['west','西式','Western Kitchen']]
function sectionOf(d){return sections.find(s=>s[1]===d.region)||['r-'+d.region,d.region,'',]}
const pad=n=>String(n).padStart(2,'0')

// A tight 4:5 crop of the photograph around the dish (centred on its cutout box).
function frame(d,r=4/5,zoom=.8){
 const cut=cutouts[d.id]
 const [w,h]=wide.includes(d.id)?[400,300]:[300,400]
 const [x,y,bw,bh]=cut?cut[0].split(' ').map(Number):[0,0,w,h]
 const transform=cut&&cut[2]||''
 const H=Math.min(bh,bw/r)*zoom, W=H*r, cx=x+bw/2, cy=y+bh/2
 return `<svg class="shot" viewBox="${cx-W/2} ${cy-H/2} ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${d.name}"><g transform="${transform}"><image href="${d.photo}" width="${w}" height="${h}" preserveAspectRatio="none"/></g></svg>`
}
const label=d=>[d.style,d.type].filter(Boolean).join(' · ')
const card=d=>`<a class="card" href="#${d.id}"><span class="pic">${frame(d)}<i>${label(d)}</i></span><span class="cap"><h3>${d.name}</h3><em>${d.en}</em></span></a>`
function groups(){
 const extra=[...new Set(menu.map(d=>d.region))].filter(r=>!sections.some(s=>s[1]===r)).map(r=>['r-'+r,r,''])
 return [...sections,...extra].map(s=>[s,menu.filter(d=>sectionOf(d)[0]===s[0])]).filter(x=>x[1].length)
}
function render(){
 const all=groups()
 $('filters').innerHTML=['全部',...all.map(([s])=>s[1])].map(n=>`<button aria-pressed="${n===section}">${n}</button>`).join('')
 $('toc').innerHTML=all.map(([s,l],i)=>`<li><a href="#sec-${s[0]}" onclick="event.preventDefault();section='全部';render();document.getElementById('sec-${s[0]}').scrollIntoView({behavior:'smooth'})"><span>${pad(i+1)}</span>${s[1]}<i></i>${l.length} 道</a></li>`).join('')
 $('menu').innerHTML=all.filter(([s])=>section==='全部'||s[1]===section).map(([s,l])=>`<section class="sec" id="sec-${s[0]}">
  <header><span class="no">${pad(all.findIndex(x=>x[0]===s)+1)}</span><h2>${s[1]}</h2><span class="en">${s[2]?s[2]+' · ':''}${l.length} ${l.length>1?'DISHES':'DISH'}</span></header>
  <div class="grid">${l.map(card).join('')}</div>
 </section>`).join('')
}
$('filters').onclick=e=>{if(e.target.matches('button')){section=e.target.textContent;render();document.querySelector('main').scrollIntoView({behavior:'smooth'})}}
const now=new Date(), q=[3,3,0,0,0,1,1,1,2,2,2,3][now.getMonth()]
$('season').textContent=`${['SPRING','SUMMER','AUTUMN','WINTER'][q]} ${now.getFullYear()}`
$('issue').textContent=`${'春夏秋冬'[q]}日刊`
$('count').textContent=`${menu.length} DISHES`
$('year').textContent=now.getFullYear()
function closeDish(){
 modal.close()
 history.replaceState(null,'',location.pathname+location.search)
}
modal.oncancel=e=>{e.preventDefault();closeDish()}
modal.onclick=e=>{if(e.target===modal)closeDish()}
function route(){
 const d=menu.find(x=>location.hash==='#'+x.id)
 if(!d)return modal.close()
 $('detail').innerHTML=`<article><div class="meta"><span>${[d.region,d.style,d.type].filter(Boolean).join(' · ')}</span><span>No. ${pad(menu.indexOf(d)+1)}</span></div><h2>${d.name}</h2><em>${d.en}</em><p>${d.note}</p><button onclick="sharePage('${d.id}')">分享这道菜 ↗</button></article>`
 modal.showModal()
 modal.scrollTop=0
}
async function sharePage(id=''){
 const url=location.href.split('#')[0]+(id?'#'+id:'')
 const btn=document.activeElement?.tagName==='BUTTON'?document.activeElement:null, label=btn?.textContent
 if(navigator.share)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);if(btn){btn.textContent='链接已复制';setTimeout(()=>btn.textContent=label,2000)}}
 catch{prompt('复制分享链接',url)}
}
window.onhashchange=route
// the masthead word spans the full width of the page
function fitMast(){const m=document.querySelector('.masthead'),box=m.parentElement.clientWidth-parseFloat(getComputedStyle(m.parentElement).paddingLeft)*2
 m.style.fontSize='';const f=parseFloat(getComputedStyle(m).fontSize);m.style.fontSize=f*box/m.getBoundingClientRect().width*.995+'px'}
addEventListener('resize',fitMast);document.fonts.ready.then(fitMast);fitMast()
render();route()
