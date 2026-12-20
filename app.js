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
 $('.hero').dataset.slide=slide;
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
function showPatch(){
 byId('patch-info')?.remove()
 if(!data.smartPatch)return
 const note=document.createElement('p');
 note.id='patch-info';note.textContent='База '+data.smartPatch.base+' · Патч '+data.smartPatch.id+' — '+data.smartPatch.info+'. В игре открой «Обновления» → «Проверить обновления».';
 note.style.cssText='font-size:14px;line-height:1.35;color:#e5c290;margin:8px 0';
 byId('downloads').after(note);
}
showPatch();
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
const modeArt=['station','ships','marsh','loop','survival','guide','expedition','war','flag','global','arena','online','allin','lands','story','winter'];
const route=groups.flatMap(([,items],group)=>items.map((item,index)=>({item,group,index})));
const fmt=i=>String(i).padStart(2,'0');
let activeMode=-1;
function story(group,index=0){
 const next=route.findIndex(r=>r.group===group&&r.index===index);
 if(next<0||next===activeMode)return;
 const [name,body,note]=route[next].item;
 const art=i=>'zone/'+modeArt[i]+'.webp';
 const tabs=all('.tabs button');
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)));
 const host=byId('stories');
 if(route[activeMode]?.group!==group){
  host.replaceChildren();
  groups[group][1].forEach(([label],k)=>{
   const b=make('button'),pic=make('img'),slot=next-index+k;
   b.type='button';b.setAttribute('aria-label',label);
   pic.loading='lazy';pic.src=art(slot);pic.alt='';
   b.append(pic,make('span',label));b.onclick=()=>story(group,k);host.append(b);
  });
 }
 activeMode=next;
 for(const [i,b] of [...host.children].entries())b.setAttribute('aria-pressed',String(i===index));
 const paint=byId('paint'),layer=make('img');
 const mode=modeArt[next];paint.parentElement.dataset.mode=mode;
 layer.alt='';layer.loading=next===0?'lazy':'eager';layer.decoding='async';
 for(const prev of [...paint.children]) if(!prev.classList.contains('present'))prev.remove();
 layer.onload=()=>{
   if(activeMode!==next||layer.parentElement!==paint)return;
   requestAnimationFrame(()=>layer.classList.add('present'));
   for(const old of [...paint.children])if(old!==layer)setTimeout(()=>old.remove(),720);
 };
 layer.onerror=()=>layer.remove();
 layer.src=art(next);paint.append(layer);
 byId('story-title').textContent=name;
 byId('story-body').textContent=body;
 byId('story-note').textContent=note||'';
 byId('position').textContent=fmt(next+1)+' / '+fmt(route.length);
 if(!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('.mode-detail').animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
}
groups.forEach(([label],i)=>{const btn=make('button',label);btn.onclick=()=>story(i);byId('mode-tabs').append(btn)});story(0);
function moveMode(step){const m=route[(activeMode+step+route.length)%route.length];story(m.group,m.index)}
$('.modenav .prev').onclick=()=>moveMode(-1);
$('.modenav .next').onclick=()=>moveMode(1);
swipe($('#modes'),moveMode);
const viewer=byId('viewer'),stage=$('.stage'),shots=data.gallery;
let current=0,expanded=false;
function zoom(state){stage.classList.toggle('zoom',state);byId('scale').textContent=state?'−':'＋';byId('scale').setAttribute('aria-label',state?'Уменьшить кадр':'Увеличить кадр')}
function frame(i){
 current=(i+shots.length)%shots.length;const pic=shots[current];zoom(false);stage.firstChild.src=pic.src;stage.firstChild.alt=pic.alt;
 byId('caption').textContent=(current+1)+' / '+shots.length+'   ·   '+pic.title;
}
function showShot(i){frame(i);openDialog('viewer')}
let featured=0;
function feature(index){
 featured=(index+shots.length)%shots.length;
 const items=all('.carousel img');
 items.forEach((img,j)=>{
   const shot=shots[(featured+j-1+shots.length)%shots.length];
   img.src=j===1?shot.src:shot.thumb;
   img.alt=j===1?shot.alt:'';
 });
 if(index!==0&&!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)items[1].animate([{opacity:.55},{opacity:1}],{duration:285});
 byId('roll-number').textContent=fmt(featured+1)+' / '+fmt(shots.length);
 byId('shot-name').textContent=shots[featured].title;
}
feature(0);
$('.main-shot').onclick=()=>showShot(featured);
$('.side-shot.prev').onclick=()=>feature(featured-1);
$('.side-shot.next').onclick=()=>feature(featured+1);
swipe($('.carousel'),d=>feature(featured+d));
$('.carousel').addEventListener('keydown',e=>{if(e.key==='ArrowRight')feature(featured+1);if(e.key==='ArrowLeft')feature(featured-1)});
$('[data-shot]').onclick=()=>showShot(0);
byId('all').onclick=()=>{
 const grid=byId('photos');
 if(!grid.children.length)shots.forEach((s,i)=>{
  const b=make('button',null,'shot'),img=make('img');
  img.src=s.thumb;img.alt=s.title;img.loading='lazy';b.append(img);b.onclick=()=>showShot(i);grid.append(b);
 });
 expanded=!expanded;grid.hidden=!expanded;
 byId('all').setAttribute('aria-expanded',String(expanded));
 byId('all').firstChild.textContent=expanded?'Свернуть ':'Все скриншоты ';
};
byId('scale').onclick=stage.onclick=()=>zoom(!stage.classList.contains('zoom'));
$('#viewer .next').onclick=()=>frame(current+1);$('#viewer .prev').onclick=()=>frame(current-1);
swipe(stage,step=>{if(!stage.classList.contains('zoom'))frame(current+step)});
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight')frame(current+1);if(e.key==='ArrowLeft')frame(current-1)});
function showNews(){
const list=byId('latest'),opened=list.children.length?[...list.children].findIndex(x=>x.open):0;
list.replaceChildren();
const news=[
 ['2026-12-25','Сезонное событие «Тёплый след»','С 25 декабря по 10 января включительно на Кордоне пройдёт зимняя смена. Восстанови связь между укрытиями и проведи людей сквозь метель.'],
 ...data.history.slice(0,1).map(([v,d,s])=>[d,v==='2.2 (721)'?'Выживание 2.0 и HD-карты · '+v:'Обновление '+v,s]),
 ['2026-12-14','Лобби, тайники и КПК · 2.0 (558)','В онлайне обновились лобби и контакты в КПК. В классических режимах на занятых базах загорается огонь, а на экране видно, сколько очков перков осталось.']
];
news.forEach(([date,title,body],i)=>{
 const row=make('details'),head=make('summary'),time=make('time',date.split('-').reverse().join('.'));time.dateTime=date;
 head.append(time,make('span',title));row.name="bulletin";row.open=i===opened;row.append(head,make('p',body));byId('latest').append(row);
});
}
showNews();
window.addEventListener('dgs-release',()=>{
 const badge=$('[data-build]'),version=byId('bug-form').elements.version;
 if(version.value===badge.textContent)version.value=data.build;
 badge.textContent=data.build;
 builds.forEach((link,i)=>{
  const f=data.downloads[i];
  link.href=f.url;
  link.querySelector('small').textContent=f.version+' · '+sizes(f.bytes)
 });
 showPatch();showNews();
});
function handleHash(){
 const id=location.hash.slice(1);
 if(['download','report','viewer','trailer'].includes(id)){if(id==='viewer')frame(0);openDialog(id)}
 if(id==='dlc'){story(4);byId('modes').scrollIntoView()}
 if(/^(patch-\d+|install|requirements|update-archive)$/.test(id))location.replace('archive.html#'+id);
}
addEventListener('hashchange',handleHash);handleHash();
const form = byId("bug-form");
const endpoint = 'https://dckhoeaveaikckwspbzv.supabase.co/functions/v1/dgs-reports';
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

async function attachment(file){
 if(!file?.size)return '';
 if(file.size>12000000)throw Error('Выбери файл до 12 МБ.');
 if(/\.(txt|log)$/i.test(file.name)){
  if(file.size>96000)throw Error('Журнал должен быть до 96 КБ.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes.includes(0))throw Error('Нужен текстовый журнал UTF-8.');
  return 'data:text/plain;base64,'+btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''));
 }
 if(!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error('Подойдут JPG, PNG, WebP, TXT или LOG.');
 const img=await createImageBitmap(file);
 try{
 const c=document.createElement('canvas'),s=Math.min(1,1600/Math.max(img.width,img.height));
 c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 for(const q of [.84,.65,.45]){
 const jpeg=c.toDataURL('image/jpeg',q);
 if(jpeg.startsWith('data:image/jpeg;')&&jpeg.length<1050000)return jpeg;
 }
 throw Error('Уменьши скриншот.');
 }finally{img.close()}
}
const backup=byId('backup-report');
const collect=()=>Object.fromEntries([...new FormData(form)].filter(([,v])=>typeof v==='string').map(([k,v])=>[k,v.trim()]));
backup.onclick=()=>saveReport({...collect(),createdAt:new Date().toISOString()});
form.addEventListener('input',()=>{status.textContent=''});
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(submit.disabled)return;
 const report=collect();
 if(!report.version||!report.problem){status.textContent='Заполни версию и описание ошибки.';return}
 submit.disabled=true;backup.hidden=true;
 status.textContent='Подготовка…';
 try{
 try{report.attachment=await attachment(byId('evidence').files[0])}
 catch(err){status.textContent=err.name==='Error'?err.message:'Не удалось прочитать файл.';return}
 status.textContent='Отправляем…';
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report),signal:AbortSignal.timeout(30000)});
 if(response.status===429){status.textContent='Лимит обращений. Попробуй позже.';backup.hidden=false;return}
 const result=await response.json();
 if(!response.ok||!Number.isSafeInteger(result.id))throw Error();
 form.reset();form.elements.version.value=data.build;
 status.textContent='Принято в обработку · DGS-'+result.id;
 }catch{status.textContent='Не удалось подтвердить отправку. Повтори попытку или сохрани текст.';backup.hidden=false}
 finally{submit.disabled=false}
});