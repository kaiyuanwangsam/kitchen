const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
let region='全部'
const pad=n=>String(n).padStart(2,'0')
function picture(d){
 const [zoom,x,y,angle=0]=d.frame||[1,50,50]
 return `<div class="photo"><img src="${d.photo}" alt="${d.name}" style="width:${zoom*100}%;left:${50-zoom*x}%;top:50%;transform:translateY(-${y}%) rotate(${angle}deg)"></div>`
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
 $('detail').innerHTML=`${picture(d)}<aside><small>${[d.region,d.style].filter(Boolean).join(" · ")}　/　${d.type}</small><h2>${d.name}</h2><em>${d.en}</em><p>${d.note}</p><button onclick="sharePage('${d.id}')">分享这道菜 ↗</button></aside>${d.extra?'<img src="'+d.extra+'" alt="两份热狗的合照">':''}`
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
