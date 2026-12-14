let en=read('language',false),active=0,filters=[0,0,0]
const t=(ru,eng)=>en?eng:ru
const works=[
['Садовые террасы','Garden Terraces',1,1,1,'Корпуса обрамляют зелёный двор. Глубокие лоджии защищают квартиры от полуденного солнца, а светлый травертин отражает мягкий вечерний свет.','Residential blocks frame a shared garden. Deep loggias shelter rooms from midday sun while pale travertine reflects the evening light.'],
['Лесная консоль','Forest House',2,2,2,'Дом опирается на склон в двух точках. Под нависающим этажом остаётся сухая терраса, а из спальни видны кроны сосен.','Two supports anchor the house to the slope. The cantilever shelters a terrace and brings the bedroom level with the pines.'],
['Белая бухта','White Bay',2,1,3,'Низкая стена закрывает террасу от улицы. За ней открывается вид на море. Спальни и гостиная выходят к одному бассейну.','A low wall screens the terrace from the street. Beyond it the view opens to the sea. Bedrooms and living room share a pool terrace.'],
['Двор галереи','Gallery Court',3,2,1,'Ритм кирпичных арок задаёт маршрут между залами. Во дворе можно выставлять крупные работы при естественном свете.','Brick arches mark the route between galleries. The courtyard accommodates large works in natural light.']]
const nameOf=i=>works[i][+en]
const photo=i=>'<span class="photo '+(i?'crop':'')+'" role="img" aria-label="'+nameOf(i)+'" style="--pos:'+([0,.5,50,99.5][i])+'%"></span>'
function meta(i){return works[i].slice(2,5).map((v,j)=>sets()[j][v]).join(' / ')}
function sets(){return [t(['Все типы','Жилой комплекс','Частный дом','Культура'],['All types','Housing','House','Culture']),[t('Все годы','All years'),'2026','2025'],t(['Все города','Сочи','Выборг','Геленджик'],['All cities','Sochi','Vyborg','Gelendzhik'])]}
function cover(){
 const link='#project'+active
 const next=(active+1)%works.length
 q('.cover').innerHTML='<div class="plate"><a href="'+link+'">'+photo(active)+'</a><div class="bar"><a href="'+link+'"><h1>'+nameOf(active)+' ↗</h1></a><span>'+meta(active)+'</span></div></div><div class="directory"><div class="bar"><span>0'+(active+1)+' / 04</span><div class="row"><button aria-label="'+t('Назад','Previous')+'" onclick="move(-1)">←</button><button aria-label="'+t('Далее','Next')+'" onclick="move(1)">→</button></div></div><p>'+works[active][5+Number(en)]+'</p><button class="pick" onclick="move(1)">'+photo(next)+'<span>'+t('Далее','Next')+' / '+nameOf(next)+' →</span></button></div>'
}
function move(d){const index=all('.directory button').indexOf(document.activeElement);active=(active+d+4)%4;cover();all('.directory button')[index]?.focus({preventScroll:true})}
function list(){
 q('.grid').innerHTML=works.map((w,i)=>filters.every((v,j)=>!v||w[j+2]===v)?'<a href="#project'+i+'">'+photo(i)+'<h3>'+nameOf(i)+' ↗</h3>'+meta(i)+'</a>':'').join('')||t('Совпадений нет. Измените фильтры.','No matches. Change the filters.')
}
function route(){
 if(modal.open)modal.close()
 if(!/^#project[0-3]$/.test(location.hash))return
 const i=+location.hash.at(-1)
 active=i;cover()
 openBox('<h2>'+nameOf(i)+'</h2>'+meta(i)+photo(i)+'<p class="text">'+works[i][5+Number(en)]+'</p><div class="row"><a class="btn" href="#project'+((i+1)%4)+'">'+t('Следующий объект','Next project')+' ↗</a><button onclick="language()">'+t('English','Русский')+'</button></div>',t('Закрыть','Close'))
}
modal.onclose=()=>{if(!modal.open&&location.hash.startsWith('#project'))history.replaceState(null,'',location.pathname)}
function language(){en=!en;save('language',en);draw()}
function draw(){
 if(q('.skip'))q('.skip').textContent=t('К содержанию','Skip to content')
 document.documentElement.lang=en?'en':'ru'
 document.title='BRUT / '+t('Архитектурное бюро','Architecture practice')
 q('header').innerHTML='<a class="logo" href="#">BRUT</a><span class="byline">'+t("Архитектура и интерьеры","Architecture and interiors")+'</span><nav><a href="#archive">'+t('Проекты','Projects')+'</a><a href="#office">'+t('Бюро','Practice')+'</a><a href="#notes">'+t('Журнал','Journal')+'</a></nav><button onclick="language()">'+t('EN','RU')+' ↗</button>'
 q('main').innerHTML='<section class="cover"></section><section id="archive"><h2>'+t('Архив проектов','Project index')+'</h2><div class="row" id="filters">'+sets().map((a,i)=>'<select aria-label="'+a[0]+'" onchange="filters['+i+']=+this.value;list()">'+opt(a)+'</select>').join('')+'<button onclick="filters=[0,0,0];draw()">'+t('Сбросить','Reset')+'</button></div><div class="grid"></div></section><section id="office" class="split"><h2>'+t('Бюро','Practice')+'</h2><div><p>'+t('BRUT проектирует здания и интерьеры. Мы начинаем с прогулки по участку. Отмечаем, откуда дует ветер, куда падает тень и где люди привыкли ходить.','BRUT designs buildings and interiors. We start by walking the site, mapping wind, shadows and the paths people already take.')+'</p><details><summary>'+t('Архитектура','Architecture')+'</summary><p>'+t('Сравниваем варианты посадки здания, выбираем конструкцию и готовим рабочую документацию.','We compare site layouts, choose a structure and prepare construction documents.')+'</p></details><details><summary>'+t('Интерьеры','Interiors')+'</summary><p>'+t('Проверяем планировку на повседневных маршрутах. Подбираем свет, отделку и мебель по образцам.','We test layouts against everyday routines and select lighting, finishes and furniture from samples.')+'</p></details></div></section><section id="notes"><h2>'+t('Журнал','Journal')+'</h2>'+[0,3].map(i=>'<details><summary>'+t(i?'Кирпич и акустика двора':'Зачем лоджии глубина',i?'Brick and courtyard acoustics':'The depth of a loggia')+'</summary><p>'+t(i?'В пустом дворе звук шагов отражается от двух стен. В галерее мы разделили длинный фасад аркадой. За каждой аркой есть углубление с деревянной скамьёй. Так вдоль двора появилась вторая, более тихая линия движения.':'В июне солнце стоит высоко, и плита лоджии затеняет стекло. Зимой луч проходит под плитой и попадает в глубину комнаты. Поэтому для южного и западного фасадов мы проверяли тень отдельно.',i?'Footsteps bounce between the walls of an empty court. An arcade breaks up the long facade. A recessed timber bench behind each arch creates a quieter route around the perimeter.':'In June the slab shades the glass. In winter the lower sun reaches deep into the room. We studied the shadows on the south and west facades separately.')+'</p><a href="#project'+i+'">'+nameOf(i)+' ↗</a></details>').join('')+'</section>'
 q('footer').innerHTML='<a href="index.html#work">← BSYA Development</a>'+t('Концепт архитектурного бюро','Architecture concept')
 all('select').forEach((el,i)=>el.value=filters[i])
 cover();list();route()
}
window.onhashchange=route;draw()
