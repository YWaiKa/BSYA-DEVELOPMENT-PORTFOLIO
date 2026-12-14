const dishes=[
[1,'Эдамаме','Соевые бобы, морская соль',320,0,1,'соя'],
[1,'Гёдза','Курица, лук, тесто, соевый соус',560,0,0,'глютен, соя'],
[1,'Битые огурцы','Огурец, чили, кунжутное масло',390,1,1,'кунжут'],
[1,'Татаки','Тунец, лайм, кунжут',790,0,0,'рыба, кунжут'],
[2,'Нигири сяке','Лосось, рис, икра',470,0,0,'рыба'],
[2,'Маки каппа','Рис, огурец, нори',340,0,1,''],
[2,'Спайси эби','Креветка, рис, острый майонез',620,1,0,'ракообразные, яйцо'],
[2,'Унаги','Угорь, рис, тамари',690,0,0,'рыба, соя'],
[3,'Тонкоцу','Свинина, пшеничная лапша, яйцо, нори',850,0,0,'глютен, яйцо'],
[3,'Мисо рамен','Тофу, мисо, лапша, грибы, чили',740,1,1,'соя, глютен'],
[3,'Якитори','Куриное бедро, порей, соль',560,0,0,''],
[3,'Донбури','Рис, говядина, яйцо, тамари',820,0,0,'яйцо, соя'],
[3,'Баклажан мисо','Баклажан, мисо, кунжут',490,0,1,'кунжут, соя'],
[4,'Моти','Рисовое тесто, манго, кокос',390,0,1,''],
[4,'Матча-пудинг','Чай матча, сливки, агар',430,0,1,'молоко'],
[5,'Ходзича','Обжаренный зелёный чай',350,0,1,''],
[5,'Юдзу-тоник','Юдзу, тоник, лёд',380,0,1,''],
[5,'Матча латте','Матча, молоко',420,0,1,'молоко']]
const avoid=q('#avoid')
for(const a of new Set(dishes.flatMap(d=>d[6].split(', '))))if(a)avoid.add(new Option(a,a))
function menu(){
 const type=q('#type').selectedIndex,heat=q('#heat').selectedIndex
 q('#dishes').innerHTML=dishes.filter(([k,n,d,p,h,v,a])=>(!type||type===k)&&(!heat||heat===h+1)&&(!q('#veg').checked||v)&&(!avoid.value||!a.includes(avoid.value))).map(([k,n,d,p,h,v,a])=>'<article><div class="bar"><h3>'+n+'</h3>'+fmt(p)+'</div><p>'+d+'</p><small>'+[h?'Острое':'',a?'Аллергены: '+a:''].filter(Boolean).join(' / ')+'</small></article>').join('')||'Ничего не найдено. Сбросьте фильтры.'
}
q('#filters').onchange=menu;q('#filters').onreset=()=>setTimeout(menu);menu()
const labels=['Нигири','Рамен','Гёдза','Зал']
q('.grid').innerHTML=labels.map((n,i)=>'<button aria-label="'+n+'" style="--pos:'+positions(i)+'%" onclick="zoom('+i+')"></button>').join('')
function positions(i){return [.5,50,99.5,50][i]}
function zoom(i){openBox('<h2>'+labels[i]+'</h2>'+(i===3?'<img src="bar.png" alt="Зал">':'<div class="large" style="--pos:'+positions(i)+'%"></div>')+'<div class="bar"><button onclick="zoom('+((i+3)%4)+')">Назад</button><button onclick="zoom('+((i+1)%4)+')">Далее</button></div>')}
let visit={}
function book(step=1){
 const tomorrow=dateISO(new Date(Date.now()+86400000))
 if(step===1&&!visit.date)visit={date:tomorrow,count:2}
 const text=visit.date.split('-').reverse().join('.')+', гостей: '+visit.count
 const times=['17:00','18:30','20:00','21:30'].filter(t=>new Date(visit.date+'T'+t)>new Date())
 const zones=visit.count>2?['В зале','У окна']:['У стойки','У окна','В зале']
 const fields=step===1?'<label>Дата<input type="date" min="'+dateISO(new Date())+'" value="'+visit.date+'" required></label><label>Гостей<input type="number" min="1" max="6" value="'+visit.count+'" required></label>':step===2?'<p>'+text+'</p>'+(times.length?'<label>Время<select>'+times.map(v=>'<option>'+v+'</option>').join('')+'</select></label><label>Зона<select>'+zones.map(v=>'<option>'+v+'</option>').join('')+'</select></label>':'Сегодня свободных мест уже нет. Выберите другую дату.'):'<p>'+text+'</p><h3>'+visit.time+' / '+visit.zone+'</h3>'
 openBox('<h2>'+['','Дата и гости','Время и место','Проверьте детали','План сохранён'][step]+'</h2><form>'+fields+'<small>Демо. Настоящая бронь не создаётся.</small><div class="row">'+(step>1&&step<4?'<button type="button" onclick="book('+(step-1)+')">Назад</button>':'')+(step===2&&!times.length?'':'<button class="btn">'+['','Далее','Проверить','Сохранить на устройстве','Готово'][step]+'</button>')+'</div></form>')
 const form=q('form',modal),els=form.elements
 if(step===2&&times.length){if(times.includes(visit.time))els[0].value=visit.time;if(zones.includes(visit.zone))els[1].value=visit.zone}
 form.onsubmit=e=>{
 e.preventDefault()
 if(step===1)visit={date:els[0].value,count:+els[1].value}
 if(step===2)Object.assign(visit,{time:els[0].value,zone:els[1].value})
 if(step===3)download('Mori.txt','MORI (демо) '+text+' '+visit.time+' '+visit.zone,'text/plain')
 if(step===4){modal.close();return}
 book(step+1)
 }
}

let selection=0
function daily(step){
 selection=(selection+step+3)%3
 const photo=q('#special [role=img]'),name=['Нигири сяке','Тонкоцу','Гёдза'][selection]
 photo.style.backgroundPosition=[.5,50,99.5][selection]+'% 50%'
 photo.setAttribute('aria-label',name)
 q('#special span').textContent=name
}
