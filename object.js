const goods=[
['Кресло Nido',1,68000,'Олива','Букле',88],
['Диван Nuvola',1,138000,'Молочный','Букле',190],
['Стул Sera',2,28500,'Орех','Массив ореха',46],
['Пуф Terra',1,21000,'Терракота','Шенилл',54],
['Стол Pietra',3,72000,'Песок','Травертин',90],
['Стол Lungo',3,119000,'Орех','Шпон ореха',180],
['Комод Piano',4,98000,'Орех','Шпон ореха',160],
['Столик Disco',3,31000,'Серебро','Сталь',42],
['Лампа Fungo',5,24500,'Олива','Сталь',38],
['Торшер Arco',5,48000,'Латунь','Латунь',162],
['Ваза Cotto',6,9700,'Терракота','Керамика',26],
['Зеркало Luna',6,17500,'Латунь','Латунь',40]
]
const data=read('object2',{cart:[],fav:[],cmp:[]}),f=q('#filters').elements
let liked=false
const pic=i=>'<span role="img" aria-label="'+goods[i][0]+'" class="pic" style="--at:'+(.12+i%4*33.25)+'% '+(.15+Math.floor(i/4)*49.85)+'%"></span>'
const sizeLabel=i=>[4,7].includes(i)?'Диаметр':i===5?'Длина':i>=8?'Высота':'Ширина'
function toggle(key,i){
 const arr=data[key],pos=arr.indexOf(i)
 if(pos>=0)arr.splice(pos,1)
 else if(key==='cmp'&&arr.length===3)return compare('Уберите один предмет, чтобы добавить следующий.')
 else arr.push(i)
 render()
}
function render(){
 save('object2',data)
 q('#compare').textContent='Сравнение ('+data.cmp.length+')'
 q('#cart').textContent='Корзина ('+data.cart.reduce((a,b)=>a+b.qty,0)+')'
 q('#likes').textContent='Избранное ('+data.fav.length+')'
 q('#likes').setAttribute('aria-pressed',liked)
 const ids=goods.map((g,i)=>i).filter(i=>(!liked||data.fav.includes(i))&&(!f[1].selectedIndex||goods[i][1]===f[1].selectedIndex)&&goods[i].join(' ').toLowerCase().includes(f[0].value.trim().toLowerCase()))
 if(f[2].selectedIndex)ids.sort((a,b)=>(goods[a][2]-goods[b][2])*(f[2].selectedIndex===1?1:-1))
 q('.grid').innerHTML=ids.map(i=>{
 const [n,k,p,c,m]=goods[i],fav=data.fav.includes(i),cmp=data.cmp.includes(i)
 return '<article class="item"><a href="#item'+i+'">'+pic(i)+'<h3>'+n+'</h3></a><button class="fav" aria-pressed="'+fav+'" aria-label="Избранное '+n+'" onclick="toggle(\'fav\','+i+')">'+(fav?'♥':'♡')+'</button><p>'+m+' / '+c+'</p><div class="bar">'+fmt(p)+'<button aria-pressed="'+cmp+'" onclick="toggle(\'cmp\','+i+')">'+(cmp?'В сравнении':'Сравнить +')+'</button></div></article>'
 }).join('')||'<p>Нет товаров. Измените условия или сбросьте фильтры.</p>'
}
q('#filters').oninput=render;q('#filters').onsubmit=e=>e.preventDefault()
q('#filters').onreset=()=>{liked=false;setTimeout(render)}
function compare(note=''){
 openBox('<h2>Сравнение</h2><p>'+note+'</p><div class="comp">'+data.cmp.map(i=>{
 const [n,k,p,c,m,s]=goods[i]
 return '<div class="stack"><a href="#item'+i+'">'+pic(i)+n+'</a>'+fmt(p)+'<p>'+m+'<br>'+c+'<br>'+sizeLabel(i)+' '+s+' см</p><button onclick="toggle(\'cmp\','+i+');compare()">Убрать</button></div>'
 }).join('')+'</div><p>'+(data.cmp.length?'Базовые комплектации.':'Выберите до трёх предметов в каталоге.')+'</p><button onclick="modal.close();location.hash=\'catalog\'">К каталогу</button>')
}
function detail(i){
 const [n,k,p,c,m,s]=goods[i]
 const choices=[[c,'Графит'],[m,k===1?'Велюр':k===2||i===5||k===4?'Дуб':i===4?'Мрамор':i===10?'Фарфор':'Алюминий'],[s+' см',Math.round(s*1.15)+' см']]
 openBox('<div class="split">'+pic(i)+'<form><h2>'+n+'</h2>'+choices.map((a,j)=>'<label>'+['Цвет','Материал',sizeLabel(i)][j]+'<select>'+opt(a)+'</select></label>').join('')+'<small>На фото базовая комплектация.</small><button class="btn"></button></form></div>')
 const form=q('form',modal),sel=all('dialog select')
 function config(){
 const [a,b,d]=sel.map(el=>el.selectedIndex)
 return {i,key:[i,a,b,d].join('-'),spec:choices.map((v,j)=>v[sel[j].selectedIndex]).join(' / '),price:Math.round(p*(1+.1*b+.15*d)),qty:1}
 }
 form.onchange=()=>q('button',form).textContent='В корзину за '+fmt(config().price)
 form.onchange()
 form.onsubmit=e=>{e.preventDefault();const v=config(),existing=data.cart.find(c=>c.key===v.key);if(existing)existing.qty++;else data.cart.push(v);clearHash();render();basket()}
}
function clearHash(){if(location.hash.startsWith('#item'))history.replaceState(null,'',location.pathname+'#catalog')}
modal.onclose=()=>{if(!modal.open)clearHash()}
function route(){const i=Number(location.hash.slice(5));if(location.hash.startsWith('#item')&&goods[i])detail(i);else modal.close()}
window.onhashchange=route
function adjust(j,d){if((data.cart[j].qty+=d)<=0)data.cart.splice(j,1);render();basket()}
const total=()=>fmt(data.cart.reduce((a,c)=>a+c.qty*c.price,0))
function basket(){
 openBox('<h2>Корзина</h2>'+data.cart.map(({i,spec,price,qty},j)=>'<div class="cartrow">'+pic(i)+'<div>'+goods[i][0]+'<br><small>'+spec+'</small><br>'+fmt(price*qty)+'</div><div class="row"><button aria-label="Уменьшить" onclick="adjust('+j+',-1)">−</button>'+qty+'<button aria-label="Добавить" onclick="adjust('+j+',1)">+</button></div></div>').join('')+(data.cart.length?'<div class="bar"><h3>'+total()+'</h3><button class="btn" onclick="checkout()">Самовывоз</button></div>':'<p>Корзина пуста.</p>')+'<button onclick="modal.close();location.hash=\'catalog\'">Продолжить покупки</button>')
}
function checkout(){
 const day=dateISO(new Date(Date.now()+86400000))
 openBox('<h2>Самовывоз</h2><form><label>Дата<input type="date" min="'+day+'" value="'+day+'" required></label><label>Время<select><option>11:00–15:00</option><option>15:00–19:00</option></select></label><p>Демо. Заказ не отправляется, оплата не требуется.</p><div class="row"><button type="button" onclick="basket()">Назад</button><button class="btn">Подтвердить за '+total()+'</button></div></form>')
 q('form',modal).onsubmit=e=>{e.preventDefault();const [date,time]=e.target.elements;openBox('<h2>Демозаказ готов</h2><p>'+date.value.split('-').reverse().join('.')+', '+time.value+'</p>'+data.cart.map(c=>'<p>'+goods[c.i][0]+' × '+c.qty+'</p>').join('')+'<h3>'+total()+'</h3>');data.cart=[];render()}
}
render();route()

let piece=0
function showPiece(step){
 piece=(piece+step+2)%2
 const i=piece*4
 q('#piece').innerHTML='<a href="#item'+i+'">'+pic(i)+'<div><h3>'+goods[i][0]+'</h3><span>'+goods[i][4]+'</span><strong>'+fmt(goods[i][2])+' ↗</strong></div></a>'
 all('.spot').forEach((el,j)=>el.classList.toggle('selected',piece===j))
}
showPiece(0)
