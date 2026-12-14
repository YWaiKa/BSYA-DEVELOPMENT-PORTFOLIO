const q=(s,root=document)=>root.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const fmt=(n,c='RUB')=>n.toLocaleString('ru-RU',{style:'currency',currency:c,maximumFractionDigits:2,minimumFractionDigits:0})
const read=(k,f)=>{if(self!==top)return f;try{return JSON.parse(localStorage.getItem('bsya:'+k))??f}catch{return f}}
function save(k,v){if(self===top)try{localStorage.setItem('bsya:'+k,JSON.stringify(v))}catch{}}
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
if(self!==top)document.documentElement.classList.add('preview')
const modal=document.createElement('dialog')
document.body.append(modal)
function openBox(html,title='Закрыть'){
 modal.innerHTML='<button class="x" aria-label="'+title+'" onclick="modal.close()">×</button>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function opt(values){return values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')}
function dateISO(d){return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
