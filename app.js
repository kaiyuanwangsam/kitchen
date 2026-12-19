const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
let region=''
const wide=['eggs','rice'] // landscape photos
const pad=n=>String(n).padStart(2,'0')
// Paths use the original photograph's coordinates scaled to a 400-unit long edge.
const cutouts={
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

function picture(d,key=''){
 const cut=cutouts[d.id]
 if(!cut)return `<div class="photo"><img src="${d.photo}" alt="${d.name}" style="width:100%"></div>`
 const [box,path,transform='']=cut
 const [w,h]=wide.includes(d.id)?[400,300]:[300,400]
 return `<svg class="dish" viewBox="${box}" role="img" aria-label="${d.name}">
  <defs><clipPath id="mask-${key}${d.id}"><path d="${path}"/></clipPath></defs>
  <g transform="${transform}"><image href="${d.photo}" width="${w}" height="${h}" clip-path="url(#mask-${key}${d.id})"/></g>
 </svg>`
}
const EN={'中式':'Chinese','西式':'Western','东北菜':'Dongbei','川菜':'Sichuan','意式':'Italian','美式':'American',
 '面食':'Noodles & pasta','面包与卷饼':'Breads & wraps','炒菜':'Stir-fries','煎蛋':'Eggs','米饭':'Rice','卤味':'Braised'}
const en=t=>EN[t]||t
function options(){
 $('kind').innerHTML='<option value="">全部类别 · All kinds</option>'+[...new Set(menu.filter(d=>!region||region===d.region).map(d=>d.type))].map(t=>`<option value="${t}">${t} · ${en(t)}</option>`).join('')
}
function render(){
 const q=$('query').value.trim().toLowerCase()
 const list=menu.filter(d=>(!region||region===d.region)&&(!$('kind').value||d.type===$('kind').value)&&[d.name,d.en,d.region,en(d.region),d.style,en(d.style),d.type,en(d.type),d.note,d.note_en].join(' ').toLowerCase().includes(q))
 $('total').textContent=pad(list.length)
 $('filters').innerHTML=[['','全部','All'],...[...new Set(menu.map(d=>d.region))].map(r=>[r,r,en(r)])].map(([v,zh,e])=>`<button data-r="${v}" aria-pressed="${region===v}">${zh} <i lang="en">${e}</i></button>`).join('')
 $('grid').innerHTML=list.map(d=>`<a href="#${d.id}"><span class="plate">${picture(d)}</span><small>${d.region} · ${d.type}<span lang="en">${en(d.region)} · ${en(d.type)}</span></small><h3>${d.name}</h3><h4 lang="en">${d.en}</h4></a>`).join('')||'<p class="none">没有找到，换个关键词或类别试试。<span lang="en">Nothing found. Try another word or kind.</span></p>'
}
$('kind').onchange=render
options()
$('filters').onclick=e=>{const b=e.target.closest('button');if(b){region=b.dataset.r;options();render()}}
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
 const tags=[d.region,d.style,d.type].filter(Boolean)
 $('detail').innerHTML=`<img class="original${wide.includes(d.id)?' wide':''}" src="${d.photo}" alt="${d.name} ${d.en}"><aside><small>${tags.join(' · ')}<span lang="en">${tags.map(en).join(' · ')}</span></small><h2>${d.name}</h2><h3 lang="en">${d.en}</h3><div class="notes"><p>${d.note}</p>${d.note_en?`<p lang="en">${d.note_en}</p>`:''}</div><button onclick="sharePage('${d.id}')">分享 · Share ↗</button></aside>${d.extra?'<img src="'+d.extra+'" alt="两份热狗 Two hot dogs">':''}`
 modal.showModal()
 modal.scrollTop=0
}
async function sharePage(id=''){
 const url=location.href.split('#')[0]+(id?'#'+id:'')
 const btn=id?document.querySelector('aside button'):document.querySelector('.share')
 const label=btn.textContent
 if(navigator.share)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);btn.textContent='已复制 · Copied';setTimeout(()=>btn.textContent=label,2000)}
 catch{prompt('复制分享链接 · Copy link',url)}
}
window.onhashchange=route
render();route()
