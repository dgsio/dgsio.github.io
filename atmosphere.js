// D.G.S. • Живая Зона
(() => {
 const hero=document.querySelector('.hero'), pause=hero.querySelector('.motion');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const fine=matchMedia('(pointer:fine)');
 const pictures=hero.querySelector('.land picture');
 const bg=pictures.querySelector('img');
 const parts=[hero,...document.querySelectorAll('.scene')];
 const visible=new Set();
 const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
 const heat=canvas(94,103),paint=heat.getContext('2d'),fire=paint.createImageData(94,103);
 const table=Float32Array.from({length:65536},()=>Math.random());
 const noise=(x,y)=>{
   let i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;
   x=x*x*(3-2*x);y=y*y*(3-2*y);
   let k=(i+j*256)&65535;
   return (1-y)*((1-x)*table[k]+x*table[(k+1)&65535])+y*((1-x)*table[(k+256)&65535]+x*table[(k+257)&65535]);
 };
 // Hot gas advects upward, wind displaces the finer edges more than the base.
 function burn(t){
   const f=fire.data;
   for(let j=0,k=0;j<103;j++){
     let h=1-j/103,wind=14*h*(noise(37*h*.13,t*1.6)-.38);
     for(let i=0;i<94;i++,k+=4){
       let x=i-47-wind;
       let u=noise(x*.072+12,j*.035+t*3.7),v=noise(x*.146+u*2,j*.072+t*6);
       let d=Math.abs(x+11*(v-.5))/(49-h*31);
       let z=(1-d*.99-h*1.04+(u-.48)*.68+(v-.5)*.49+(noise(x*.34,j*.13+9*t)-.5)*.214)*1.44;
       f[k]=255;f[k+1]=60+196*z;f[k+2]=240*z*z*z;
       f[k+3]=255*Math.min(1,z*4,1.8-2*d,(1-h)*9,h*16);
     }
   }
   paint.putImageData(fire,0,0);
 }
 function plume(){
   let a=canvas(200,150),c=a.getContext('2d'),im=c.createImageData(a.width,a.height);
   for(let j=0,k=0;j<a.height;j++)for(let i=0;i<a.width;i++,k+=4){
    let u=i/100-1,v=j/75-1;
    let n=.48*noise(i*.03,j*.04)+.33*noise(i*.074,j*.082)+.19*noise(i*.18,j*.17);
    im.data.set([185,195,205,Math.max(0,1-u*u-v*v)**2*n*n*238],k);
   }
   c.putImageData(im,0,0);return a;
 }
 let haze;
 function light(c,x,y,r,color,amount,squash=1){
    c.save();c.translate(x,y);c.scale(1,squash);
    let g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color+amount+')');g.addColorStop(.42,color+(amount*.39)+')');g.addColorStop(1,color+'0)');
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
 }
 const warm='rgba(255,111,24,',sun='rgba(255,199,89,',blue='rgba(172,207,255,';
 function sparks(c,x,y,t,n,s){
   c.save();c.translate(x,y);c.scale(s,s);
   for(let i=0;i<n;i++){
     let q=table[i],k=(q+t*(.16+.38*table[99+i]))%1;
     let dx=(table[i+63]-.5)*51+k*(q*110-44)+Math.sin(i+k*8)*k*15+5*Math.sin(i+k*17)*k,dy=-Math.pow(k,.83)*(58+table[i+159]*132);
     c.globalAlpha=Math.sin(k*Math.PI)**.9*(.38+.52*noise(i,t*6));
     c.strokeStyle=q>.65?'#ffe593':'#ff751a';c.lineWidth=.29+table[i+463]*.8;
     c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+Math.sin(i+k*8)*1.5,dy-.3-table[i+8]*2.05);c.stroke();
   }
   c.restore();
 }
 function drift(c,x,y,w,h,t){
   for(let i=0;i<4;i++){
    let p=t*.113+i*6;c.globalAlpha=.35+.17*Math.sin(p*1.1);
    c.drawImage(haze,x+w*(.16*Math.sin(p)+i*.23-.29),y+.24*h*Math.cos(p*1.6),.85*w,h);
   }
   c.globalAlpha=1;
 }
 function camp(c,t){
   const flick=.39+.56*noise(17,t*5)+.1*Math.sin(t*23);
   c.globalCompositeOperation='screen';
   drift(c,310,86,335,59,t);
   for(let i=0;i<6;i++){
     let p=(i/6+t*.142)%1;
     c.globalAlpha=.42*Math.sin(Math.PI*p);
     c.drawImage(haze,490+p*10+12*Math.sin(i+t)-p*42,229-p*172,49+p*119,62+p*112);
   }
   c.globalAlpha=1;
   light(c,518,251,131,warm,flick*.245);
   light(c,427,203,75,warm,.16*flick);
   light(c,587,185,63,warm,.21*flick);
   light(c,647,158,51,warm,.08*flick);
   light(c,499,290,95,sun,.18*flick,.27);
   c.globalCompositeOperation='source-over';
   light(c,518,208,38,'rgba(117,64,37,',.49-flick*.29,1.25);
   burn(t);
   c.globalAlpha=.47;
   c.drawImage(heat,482,265-(58+23*flick),65,58+23*flick);
   c.globalAlpha=1;c.globalCompositeOperation='screen';
   light(c,514,249,47,sun,.32*flick);
   sparks(c,511,250,t,43,.93);
   // A dim distant, single lightning pulse behind the radar.
   stormLight(c,t,495,39);drift(c,358,5,338,60,t*.51);
   let a=t%23-8.8,strike=Math.exp(-a*a*9);
   if(strike>.009){
    light(c,496,45,158,blue,strike*.32,.7);
    c.globalAlpha=strike*.54;c.strokeStyle='#c9dafe';c.lineWidth=.66;
    c.beginPath();c.moveTo(508,6);
    for(let i=1;i<34;i++)c.lineTo(508-.87*i+3*Math.sin(.63*i)+3.6*table[183+i],6+i*1.54);
    c.stroke();c.globalAlpha=1;
   }
 }
 // Flex the free hem around the fixed pole. Canvas samples only the interior of the fabric.
 function cloth(c,img,t){
   c.save();c.globalCompositeOperation='source-over';
   c.beginPath();c.moveTo(348,130);c.lineTo(396,86);c.lineTo(598,24);c.lineTo(590,89);c.lineTo(451,132);c.lineTo(351,167);c.closePath();c.clip();
   for(let x=345;x<=599;x+=3){
     const u=(599-x)/254,phase=t*2.3-u*8;
     const z=u*(Math.sin(phase)*5+Math.sin(phase*1.73)*2);
     c.globalAlpha=.94;c.drawImage(img,x,18,3,179,x,18+z,3.2,179);
     c.globalAlpha=Math.abs(Math.cos(phase))*.095*u;c.fillStyle=Math.cos(phase)>0?'#ffc877':'#170f07';c.fillRect(x,10,3,183);
   }c.restore()
 }
 let lastStorm=-1,signalAt=-100;
 document.querySelectorAll('#latest summary').forEach(el=>el.addEventListener('click',()=>signalAt=clock));
 function beam(c,x,y,rad,n,color=warm){light(c,x,y,rad,color,n);light(c,x,y,rad*.28,sun,n*.67)}
 function tracer(c,x,y,X,Y,alpha,hue,width=1){
   c.globalAlpha=alpha;c.strokeStyle=hue;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.globalAlpha=1;
 }
 function mode(c,m,t){
    const glow=.22+.47*noise(t*6,39),wave=.5+.5*Math.sin(2*t);
    const pulse=Math.pow(Math.max(0,Math.sin(t*1.1)),24);
    drift(c,97,177,554,82,t*.64);
    switch(m){
     case 'station':
       drift(c,150,192,361,144,t*.9);beam(c,308,194,71,.16+.08*wave);break;
     case 'ships':
       for(let j=0;j<24;j++){
         let y=j*5+295,x=212+Math.sin(j*23+1.3*t)*27;
         tracer(c,x,y,x+12+9*Math.sin(t+j),y,.35*noise(j,t),'#ffd19d',1.4);
       }break;
     case 'marsh':
       light(c,369,137,264,blue,pulse*.55);
       light(c,372,384,146,blue,pulse*.4,.26);beam(c,670,288,30,glow);break;
     case 'loop':
       c.save();c.translate(449,213);c.rotate(-t*.11);
       light(c,0,0,195,blue,.11+.13*wave);
       for(let j=0;j<28;j++){
          c.rotate(j*.91);let radius=62+table[j]*174;
          c.strokeStyle='rgba(180,224,255,'+(.03+table[j]*.17)+')';c.lineWidth=.6+table[j]*1.3;
          c.beginPath();c.arc(0,0,radius,0,.38+table[j]);c.stroke();
          c.save();c.translate(radius,0);c.rotate(t*(.18+table[j]));c.globalCompositeOperation='source-over';
          let z=1+table[j+96]*6;c.fillStyle='#242931bc';c.beginPath();c.moveTo(-z,0);c.lineTo(z*.6,-.6*z);c.lineTo(z,z);c.lineTo(0,z*.8);c.fill();c.restore();
       }c.restore();break;
     case 'survival':
       beam(c,449,210,60,glow);sparks(c,449,211,t,17,.4);beam(c,451,315,38,glow*.52);break;
     case 'guide':
       beam(c,689,253,95,glow*.94);light(c,596,289,145,warm,.14*glow);break;
     case 'expedition':
       drift(c,194,115,349,86,t*1.6);light(c,602,125,133,sun,.18+.12*wave);break;
     case 'war':{
       let flash=Math.pow(Math.max(0,Math.cos(t*2.7)),55);
       beam(c,491,191,74,flash*.75);beam(c,100,242,80,flash);
       for(let j=0;j<12;j++){
         let p=(t*1.27+table[j]*.48)%1;
         let x=491-p*table[96+j]*85,y=193+(j-6)*p*15+p*p*53;
         tracer(c,x,y,x-5,y+2,p<.52?(.52-p)*1.6:0,'#ffb976',1.2);
       }break}
     case 'flag':
       drift(c,182,221,342,83,t);light(c,371,245,114,warm,.2+.13*wave);
       break;
     case 'global':
       for(const x of [477,536,587]){beam(c,x,149,48,noise(x,t*5)*.51);drift(c,x-71,35,147,111,t*1.7)}
       break;
     case 'arena':
       for(let j=0;j<172;j++){let x=(table[j+6]*934-t*62%934+934)%934,y=(table[j+71]*470+t*(260+table[j]*135))%470;
         tracer(c,x,y,x-2,y+13,table[j]*.31,'#ccd5df',.83)}
       beam(c,494,350,125,.31+.15*wave,sun);break;
     case 'online':
       light(c,559,101,150,sun,.12+.04*wave);
       for(let j=0;j<56;j++){c.fillStyle='rgba(255,232,174,'+table[j]*.47+')';c.fillRect(376+table[j]*305+8*Math.sin(t+j),(table[j+5]*240+t*9)%240,1.3,1.2)}
       break;
     case 'allin':beam(c,551,364,81,.25+.54*wave);sparks(c,551,365,t*.56,15,.31);break;
     case 'lands':
       drift(c,479,90,272,131,t);
       for(let j=0;j<14;j++){let p=(t*.085+table[j])%1;c.fillStyle='#c68138b0';c.fillRect(674-333*p+97*Math.sin(p*5+j),462*p,2+Math.sin(j+t*5)*2,2)}
       break;
     case 'story':
       light(c,356,251,39,warm,pulse*.52);drift(c,170,213,286,112,t*.85);break;
     case 'winter':
       beam(c,451,207,65,.25+glow*.29);drift(c,353,90,163,76,t*1.45);break;
    }
 }
 function portrait(c,t){
   let flick=.33+.64*noise(17,t*5);
   c.globalCompositeOperation='screen';
   drift(c,189,259,515,155,t*.8);drift(c,160,63,516,152,t*.47);
   for(let j=0;j<5;j++){
     let p=(t*.135+j*.2)%1;c.globalAlpha=.35*Math.sin(p*Math.PI);
     c.drawImage(haze,339+Math.sin(t+j)*8-p*70,543-p*252,87+134*p,95+p*174);
   }
   c.globalAlpha=1;
   beam(c,389,591,148,.34*flick);light(c,238,445,93,warm,.21*flick);light(c,515,486,77,warm,.18*flick);
   c.globalCompositeOperation='source-over';burn(t);c.globalAlpha=.49;
   c.drawImage(heat,345,616-107*flick-45,91,107*flick+45);c.globalAlpha=1;c.globalCompositeOperation='screen';
   sparks(c,386,592,t,48,1.21);
   stormLight(c,t,473,223);
 }
 function stormLight(c,t,x,y){
   const event=Math.floor(t/23),a=t%23-8.8;
   if(a>=0&&event!==lastStorm){lastStorm=event;if(a<.3)document.dispatchEvent(new Event('zone:storm'))}
   light(c,x,y,226,blue,.27*Math.exp(-a*a*8),.54);
   let r=t%53-33;
   if(Math.abs(r)<4)light(c,x,y+57,315,'rgba(239,82,42,',.38*Math.exp(-r*r*.6),.32);
 }
 const layers=parts.map(node=>{
    const host=node===hero?pictures:node.querySelector('.landscape');
    const el=node===hero?document.querySelector('#hearth'):document.createElement('canvas');
    if(node!==hero){el.className='haze';el.setAttribute('aria-hidden','true');node.append(el)}
    return {node,host,el,c:el.getContext('2d')};
 });
 function measure(){
   for(const l of layers){
    const {host,el,node}=l;
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)continue;
    const factor=Math.min(1.3,(node===hero?1380:930)/w);
    el.width=Math.floor(w*factor);el.height=Math.floor(h*factor);
    if(node!==hero){
     el.style.height=h+'px';el.style.top=host.offsetTop+'px';el.style.zIndex='-2'
    }else{
     let [x,y]=getComputedStyle(bg).objectPosition.split(' ').map(p=>parseFloat(p)/100);
     l.portrait=bg.currentSrc.includes("portrait.webp");const high=l.portrait?1000:333.85;const s=Math.max(w/800,h/high);
     l.matrix=[s*factor,0,0,s*factor,(w-800*s)*x*factor,(h-high*s)*y*factor];
    }
   }
 }
 function paintScene(l,t){
   const {node,c,el}=l;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);
   c.save();
   if(node===hero){
     if(l.matrix&&(!hero.dataset.slide||hero.dataset.slide==='0')){c.setTransform(...l.matrix);(l.portrait?portrait:camp)(c,t)}
   }else{
     c.scale(el.width/800,el.height/400);
     c.globalCompositeOperation='screen';
     if(['modes','game','news'].includes(node.id)){
      const img=l.host.querySelector('img:last-child');
      if(img?.naturalWidth){
        const W=img.naturalWidth,H=img.naturalHeight;
        let s=Math.max(l.host.clientWidth/W,l.host.clientHeight/H);
        const [u,v]=getComputedStyle(img).objectPosition.split(' ').map(x=>parseFloat(x)/100);
        c.save();c.setTransform(el.width/node.clientWidth,0,0,el.height/l.host.clientHeight,0,0);
        c.translate(l.host.offsetLeft+(l.host.clientWidth-W*s)*u,l.host.offsetWidth? (l.host.clientHeight-H*s)*v:0);
        c.scale(s,s);
        if(node.id==='modes'&&img.classList.contains('present')){
          mode(c,node.dataset.mode,t);
          if(node.dataset.mode==='flag')cloth(c,img,t);
        }
        if(node.id==='game'){
          drift(c,273,215,533,160,t*.85);
          const lamp=.32+.3*noise(31,t*3)-.29*Math.pow(Math.max(Math.sin(t*.94),0),68);
          beam(c,975,223,72,lamp);
          light(c,975,516,37,warm,lamp*.63,1.8);
        }
        if(node.id==='news'){
          const impulse=Math.exp(-Math.max(0,t-signalAt)*2.1);
          beam(c,994,234,116,.15+.04*Math.sin(t*2)+impulse*.63);
          c.globalCompositeOperation='source-over';c.save();c.translate(978,281);
          c.rotate(.122+Math.sin((t-signalAt)*13)*impulse*.45);
          tracer(c,0,0,0,-68,.88,'#291712',3);c.restore();
        }
        c.restore();
      }
    }
     if(node.id==='community'){
       drift(c,223,131,274,53,t);
       let w=l.host.clientWidth,h=l.host.clientHeight,scale=Math.max(w/1254,h/619);
       let x=(.71*w-.003*1254*scale)*800/w,y=(.64*h+.125*619*scale)*400/h;
       light(c,x,y,73,warm,noise(12,t*6)*.32);
       if(w>760)sparks(c,x,y,t,28,.48);
     }
     if(node.id==='news'||node.id==='gallery'||node.dataset.mode==='winter'){
       const snow=node.dataset.mode==='winter';
       c.fillStyle=snow?'#efefed':'#ffda9d';
       for(let i=0;i<(snow?140:48);i++){
          let x=(table[i+215]*800+t*(snow?96:5))%800;
          let y=(table[i+392]*400+t*(snow?102:5)*(.48+table[i]))%400;
          c.globalAlpha=.38*Math.sin(i+t)**2*Math.sin(y*Math.PI/400);
          c.fillRect(x,y,snow?1.7:1,snow?2.1:1);
       }
     }
   }
   c.restore();
 }
 let paused=false,raf=0,last=0,clock=0,dx=0,dy=0,mx=0,my=0;
 function loop(now){
   if(now-last>(innerWidth<=760?50:33)){
     clock+=Math.min(.1,(now-last)/1000);last=now;
     mx+=(dx-mx)*.09;my+=(dy-my)*.09;
     for(const l of layers)if(visible.has(l.node)){
       if(fine.matches&&innerWidth>760&&(Math.abs(dx-mx)+Math.abs(dy-my)>.01)){
         l.node.style.setProperty('--x',mx.toFixed(2)+'px');l.node.style.setProperty('--y',my.toFixed(2)+'px');
       }
       if(l.node!==hero||!hero.dataset.slide||hero.dataset.slide==='0')paintScene(l,clock);
       else l.c.clearRect(0,0,l.el.width,l.el.height);
     }
   }
   raf=requestAnimationFrame(loop);
 }
 function sync(){
   cancelAnimationFrame(raf);
   const moving=!paused&&!reduced.matches;
   document.body.classList.toggle('still',!moving);
   document.body.classList.toggle('has-motion',moving);
   if(!moving){for(const {c,el} of layers)c.clearRect(0,0,el.width,el.height);return}
   if(document.hidden||!visible.size||document.querySelector('dialog[open]'))return;
   if(!haze)haze=plume();
   raf=requestAnimationFrame(loop);
 }
 const observe=new IntersectionObserver(entries=>{
   for(const e of entries){
     if(e.isIntersecting){
       visible.add(e.target);
       e.target.querySelectorAll('.reveal').forEach(el=>el.classList.remove('wait'));
     }else visible.delete(e.target);
   }
   sync();
 });
 pause.onclick=()=>{
   paused=!paused;pause.setAttribute('aria-pressed',String(paused));
   pause.title=paused?'Включить анимацию':'Приостановить анимацию';pause.setAttribute('aria-label',pause.title);
   pause.querySelector('path').setAttribute('d',paused?'M7 5 18 12 7 19Z':'M8 5v14M16 5v14');sync();
 };
 const sizeWatch=new ResizeObserver(measure);
 for(const l of layers){
   l.node.querySelectorAll('.reveal').forEach(el=>el.classList.add('wait'));
   observe.observe(l.node);sizeWatch.observe(l.host);
 }
 const dialogs=new MutationObserver(sync);
 document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
 document.addEventListener('visibilitychange',sync);
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){dx=(.5-e.clientX/innerWidth)*13;dy=(.5-e.clientY/innerHeight)*8}},{passive:true});
 reduced.addEventListener('change',sync);addEventListener('resize',measure);
 bg.addEventListener("load",measure);measure();sync();
})();
