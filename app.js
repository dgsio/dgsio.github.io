"use strict";
const data=window.DGS, byId=id=>document.getElementById(id);
const $=sel=>document.querySelector(sel), all=sel=>[...document.querySelectorAll(sel)];
const make=(tag,txt,cls)=>{let el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el};
function safeWebUrl(str){try{let u=new URL(str);return u.protocol==='https:'?u.href:null}catch{return null}}
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const menu=state=>{document.body.classList.toggle('menu',state);byId('burger').setAttribute('aria-expanded',String(state))};
byId('burger').onclick=()=>menu(!document.body.classList.contains('menu'));
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const sections=all('main>section');
function onScroll(){
 document.body.classList.toggle('scrolled',scrollY>45);
 const active=innerHeight+scrollY>=document.documentElement.scrollHeight-4?'community':sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.32).pop()?.id||'top';
 all('nav a').forEach(el=>{el.classList.toggle('active',el.hash==='#'+active);if(el.classList.contains('active'))el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{if(innerWidth>930)menu(false);onScroll()});onScroll();
const slides=['fire','zone','rail'];let slide=0;
function switchScene(step){
 slide=(slide+step+3)%3;
 const land=$('.land');
 if(land.children.length===1){
  for(const name of slides.slice(1)){
   const pic=make('picture');
   pic.innerHTML='<source media="(max-width:680px)" srcset="'+name+'-s.webp"><img alt="" src="'+name+'.webp">';
   land.append(pic);
  }
 }
 all('.land picture').forEach((el,i)=>el.classList.toggle('on',i===slide));
 $('.switch b').textContent='0'+(slide+1);$('.switch i').style.transform='translateX('+slide*100+'%)';
}
$('.switch .next').onclick=()=>switchScene(1);$('.switch .prev').onclick=()=>switchScene(-1);
function swipe(el,cb){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.7)cb(dx<0?1:-1)},{passive:true});
}
swipe($('.hero'),switchScene);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<(innerWidth>700?33:12);i++){
  const ember=make('i');ember.style.cssText='left:'+Math.random()*99+'%;animation-delay:-'+Math.random()*18+'s;animation-duration:'+(7+Math.random()*12)+'s;scale:'+(Math.random()+.28);
  $('.embers').append(ember);
 }
 new IntersectionObserver(([entry])=>all('.embers i').forEach(el=>el.style.animationPlayState=entry.isIntersecting?'running':'paused')).observe($('.hero'));
}
const video=$('video');
function openDialog(id){
 menu(false);const box=byId(id);if(!box.open)box.showModal();
 if(id==='trailer')video.play().catch(()=>{});
}
all('[data-open]').forEach(btn=>btn.onclick=()=>openDialog(btn.dataset.open));
all('dialog').forEach(box=>{
 box.querySelector('.close').onclick=()=>box.close();
 box.addEventListener('click',e=>{if(e.target!==box)return;const b=box.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)box.close()});
 box.addEventListener('close',()=>{if(location.hash==='#'+box.id)history.replaceState(null,'',location.pathname+location.search)});
});
byId('trailer').addEventListener('close',()=>video.pause());
if(safeWebUrl(data.telegramUrl))byId('telegram-link').href=data.telegramUrl;else byId('telegram-link').remove();
byId('bug-form').elements.version.value=data.build;
$('[data-build]').textContent=data.build;
const sizes=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(n/1e6)+' МБ';
const builds=data.downloads.map(entry=>{
 const win=/windows/i.test(entry.title),small=/armv7|32\s*бит/i.test(entry.title);
 const id=win?'win':small?'arm32':'arm64';
 const link=make('a',null,'row');link.dataset.platform=id;
 const url=safeWebUrl(entry.url);if(url)link.href=url;
 const name=win?'Windows x64':small?'Android 32-bit':'Android 64-bit';
 link.innerHTML=icon(win?'win':'and')+'<span><strong>'+name+'</strong><small></small><small>'+(win?'ZIP · онлайн и офлайн':small?'APK · только офлайн':'APK · онлайн и офлайн')+'</small></span><span class="button">'+icon('dl')+(url?'Скачать':'Недоступно')+'</span>';
 link.querySelector('small').textContent=entry.version+' · '+sizes(entry.bytes);
 byId('downloads').append(link);return link;
});
async function suggest(){
 const ua=navigator.userAgent,plat=navigator.userAgentData?.platform||navigator.platform;
 let hint='';const isAndroid=/android/i.test(ua+' '+plat),isWindows=/windows|win32|win64/i.test(plat+' '+ua);
 if(isAndroid){
  hint=/armv7|armeabi/i.test(ua+' '+plat)?'arm32':'arm64';
  try{const info=await navigator.userAgentData?.getHighEntropyValues(['bitness','architecture','model']);if(info?.bitness==='32')hint='arm32';if(info?.bitness==='64'||/^SM-S92[168]/.test(info?.model||''))hint='arm64'}catch{}
 }else if(isWindows&&!/Win32; x86|Windows Phone/i.test(ua))hint='win';
 const selected=builds.find(row=>row.dataset.platform===hint);
 if(selected)selected.querySelector('span').prepend(make('em','Рекомендуем'));
 byId('choice').textContent=hint==='arm32'?'Для 32-битной системы подойдёт ARMv7. Если устройство поддерживает ARM64, выбирай 64-bit для игры по сети.':isWindows?'Для Windows нужна 64-битная система. Распакуй ZIP целиком и запусти DGS.exe.':'Для большинства современных телефонов подходит Android 64-bit. Для 32-битной системы выбирай ARMv7.';
}
suggest();
const groups=[
 ['Сюжет',[...data.modeGroups[0].modes,['Петля','Возвращайся в убежище между витками и ищи выход из петли. У истории шесть концовок и русская актёрская озвучка.']]],
 ['Вылазки',[['Выживание 2.0','Держи оборону против волн мутантов. Выбери специализацию и распредели припасы. Сила обычных волн меняется вместе с отрядом.'],['Проводник','Бери заказы на сопровождение и проводи людей через опасные переходы между локациями.'],data.modeGroups[1].modes[1]]],
 ['Группировки',data.modeGroups[2].modes],
 ['Онлайн',[['Онлайн','Собери комнату, выбери стартовую локацию и договорись о перемирии или вступай в бой. Тестовый режим доступен на Android 64-bit и Windows x64.'],data.modeGroups[3].modes[1]]],
 ['Дополнения',[['Новые земли','Пройди «Последний сигнал», сразись на «Арене» или возьми заказ у «Контрактника». В «Пустоши» придётся отбиваться от волн противников.'],['История Скифа','Начни на Малой Зоне. В этой кампании у Скифа свой КПК, а в пути нужно следить за голодом, жаждой и сном. Доступен и «Захват Зоны».'],['Тёплый след','С 25 декабря 2026 года по 10 января 2027 года. Метель оборвала связь между укрытиями. Верни свет на дорогу и выведи смену к огню.']]]
];
function story(g){
 all('.tabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===g)));
 byId('stories').replaceChildren();
 groups[g][1].forEach(([name,body,note],j)=>{
  const item=make('details');item.name='story';item.open=j===0;item.append(make('summary',name+(note?' · '+note:'')),make('p',body));byId('stories').append(item);
 });
}
groups.forEach(([label],i)=>{const btn=make('button',label);btn.onclick=()=>story(i);byId('mode-tabs').append(btn)});story(0);
const viewer=byId('viewer'),stage=$('.stage'),shots=data.gallery;
let current=0,expanded=false;
function zoom(state){stage.classList.toggle('zoom',state);byId('scale').textContent=state?'−':'＋';byId('scale').setAttribute('aria-label',state?'Уменьшить кадр':'Увеличить кадр')}
function frame(i){
 current=(i+shots.length)%shots.length;const pic=shots[current];zoom(false);stage.firstChild.src=pic.src;stage.firstChild.alt=pic.alt;
 byId('caption').textContent=(current+1)+' / '+shots.length+'   ·   '+pic.title;
}
function showShot(i){frame(i);openDialog('viewer')}
function grid(){
 byId('photos').replaceChildren();
 (expanded?shots.map((_,i)=>i):[5,2,8,7]).forEach(i=>{
  let b=make('button',null,'shot'),img=make('img');img.src=shots[i].thumb;img.alt=shots[i].title;img.loading='lazy';b.append(img);b.onclick=()=>showShot(i);byId('photos').append(b);
 });
}
grid();$('.shot[data-shot]').onclick=()=>showShot(0);
byId('all').onclick=()=>{expanded=!expanded;$('.feature').classList.toggle('expanded',expanded);grid();byId('all').innerHTML=(expanded?'Свернуть':'Все скриншоты')+icon('arrow');if(!expanded)byId('gallery').scrollIntoView()};
byId('scale').onclick=stage.onclick=()=>zoom(!stage.classList.contains('zoom'));
$('#viewer .next').onclick=()=>frame(current+1);$('#viewer .prev').onclick=()=>frame(current-1);
swipe(stage,step=>{if(!stage.classList.contains('zoom'))frame(current+step)});
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight')frame(current+1);if(e.key==='ArrowLeft')frame(current-1)});
const news=[
 ['2026-12-25','Сезонное событие «Тёплый след»','С 25 декабря по 10 января включительно на Кордоне пройдёт зимняя смена. Восстанови связь между укрытиями и проведи людей сквозь метель.'],
 ...data.history.slice(0,1).map(([v,d,s])=>[d,v==='2.2 (721)'?'Выживание 2.0 и HD-карты · '+v:'Обновление '+v,s]),
 ['2026-12-14','Лобби, тайники и КПК · 2.0 (558)','В онлайне обновились лобби и контакты в КПК. В классических режимах на занятых базах загорается огонь, а на экране видно, сколько очков перков осталось.']
];
news.forEach(([date,title,body])=>{
 const row=make('details'),head=make('summary'),time=make('time',date.split('-').reverse().join('.'));time.dateTime=date;
 head.append(time,make('span',title));row.append(head,make('p',body));byId('latest').append(row);
});
function handleHash(){
 const id=location.hash.slice(1);
 if(['download','report','viewer','trailer'].includes(id)){if(id==='viewer')frame(0);openDialog(id)}
 if(id==='dlc'){story(4);byId('modes').scrollIntoView()}
 if(/^(patch-\d+|install|requirements|update-archive)$/.test(id))location.replace('archive.html#'+id);
}
addEventListener('hashchange',handleHash);handleHash();
const form = byId("bug-form");
const endpoint = safeWebUrl(data.reportEndpoint);
const submit = form.querySelector('button[type="submit"]');
const status = byId("form-status");

function saveReport(report) {
  const text = [
    "D.G.S. — сообщение об ошибке", "Дата: " + report.createdAt,
    "Платформа: " + report.platform, "Версия: " + report.version,
    "Режим или локация: " + report.context, "", "Что произошло",
    report.problem, "", "Как повторить", report.steps, ""
  ].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = make("a");
  link.href = url;
  link.download = "DGS-bug-report-" + report.createdAt.slice(0, 10) + ".txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

if (endpoint) {
  submit.textContent = "Отправить отчёт";
  byId("form-intro").textContent = "Укажи версию игры и опиши, как повторить ошибку.";
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const report = Object.fromEntries(
    Array.from(new FormData(form), ([key, value]) => [key, value.trim()])
  );
  if (!report.version || !report.problem) {
    status.textContent = "Заполни версию и описание ошибки.";
    form.elements[report.version ? "problem" : "version"].focus();
    return;
  }
  report.createdAt = new Date().toISOString();
  if (!endpoint) {
    saveReport(report);
    status.textContent = "Отчёт подготовлен. Проверь загрузки браузера.";
    return;
  }
  submit.disabled = true;
  status.textContent = "Отправляем отчёт…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify(report),
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Report rejected");
    form.reset();
    status.textContent = "Отчёт отправлен.";
  } catch {
    saveReport(report);
    status.textContent = "Отправка не удалась. Копия отчёта подготовлена к скачиванию.";
  } finally {
    submit.disabled = false;
  }
});

