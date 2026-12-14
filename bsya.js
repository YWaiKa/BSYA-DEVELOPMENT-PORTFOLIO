const cases=[
['brut','BRUT','Архитектурное бюро','Как показать и масштаб квартала, и частный дом, сохранив единый порядок в архиве?','На обложке можно листать объекты, в архиве отбирать их по типу, городу и году. Я оставил песочный фон и строгую сетку, чтобы фактуры фасадов читались при разном освещении.','Откройте объект и переключите язык. Описание и навигация изменятся без потери места в галерее.'],
['mori','MORI','Японская идзакая','Гостю нужно выбрать блюда и понять, где сесть компанией.','В меню совместил фильтры по составу и остроте. В форме сначала спрашиваю дату и количество гостей. От них зависят свободные часы и зоны.','Выберите четверых гостей. Стойка исчезнет из списка. Итоговый план можно скачать, реальный столик не бронируется.'],
['object','OBJECT','Мебель и декор','Как сравнить несколько похожих предметов и сохранить разные комплектации одного кресла?','Студийные снимки держат общий масштаб карточек. Сравнение показывает размеры, материалы и цены базовых моделей. Корзина учитывает каждый вариант отдельно.','Добавьте два размера одной модели, перезагрузите страницу и выберите самовывоз. Оплата отключена.'],
['pulse','PULSE','Финансы фрилансера','Доходы от проектов приходят в разных валютах. Важно видеть остаток на дату и находить конкретный платёж.','График учитывает начальный баланс, доходы и расходы за выбранный период. Поиск ограничивает только список операций. У каждого счёта своя валюта.','Смените счёт, задайте даты и выгрузите отфильтрованные операции в CSV. Данные демонстрационные и остаются в браузере.']]
function preview(c){return '<a class="frame" aria-label="Открыть '+c[1]+'" href="'+c[0]+'.html"><iframe loading="lazy" tabindex="-1" aria-hidden="true" title="'+c[1]+'" src="'+c[0]+'.html"></iframe></a>'}
if(q('.works')){
 const works=q('.works')
 works.innerHTML=cases.map(c=>'<article>'+preview(c)+'<div class="bar"><div><h3>'+c[1]+'</h3><p>'+c[2]+'</p></div><nav><a href="case.html?id='+c[0]+'">Кейс</a><a href="'+c[0]+'.html">На сайт ↗</a></nav></div></article>').join('')
 for(const toggle of all('[data-view]'))toggle.onclick=()=>{
  works.classList.toggle('compact',toggle.dataset.view==='list')
  for(const b of all('[data-view]'))b.setAttribute('aria-pressed',b===toggle)
 }
 const art=q('.intro img')
 if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 q('.intro').onpointermove=e=>art.style.transform='perspective(950px) rotateY('+((e.clientX/innerWidth-.5)*16)+'deg) rotateX('+((.5-e.clientY/innerHeight)*10)+'deg)'
 q('.intro').onpointerleave=()=>art.style.transform=''
 }
}else{
 const i=Math.max(0,cases.findIndex(c=>c[0]===new URLSearchParams(location.search).get('id'))),c=cases[i],next=cases[(i+1)%4]
 document.title=c[1]+' | BSYA'
 q('#case').innerHTML='<a href="index.html#work">← Все проекты</a><div class="bar"><h1>'+c[1]+'</h1><a class="btn" href="'+c[0]+'.html">Открыть сайт ↗</a></div><p>'+c[2]+'</p><div class="row"><button onclick="resizeDemo(false)">Компьютер</button><button onclick="resizeDemo(true)">Телефон</button></div>'+preview(c)+'<section class="split"><div><h3>Задача</h3><p>'+c[3]+'</p></div><div><h3>Решение</h3><p>'+c[4]+'</p></div></section><section class="stack"><h3>Что попробовать</h3><p>'+c[5]+'</p></section><a id="next" href="case.html?id='+next[0]+'">Дальше / '+next[1]+' ↗</a>'
 resizeDemo(innerWidth<680)
}
function resizeDemo(mobile){
 q('.frame').classList.toggle('phone',mobile)
 all('#case button').forEach((b,j)=>b.setAttribute('aria-pressed',j===Number(mobile)))
 scaleFrame(q('.frame'))
}
function scaleFrame(box){
 const mobile=box.classList.contains('phone'),w=mobile?390:1100,frame=box.firstChild
 frame.width=w;frame.height=mobile?820:710;frame.style.transform='scale('+box.clientWidth/w+')'
}
for(const box of all('.frame')){scaleFrame(box);new ResizeObserver(()=>scaleFrame(box)).observe(box)}
