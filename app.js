const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
const wide=['eggs','rice','steak','salmon'] // landscape photos
// Paths use the original photograph's coordinates scaled to a 400-unit long edge.
const cutouts={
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

const courses=[
 ['main','主菜','Les Plats','Mains'],
 ['wok','小炒','Du Wok','From the Wok'],
 ['grain','面与饭','Nouilles & Riz','Noodles & Rice'],
 ['brunch','早午餐','Le Brunch','Brunch'],
]
const roman=['I','II','III','IV','V','VI','VII','VIII']
const cnNum='〇一二三四五六七八九'
const cnCount=n=>n<10?cnNum[n]:n<20?'十'+(n%10?cnNum[n%10]:''):cnNum[Math.floor(n/10)]+'十'+(n%10?cnNum[n%10]:'')

// A round "plate" cropped from the photograph, centred on the dish (from its cutout box).
function medallion(d){
 const cut=cutouts[d.id]
 const [w,h]=wide.includes(d.id)?[400,300]:[300,400]
 let [x,y,bw,bh]=cut?cut[0].split(' ').map(Number):[0,0,w,h]
 const transform=cut&&cut[2]||''
 const s=Math.min(bw,bh)*.84, cx=x+bw/2, cy=y+bh/2
 return `<svg class="dish" viewBox="${cx-s/2} ${cy-s/2} ${s} ${s}" role="img" aria-label="${d.name}">
  <defs><clipPath id="round-${d.id}"><circle cx="${cx}" cy="${cy}" r="${s/2}"/></clipPath></defs>
  <g clip-path="url(#round-${d.id})"><g transform="${transform}"><image href="${d.photo}" width="${w}" height="${h}" preserveAspectRatio="none"/></g></g>
 </svg>`
}
function entry(d,i){
 const tag=d.style||d.region
 return `<a class="dishrow" href="#${d.id}" style="--i:${i}">
  <span class="plate">${medallion(d)}</span>
  <span class="words">
   <span class="line"><b>${d.name}</b>${d===menu[0]?'<i class="new">新</i>':''}<span class="dots"></span><span class="tag">${tag}</span></span>
   <em>${d.en}</em><span class="tag tag2">${tag}</span>
  </span>
 </a>`
}
function render(){
 const groups=courses.map(c=>[c,menu.filter(d=>d.course===c[0])])
 const rest=menu.filter(d=>!courses.some(c=>c[0]===d.course))
 if(rest.length)groups.push([['more','其他','Et Encore','More'],rest])
 const shown=groups.filter(g=>g[1].length)
 $('index').innerHTML=shown.map(([c])=>`<a href="#course-${c[0]}" onclick="event.preventDefault();document.getElementById('course-${c[0]}').scrollIntoView({behavior:'smooth'})">${c[1]}</a>`).join('<span>·</span>')
 $('menu').innerHTML=shown.map(([c,list],n)=>`<section class="course" id="course-${c[0]}">
  <header><span class="num">${roman[n]||n+1}</span><h2>${c[1]}</h2><p>${c[2]} <span>·</span> ${c[3]}</p></header>
  ${list.map(entry).join('')}
 </section>`).join('')
 // season line, in Chinese and French, from today's date
 const now=new Date(), m=now.getMonth(), q=[3,3,0,0,0,1,1,1,2,2,2,3][m]
 const yr=now.getFullYear()
 const fr=['Carte de Printemps',"Carte d’Été","Carte d’Automne","Carte d’Hiver"][q]
 $('season').innerHTML=`<span>${'春夏秋冬'[q]}季菜单 · ${String(yr).split('').map(c=>cnNum[c]).join('')}</span><em>${fr}</em><small>共${cnCount(menu.length)}道</small>`
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'})
 document.querySelectorAll('.course').forEach(el=>io.observe(el))
}
function closeDish(){
 modal.close()
 history.replaceState(null,'',location.pathname+location.search)
}
modal.oncancel=e=>{e.preventDefault();closeDish()}
modal.onclick=e=>{if(e.target===modal)closeDish()}
function route(){
 const d=menu.find(x=>location.hash==='#'+x.id)
 if(!d)return modal.close()
 const c=courses.find(c=>c[0]===d.course)||['','其他','','More']
 $('detail').innerHTML=`<aside><small>${c[1]}　·　${[d.region,d.style].filter(Boolean).join(' · ')}</small><h2>${d.name}</h2><em>${d.en}</em><svg class="orn" width="200" height="14" aria-hidden="true"><use href="#orn"/></svg><p>${d.note}</p><button onclick="sharePage('${d.id}')">分享这道菜</button></aside>`
 modal.showModal()
 modal.scrollTop=0
}
async function sharePage(id=''){
 const url=location.href.split('#')[0]+(id?'#'+id:'')
 const btn=id?document.querySelector('aside button'):document.querySelector('.share')
 if(navigator.share)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);btn.textContent='链接已复制';setTimeout(()=>btn.textContent=id?'分享这道菜':'分享这份菜单',2000)}
 catch{prompt('复制分享链接',url)}
}
window.onhashchange=route
render();route()
