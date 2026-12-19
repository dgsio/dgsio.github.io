(() => {
 const btn=document.querySelector('#listen'),Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){btn.hidden=true;return}
 let ctx,bus,loading,on=false,track='',timer,storm;
 const bank={},playing={};
 const scenes=[...document.querySelectorAll('main>section')];
 function label(){
   btn.setAttribute('aria-pressed',String(on));
   btn.title=on?'Выключить звуки Зоны':'Включить звуки Зоны';
   btn.setAttribute('aria-label',btn.title);
 }
 function play(key,volume,loop=true){
   if(!bank[key])return;
   const node=ctx.createBufferSource(),gain=ctx.createGain();
   node.buffer=bank[key];node.loop=loop;gain.gain.value=volume;
   node.connect(gain);gain.connect(bus);node.start();
   if(loop)playing[key]=gain;
 }
 function gain(g,val,delay){
   const t=ctx.currentTime;
   g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(val,t,delay);
 }
 const quiet=()=>!on||document.hidden||!!document.querySelector('dialog[open]');
 function update(){
   if(!ctx)return;
   clearTimeout(timer);
   if(quiet()){
     gain(bus,0,.055);
     timer=setTimeout(()=>{if(quiet())ctx.suspend().catch(()=>{})},350);
     return;
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   let node=scenes.filter(el=>el.getBoundingClientRect().top<=innerHeight*.47).pop()||scenes[0];
   track=node.id==='top'&&Number(node.dataset.slide)?'outside':node.id;
   const camp=track==='top'||track==='community';
   const mix={fire:camp?.62:0,guitar:camp?.32:0,wind:camp?.054:track==='news'?.025:.112,radio:track==='news'?.28:0};
   for(const k in playing)gain(playing[k],mix[k],.45);
   gain(bus,1,.16);
 }
 async function start(){
   await Promise.all(['wind','guitar','fire','radio','thunder'].map(async k=>{
     const response=await fetch('zone/sound/'+k+'.mp3');
     if(!response.ok)throw Error('audio');
     bank[k]=await ctx.decodeAudioData(await response.arrayBuffer());
   }));
   for(const key of ['wind','guitar','fire','radio'])play(key,0);
 }
 btn.onclick=async()=>{
   try{
    on=!on;label();
    if(on){
      if(!ctx){ctx=new Context();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
      await ctx.resume();
      loading=loading||start();await loading;
    }
    update();
   }catch{on=false;loading=null;label();btn.title='Не удалось загрузить звук. Повторить';btn.setAttribute('aria-label',btn.title)}
 };
 let tick=false;
 addEventListener('scroll',()=>{if(!on||tick)return;tick=true;requestAnimationFrame(()=>{tick=false;update()})},{passive:true});
 document.addEventListener('visibilitychange',update);
 const obs=new MutationObserver(update);
 document.querySelectorAll('dialog,.hero').forEach(el=>obs.observe(el,{attributes:true,attributeFilter:['open','data-slide']}));
 document.addEventListener('zone:storm',()=>{if(quiet())return;clearTimeout(storm);storm=setTimeout(()=>{if(!quiet()&&track==='top')play('thunder',.21,false)},1750)});
})();
