const $=id=>document.getElementById(id)
let cuisine='全部',qty={}
try{qty=JSON.parse(localStorage.kitchenOrder||'{}')}catch{}
const first=menu[0]
$('hero').src=first.photo
$('hero').alt=first.name
$('pick').textContent=first.name+' · '+first.en+(first.sample?'（示例）':'')
$('feature').onclick=()=>change(first.id,1)
$('credit').textContent=menu.some(d=>d.sample)?'标注「示例」的菜品仅供体验，图片来自 Unsplash。':''
function change(id,n){
 qty[id]=Math.max(0,(qty[id]||0)+n)
 try{localStorage.kitchenOrder=JSON.stringify(qty)}catch{}
 render()
}
function step(d){
 return '<div class="step">'+(qty[d.id]?'<button aria-label="减少'+d.name+'" data-minus="'+d.id+'">−</button>'+qty[d.id]:'')+'<button class="add" aria-label="添加'+d.name+'" data-plus="'+d.id+'">＋</button></div>'
}
const selected=()=>menu.filter(d=>qty[d.id]>0)
function render(){
 const list=menu.filter(d=>(cuisine==='全部'||d.region===cuisine)&&[d.name,d.region,d.type,d.en].join(' ').toLowerCase().includes($('query').value.trim().toLowerCase()))
 $('filters').innerHTML=['全部',...new Set(menu.map(d=>d.region))].map(c=>'<button data-region="'+c+'" class="'+(c===cuisine?'active':'')+'">'+c+'</button>').join('')
 $('total').textContent=list.length+' 道'
 $('grid').innerHTML=list.map(d=>`<article><img src="${d.photo}" alt="${d.name}" loading="lazy"><label>${d.region} / ${d.type}${d.sample?' · 示例':''}</label><div class="row"><h3>${d.name}</h3>${step(d)}</div><p>${d.en}</p></article>`).join('')||'没有找到菜品，试试其他关键词或菜系。'
 $('count').textContent='已选 '+selected().length+' 道 · '+selected().reduce((a,d)=>a+qty[d.id],0)+' 份'
 $('items').innerHTML=selected().map(d=>'<div class="row">'+d.name+step(d)+'</div>').join('')||'还没选菜，点击 ＋ 添加。'
 $('copy').disabled=$('share').disabled=!selected().length
 $('status').textContent=''
 $('manual').hidden=true
}
document.addEventListener('click',e=>{
 const {plus,minus,region}=e.target.dataset
 if(plus||minus)change(plus||minus,plus?1:-1)
 if(region){cuisine=region;render()}
})
$('query').oninput=render
$('view').onclick=()=>$('cart').showModal()
const order=()=>['Kaiyuan’s Kitchen',...selected().map(d=>d.name+' × '+qty[d.id]),$('note').value].join('\n').trim()
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(order());$('status').textContent='已复制，可以发给主厨了。'}
 catch{$('manual').hidden=false;$('manual').value=order();$('manual').select()}
}
$('share').hidden=!navigator.share
$('share').onclick=()=>navigator.share({text:order()}).catch(e=>{if(e.name!=='AbortError')$('copy').click()})
render()
