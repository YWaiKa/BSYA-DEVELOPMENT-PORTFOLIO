const accounts=['Основной','Зарубежные проекты','Резерв'],currencies=['RUB','USD','EUR'],cats=['Проекты','Подписки','Техника','Налоги','Прочее']
const day=n=>dateISO(new Date(Date.now()-n*86400000))
const seed=[[29,'Айдентика',91000],[26,'Облако',-2400],[24,'Вёрстка',38000],[21,'Монитор',-32000],[18,'Поддержка',22000],[16,'Налог',-9600],[12,'Прототип',41000],[9,'Хостинг',-4800],[6,'Интернет-магазин',78000],[3,'Клавиатура',-15000],[0,'Консультация',9000]]
let rows=read('entries',accounts.flatMap((_,a)=>seed.map(([d,n,v],i)=>({a,date:day(d),title:n,v:Math.round(v/[1,80,120][a]),cat:[0,1,0,2,0,3,0,1,0,2,0][i]}))))
let account=0,visible=[]
const start=q('#start'),end=q('#end'),f=q('#search').elements
f[1].innerHTML=opt(['Все категории',...cats])
function theme(dark){document.documentElement.classList.toggle('dark',dark);q('#theme').textContent=dark?'Светлая':'Тёмная';save('dark',dark)}
theme(read('dark',true))
q('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'))
function month(){start.value=day(29);end.value=day(0);render()}
const sum=list=>list.reduce((s,r)=>s+Math.round(r.v*100),0)/100
const cash=v=>fmt(v,currencies[account])
function render(){
 const valid=start.value&&end.value&&start.value<=end.value
 q('#error').textContent=valid?'':'Укажите корректный период'
 q('#accounts').hidden=q('#report').hidden=q('.dash').hidden=q('#journal').hidden=!valid
 if(!valid)return
 const picker=q('#mobileAccount')
 picker.innerHTML=opt(accounts.map((n,a)=>n+' / '+currencies[a]))
 picker.value=account
 q('.stack').innerHTML=accounts.map((n,a)=>'<button aria-pressed="'+(a===account)+'" onclick="choose('+a+')">'+n+' / '+currencies[a]+'<b>'+fmt(sum(rows.filter(r=>r.a===a&&r.date<=end.value)),currencies[a])+'</b></button>').join('')
 const selected=rows.filter(r=>r.a===account&&r.date<=end.value).sort((a,b)=>a.date.localeCompare(b.date))
 const period=selected.filter(r=>r.date>=start.value)
 q('h2').textContent=cash(sum(selected))
 const income=sum(period.filter(r=>r.v>0)),expense=-sum(period.filter(r=>r.v<0))||0
 q('#flow').innerHTML='<span class="positive">↙ Доходы <b>'+cash(income)+'</b></span><span>↗ Расходы <b>'+cash(expense)+'</b></span>'
 const groups=cats.map((name,i)=>({name,i,total:-sum(period.filter(r=>r.v<0&&r.cat===i))})).filter(c=>c.total>0).sort((a,b)=>b.total-a.total)
 let offset=0
 const segments=groups.map(c=>{
 const start=offset
 offset+=c.total/expense*100
 return 'var(--cat'+c.i+') '+start+'% '+offset+'%'
 })
 q('#ring').style.background=expense?'conic-gradient('+segments.join(',')+')':'var(--line)'
 q('#ring').innerHTML='<b>'+cash(expense)+'</b>'
 q('#categories').innerHTML=groups.map(c=>'<div class="bar"><span><i style="background:var(--cat'+c.i+')"></i>'+c.name+'</span><b>'+cash(c.total)+'</b></div>').join('')||'Расходов за период нет'
 chart(period,sum(selected.filter(r=>r.date<start.value)))
 filterRows(period)
}
let journal=[]
function filterRows(period){
 journal=period
 visible=period.filter(r=>r.title.toLowerCase().includes(f[0].value.trim().toLowerCase())&&(!+f[1].value||r.cat===+f[1].value-1)&&(!f[2].selectedIndex||(r.v>0?1:2)===f[2].selectedIndex)&&Math.abs(r.v)>=Number(f[3].value)&&(!f[4].value||Math.abs(r.v)<=Number(f[4].value))).reverse()
 q('#list').innerHTML=visible.map(r=>'<div class="entry"><small>'+nice(r.date)+'</small><span>'+escapeText(r.title)+'</span><small>'+cats[r.cat]+'</small><b class="'+(r.v>0?'positive':'')+'">'+cash(r.v)+'</b><button aria-label="Изменить '+escapeText(r.title)+'" onclick="edit('+rows.indexOf(r)+')">•••</button></div>').join('')||'Нет операций за выбранный период с такими условиями.'
 q('#csv').disabled=!visible.length;q('#found').textContent='Найдено: '+visible.length
}
const nice=d=>d.split('-').reverse().join('.')
function chart(period,opening){
 const lo=Date.parse(start.value),span=Date.parse(end.value)-lo+86400000
 const days=new Map()
 for(const r of period)days.set(r.date,(days.get(r.date)||0)+r.v)
 let val=opening
 const pts=[[0,opening],...Array.from(days,([d,v])=>[(Date.parse(d)-lo+86400000)*660/span,val+=v]),[660,opening+sum(period)]]
 const vs=pts.map(p=>p[1]),bars=q('#mode').selectedIndex,min=Math.min(...vs,bars?0:Infinity),max=Math.max(...vs,bars?0:-Infinity)
 const y=v=>max===min?85:158-(v-min)*146/(max-min)
 const path=pts.map(([x,v])=>x+','+y(v)).join(' ')
 let svg=[12,85,158].map(h=>'<path d="M0 '+h+'H660" stroke="currentColor" opacity=".18" stroke-dasharray="4 5"/>').join('')
 if(!bars)svg+='<polygon points="0,170 '+path+' 660,170" fill="currentColor" opacity=".11"/><polyline points="'+path+'" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round"/>'
 else{const count=Math.min(31,span/86400000),w=660/count;let j=0
 for(let i=0;i<count;i++){while(j+1<pts.length&&pts[j+1][0]<=(i+1)*w+.00001)j++
 const v=pts[j][1];svg+='<rect x="'+(i*w+w*.1)+'" width="'+w*.8+'" y="'+Math.min(y(v),y(0))+'" height="'+Math.max(1,Math.abs(y(v)-y(0)))+'" rx="3" fill="currentColor"><title>'+cash(v)+'</title></rect>'}}
 q('#chart').innerHTML=svg
 q('#dates').innerHTML='<span>'+nice(start.value)+'</span><span>'+nice(end.value)+'</span>'
}
function choose(i){account=i;q('#search').reset();render();const active=q('#accounts [aria-pressed=true]');if(active?.offsetWidth)active.focus({preventScroll:true})}
function edit(i=-1){
 const r=rows[i]||{a:account,title:'',date:day(0),v:0,cat:0}
 openBox('<h2>'+(i<0?'Новая операция':'Изменить операцию')+'</h2><form><label>Счёт<select>'+opt(accounts.map((n,j)=>n+' / '+currencies[j]))+'</select></label><label>Название<input required maxlength="70" pattern=".*\\S.*" value="'+escapeText(r.title)+'"></label><label>Тип<select><option>Доход</option><option>Расход</option></select></label><label>Сумма в валюте счёта<input type="number" required min=".01" step=".01" max="999999999" value="'+(Math.abs(r.v)||'')+'"></label><label>Дата<input type="date" required value="'+r.date+'"></label><label>Категория<select>'+opt(cats)+'</select></label><div class="row"><button class="btn">Сохранить</button>'+(i<0?'':'<button type="button" class="danger">Удалить</button>')+'</div></form>')
 const form=q('form',modal),el=form.elements
 el[0].value=r.a;el[2].selectedIndex=Number(r.v<0);el[5].value=r.cat
 if(i>=0)q('.danger',modal).onclick=()=>{if(confirm('Удалить операцию?')){rows.splice(i,1);save('entries',rows);modal.close();render()}}
 form.onsubmit=e=>{
 e.preventDefault()
 const item={a:+el[0].value,title:el[1].value.trim(),v:+el[3].value*(el[2].selectedIndex?-1:1),date:el[4].value,cat:+el[5].value}
 rows[i<0?rows.length:i]=item;save('entries',rows)
 if(!start.value||item.date<start.value)start.value=item.date
 if(!end.value||item.date>end.value)end.value=item.date
 modal.close();choose(item.a)
 }
}
q('#csv').onclick=()=>{
 const lines=visible.map(r=>[r.date,'"'+r.title.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"',cats[r.cat],String(r.v).replace('.',','),currencies[account]].join(';'))
 download('pulse.csv','\ufeffДата;Название;Категория;Сумма;Валюта\r\n'+lines.join('\r\n'),'text/csv;charset=utf-8')
}
q('#month').onclick=month;start.onchange=end.onchange=q('#mode').onchange=render
q('#search').oninput=()=>filterRows(journal);q('#search').onreset=()=>setTimeout(()=>filterRows(journal));q('#search').onsubmit=e=>e.preventDefault()
month()

function highlight(){all('header nav a').forEach(a=>a.classList.toggle('current',a.hash===(location.hash||'#overview')))}
window.addEventListener('hashchange',highlight)
highlight()
