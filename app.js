const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
let region='全部'
const pad=n=>String(n).padStart(2,'0')
// Paths use the original photograph's coordinates scaled to a 400-unit long edge.
const cutouts={
 noodles:['-5 63 310 285','M2 166 Q5 147 19 136 C91 49 270 65 291 188 L300 191 V206 L291 203 Q291 230 279 249 L269 262 Q259 281 233 295 Q214 319 197 318 Q187 330 163 327 L141 333 Q109 328 101 328 Q74 318 60 308 Q27 292 14 264 Q0 235 2 166Z'],
 wrap:['-3 65 306 343','M2 229 C2 52 297 45 298 232 C298 448 2 458 2 229Z'],
 disanxian:['-9 69 318 333','M1 231 C1 42 294 27 299 230 C302 428 1 442 1 231Z'],
 pasta:['-2 40 308 369','M53 282 L59 273 C-26 191 36 57 149 53 C228 48 296 109 295 183 L300 185 V246 L276 242 C234 299 167 317 102 295 L94 308 L99 310 Q82 339 53 363 L28 396 Q-2 402 1 374 L51 283Z'],
 hotdog:['-22 61 390 267','M73 322 L72 291 L81 274 L83 234 L94 218 Q81 154 90 145 L94 121 L101 116 L117 80 L126 63 L140 55 L155 30 L174 15 L195 14 L204 8 L211 12 L223 6 L232 37 L244 44 L238 56 L220 53 Q268 94 253 180 L244 205 L246 228 Q282 279 278 336 Q269 358 221 364 L191 375 L174 369 L135 379 L120 370 L112 347Z','rotate(77 175 195)'],
 kungpao:['-13 66 326 346','M1 224 C4 65 224 29 286 175 L300 178 V202 L294 201 Q300 305 213 364 L218 381 Q198 392 174 395 L168 384 C73 401 2 347 1 224Z'],
 eggs:['105 28 305 286','M268 215 C151 245 73 143 149 80 C207 32 322 54 331 132 Q333 174 298 200 L304 209 L310 208 Q333 222 354 255 L391 294 Q377 304 352 296 L337 279 L274 234 L276 228Z'],
 rice:['6 -17 399 314','M60 171 C44 75 148 2 243 2 Q321 2 365 43 L400 21 V41 L375 55 C418 139 363 214 305 236 Q295 258 263 262 Q247 277 222 270 Q198 278 178 267 Q149 271 123 242 L93 226 Q77 256 45 247 L17 241 Q13 203 46 172Z']
}

function picture(d){
 const cut=cutouts[d.id]
 if(!cut)return `<div class="photo"><img src="${d.photo}" alt="${d.name}" style="width:100%"></div>`
 const [box,path,transform='']=cut
 const [w,h]=['eggs','rice'].includes(d.id)?[400,300]:[300,400]
 return `<svg class="dish" viewBox="${box}" role="img" aria-label="${d.name}">
  <defs><clipPath id="mask-${d.id}"><path d="${path}"/></clipPath></defs>
  <g transform="${transform}"><image href="${d.photo}" width="${w}" height="${h}" clip-path="url(#mask-${d.id})"/></g>
 </svg>`
}
function options(){
 $('kind').innerHTML='<option value="">全部类别</option>'+[...new Set(menu.filter(d=>region==='全部'||region===d.region).map(d=>d.type))].map(t=>`<option>${t}</option>`).join('')
}
function render(){
 const list=menu.filter(d=>(region==='全部'||region===d.region)&&(!$('kind').value||d.type===$('kind').value)&&[d.name,d.en,d.region,d.style,d.type,d.note].join(' ').toLowerCase().includes($('query').value.trim().toLowerCase()))
 $('total').textContent=pad(list.length)
 $('filters').innerHTML=['全部',...new Set(menu.map(d=>d.region))].map(r=>`<button aria-pressed="${region===r}">${r}</button>`).join('')
 $('grid').innerHTML=list.map(d=>`<a href="#${d.id}">${picture(d)}<h3>${d.name}</h3><em>${d.en}</em></a>`).join('')||'没有找到，换个关键词或类别试试。'
}
$('kind').onchange=render
options()
$('filters').onclick=e=>{if(e.target.matches('button')){region=e.target.textContent;options();render()}}
$('query').oninput=render
function closeDish(){
 modal.close()
 history.replaceState(null,'',location.pathname+location.search)
}
modal.oncancel=e=>{e.preventDefault();closeDish()}
modal.onclick=e=>{if(e.target===modal)closeDish()}
function route(){
 const d=menu.find(x=>location.hash==='#'+x.id)
 if(!d)return modal.close()
 $('detail').innerHTML=`<img class="original" src="${d.photo}" alt="${d.name}"><aside><small>${[d.region,d.style].filter(Boolean).join(" · ")}　/　${d.type}</small><h2>${d.name}</h2><em>${d.en}</em><p>${d.note}</p><button onclick="sharePage('${d.id}')">分享这道菜 ↗</button></aside>${d.extra?'<img src="'+d.extra+'" alt="两份热狗的合照">':''}`
 modal.showModal()
 modal.scrollTop=0
}
async function sharePage(id=''){
 const url=location.href.split('#')[0]+(id?'#'+id:'')
 const btn=id?document.querySelector('aside button'):document.querySelector('header button')
 if(navigator.share)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);btn.textContent='链接已复制';setTimeout(()=>btn.textContent=id?'分享这道菜 ↗':'分享主页 ↗',2000)}
 catch{prompt('复制分享链接',url)}
}
window.onhashchange=route
render();route()
