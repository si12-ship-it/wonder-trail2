(()=>{
const c=document.querySelector('#game'),g=c.getContext('2d'),W=960,H=540,$=id=>document.getElementById(id);
const chapters=[
 {n:'CHAPTER 1',name:'GREEN MEADOW',title:'초록빛 초원',sky:['#51c9ed','#c7f4f3'],ground:'#65bd4e',top:'#a5e65d',soil:'#8b5944',hill:'#63cda0',hills:['#63cda0','#77cda2','#3b9c79']},
 {n:'CHAPTER 2',name:'MUSHROOM DEEP FOREST',title:'버섯 깊은 숲',sky:['#2c6f6f','#a8d8b4'],ground:'#2f7a5e',top:'#7fd36f',soil:'#5e4338',hill:'#2c7d6d',hills:['#2c7d6d','#25695d','#1d5a4e']},
 {n:'CHAPTER 3',name:'ICE & LAVA CANYON',title:'얼음과 용암의 협곡',sky:['#6f8fd8','#f2b9a0'],ground:'#5e86ad',top:'#d8f5ff',soil:'#4c5f83',hill:'#9aa6d6',hills:['#9aa6d6','#7e88b8','#5a3b4d']},
 {n:'CHAPTER 4',name:'STARLIGHT TERMINUS',title:'별빛의 종착지',sky:['#150f3a','#6a4bb0'],ground:'#4b3f8a',top:'#a9a0ff',soil:'#2e2760',hill:'#3a2f7a',hills:['#3a2f7a','#2e2566','#241c55']}
];
const defs=[];chapters.forEach((ch,ci)=>{for(let n=0;n<10;n++)defs.push({...ch,ch:ci,n,name:`${ci+1}-${n+1} ${ch.name}`,length:4600+n*160+ci*200});});
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const KCI={vine:0,tree:0,spike:0,root:1,plant:1,vent:2,heat:2,laser:3,energy:3};
const PAL={spike:['#f17e70','#f28aa0','#9fd8ff','#c7a4ff'],plant:['#4fb05a','#e0457e','#7fe3ff','#7affd0'],tree:['#6e4a36','#6e4a36','#6a86a8','#6f5bd8'],root:['#5a3d2d','#5a3d2d','#566f94','#5b4bb0']};

let stage=0,coins=0,keys={},mode='menu',camera=0,last=0,player,plats,items,spikes,enemies,shots,goal,checkpoint,checkpointSpots,checkpointIndex,particles,decor,moving,springPads,goalFloorY=455,dyn=[],haz=[],fogs=[],gt=0,fade=1.5,banner=null,fogLvl=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// 실제 배경음: 버튼을 누른 사용자 동작에서 AudioContext를 열어 브라우저 자동재생 제한을 준수한다.
let audioCtx=null,musicTimer=null,musicOn=false,musicStep=0,musicGain=null;
let shopOwned={mint:false,star:false,shield:false},equipped='default',accessory=false,shieldReady=true,shieldTime=0;
function sfx(freq=880,duration=.12,type='sine'){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),v=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.72,audioCtx.currentTime+duration);v.gain.setValueAtTime(.0001,audioCtx.currentTime);v.gain.exponentialRampToValueAtTime(.13,audioCtx.currentTime+.012);v.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+duration);o.connect(v);v.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration+.02);}catch(e){}}
const melodies=[[392,494,587,494,440,523,659,523],[330,392,494,392,349,440,523,440],[294,349,440,349,330,392,466,392],[392,523,659,784,659,523,587,494]];
function musicTick(){if(!audioCtx||!musicGain||!musicOn)return;const notes=melodies[defs[stage].ch],freq=notes[musicStep%notes.length];musicStep++;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='square';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.035,audioCtx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.22);osc.connect(gain);gain.connect(musicGain);osc.start();osc.stop(audioCtx.currentTime+.24);}
async function toggleMusic(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC){$('soundBtn').textContent='×';$('soundBtn').title='이 브라우저는 오디오를 지원하지 않습니다';return;}if(!audioCtx)audioCtx=new AC();if(audioCtx.state==='suspended')await audioCtx.resume();musicOn=!musicOn;if(musicOn){musicGain=audioCtx.createGain();musicGain.gain.value=.55;musicGain.connect(audioCtx.destination);musicStep=0;musicTick();musicTimer=setInterval(musicTick,260);$('soundBtn').textContent='♫ ON';$('soundBtn').title='음악 끄기';}else{clearInterval(musicTimer);musicTimer=null;if(musicGain){musicGain.gain.setTargetAtTime(.0001,audioCtx.currentTime,.04);musicGain=null;}$('soundBtn').textContent='♫ OFF';$('soundBtn').title='음악 켜기';}}catch(err){$('soundBtn').textContent='♫';$('soundBtn').title='오디오를 시작하지 못했습니다';console.error(err);}}
function pool(ci,n){if(stage===39)return['vine','tree','spike','root','plant','vent','heat','laser','energy'];
 if(ci===0)return n<2?['vine']:n<4?['vine','tree']:['vine','tree','spike'];
 if(ci===1)return n<2?['plant']:n<5?['plant','root']:['plant','root','vine'];
 if(ci===2)return n<2?['vent']:n<5?['vent','heat']:['vent','heat','spike'];
 return n<2?['laser']:n<4?['laser','energy']:n<6?['laser','energy','spike','plant']:['laser','energy','spike','plant','vent','tree','root'];}
function filler(kind,gx,gw,fy,t,R,oci){const STY=['wood','mush','ice','star'];
 if(kind==='move'){const w=Math.round(84-t*24-oci*3);dyn.push({kind:'move',style:STY[oci===1?0:oci],ci:oci,w,h:14,cx:gx+gw/2,cy:fy-4,ax:(gw-w)/2+10,ay:oci===3?28:0,sp:1+t*1.1+oci*.1,ph:R()*6,x:0,y:0,solid:true});return;}
 if(kind==='tele'){const w=Math.round(80-t*18);dyn.push({kind:'tele',style:'star',ci:3,w,h:14,pos:[[gx-10,fy],[gx+gw-w+10,fy]],T:2.6-t*.9,ph:R()*3,x:0,y:0,solid:true});return;}
 const k=gw>=205?3:2,sw=Math.round(64-t*16-oci*2),sp=(gw-sw*k)/(k+1),on=2.4-t*.7-oci*.05,per=on+1+t*.25;
 for(let j=0;j<k;j++){const x=gx+sp*(j+1)+sw*j;
  if(kind==='mush')plats.push({x,y:fy+(j%2?-24:0),w:sw+6,type:'mushroom',floating:true,baseY:fy,phase:0});
  else if(kind==='crumble')dyn.push({kind:'crumble',style:STY[oci],ci:oci,x,y:fy,w:sw,h:14,state:0,timer:0,delay:.55-t*.2-oci*.03,solid:true});
  else dyn.push({kind:'blink',style:'ice',ci:2,x,y:fy,w:sw,h:14,on,per,ph:j*per/k,solid:true});}}
function place(kd,s,px,t,R,ci){const oci=stage===39?KCI[kd]:ci,y=s.y,sp=1.5+t*1.4,ph=R()*6;
 if(kd==='vine')haz.push({k:'vine',ci:oci,x:px-15,y:y-48,w:30,h:48});
 else if(kd==='spike')haz.push({k:'spike',ci:oci,x:px-24,y:y-14,w:48,h:14});
 else if(kd==='tree')haz.push({k:'tree',ci:oci,x:px-17,w:34,h:56,y0:y-85,amp:45,sp:1.9+t*1.7+ci*.12,ph});
 else if(kd==='root')haz.push({k:'root',ci:oci,x0:px-62,x1:px+62,y:y-44,w:72,h:44,sp:sp,ph});
 else if(kd==='plant')haz.push({k:'plant',ci:oci,x:px-20,w:40,base:y,H:64,T:2.9-t*1.25-ci*.12,ph});
 else if(kd==='vent')haz.push({k:'vent',ci:oci,x:px-18,w:36,base:y,H:125,T:3.2-t*1.25-ci*.12,ph});
 else if(kd==='heat'||kd==='laser'){const hot=kd==='heat';haz.push({k:'bar',style:kd,ci:oci,x:px-8,y:y-150,w:16,h:150,T:hot?3.1-t*1.2-ci*.1:2.5-t*1,f:hot?.5:.58,ph});}
 else{const v=['v','h','d'][Math.floor(R()*3)],a=sp;
  haz.push(v==='v'?{k:'energy',v,ci:oci,w:72,h:12,cx:px,cy:y-70,ax:0,ay:48+t*8,sp:a+.2,ph}:v==='h'?{k:'energy',v,ci:oci,w:12,h:76,cx:px,cy:y-42,ax:55+t*12,ay:0,sp:a,ph}:{k:'energy',v,ci:oci,w:30,h:30,cx:px,cy:y-62,ax:46,ay:36,sp:a,ph});}}
function resetStage(){const d=defs[stage],ci=d.ch,n=d.n,t=n/9,R=rng(stage*7919+17),L=d.length,fin=stage===39;
 player={x:45,y:419,w:28,h:34,vx:0,vy:0,on:false,face:1,atk:0,inv:0,anim:0,ice:false};camera=0;gt=0;fogLvl=0;
 plats=[];dyn=[];haz=[];fogs=[];springPads=[];moving=[];enemies=[];items=[];shots=[];particles=[];decor=[];
 checkpoint={x:34,y:455};checkpointIndex=0;checkpointSpots=[];goal=L-105;goalFloorY=455;goalY=goalFloorY-105;
 const mk=(x,y,w)=>{const q={x,y,w,type:'grass',floating:false,baseY:y,phase:0};plats.push(q);return q;};
 const segs=[mk(0,455,380)];segs[0].first=true;
 const fp=fin?['move','crumble','mush','blink','tele']:[['move','crumble'],['mush','crumble'],['blink','crumble'],['tele','move']][ci];
 const iceP=fin?.45:ci===2?.45+t*.45:(ci===3&&n>=4)?.25:0;
 let x=380,y=455,k=0,al=false;
 while(true){const a=al;al=false;const wide=n>=1&&k>0&&!a&&R()<.2+t*.3,rise=ci===1&&n>=2&&k%4===3&&!wide&&!a;
  let gap=wide?Math.round(175+R()*45+t*20):Math.round(Math.min(155,62+t*64+ci*8+R()*28));
  let ny=wide?y:clamp(y+Math.round((R()-.5)*3)*28,395,455);if(a)ny=455;if(rise){gap=90;ny=y-185;}
  const w=Math.round(Math.max(175,290-t*115-ci*12+R()*70));if(x+gap+w>L-330)break;
  const prev=segs[segs.length-1];
  if(wide){const kd=fp[Math.floor(R()*fp.length)];filler(kd,x,gap,y,t,R,fin?{move:3,crumble:0,mush:1,blink:2,tele:3}[kd]:ci);}
  const s=mk(x+gap,ny,w);if(R()<iceP&&!rise)s.ice=true;
  if(rise){springPads.push({x:prev.x+prev.w-68,y:prev.y-13,platformY:prev.y,w:56,h:13,phase:0,pow:17.6,big:true});prev.busy=true;s.busy=true;al=true;}
  segs.push(s);x+=gap+w;y=ny;k++;}
 const fx=x+70,ex=mk(fx,455,L+10-fx);ex.isExit=true;segs.push(ex);
 const spots=[.24,.5,.76].map(f=>{const tg=L*f;return segs.filter(q=>!q.first&&!q.busy&&!q.isExit&&q.w>=175&&q.x>180&&q.x<L-330).sort((p1,p2)=>Math.abs(p1.x+p1.w/2-tg)-Math.abs(p2.x+p2.w/2-tg))[0];}).filter(Boolean).map(q=>({x:Math.round(q.x+q.w/2-17),y:q.y,supportX:q.x,supportW:q.w,seg:q})).filter((q,i,a)=>a.findIndex(v=>Math.abs(v.x-q.x)<150)===i);
 spots.forEach(q=>q.seg.cp=true);checkpointSpots=spots;
 const P=pool(ci,n);
 segs.forEach((s,i)=>{if(s.first||s.isExit||s.cp||s.busy)return;const rest=n<9&&(n===0?i%2===0:n<4?i%4===0:false);
  if(rest){if(s.w>=200&&R()<.6){const big=ci===1,pw=big?56:36;springPads.push({x:s.x+s.w*.55-pw/2,y:s.y-13,platformY:s.y,w:pw,h:13,phase:i*.9,pow:big?17.6:15.6,big});plats.push({x:s.x+s.w*.55-50,y:s.y-(big?215:150),w:100,type:['wood','mushroom','ice','star'][ci],floating:true,baseY:s.y-150,phase:0});s.busy=true;}
   else if(s.w>=190&&R()<.8)s.rest=true;return;}
  let c=1+(n>=2&&s.w>=260&&R()<.5+t*.5?1:0)+(n>=5&&s.w>=300&&R()<.55?1:0)+(n===9&&s.w>=250?1:0);c=Math.min(c,s.w>=300?3:s.w>=245?2:1);while(c>1&&(s.w-140)/(c-1)<150)c--;
  for(let j=0;j<c;j++){const hx=c===1?s.x+s.w/2+(R()-.5)*20:s.x+70+j*(s.w-140)/(c-1);(s.hp=s.hp||[]).push(hx);place(P[Math.floor(R()*P.length)],s,hx,t,R,ci);}s.hz=true;});
 segs.forEach(s=>{if(s.first||s.isExit||s.cp||s.busy||s.w<170)return;let iv=[[s.x+20,s.x+s.w-20]];(s.hp||[]).forEach(px=>{iv=iv.flatMap(([a,b])=>[[a,Math.min(b,px-78)],[Math.max(a,px+78),b]]).filter(q=>q[1]-q[0]>0);});iv.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));const q=iv[0];
  if(q&&q[1]-q[0]>=80&&R()<(s.hp?.7+t*.3:.95))enemies.push({x:(q[0]+q[1])/2-15,y:s.y-29,lo:q[0],hi:q[1]-30,dir:R()<.5?1:-1,alive:true,homeY:s.y-29,speed:1.25+t*.8+ci*.22});
  if(stage>0&&R()<.4+t*.4)enemies.push({fly:true,x:s.x+s.w*.5,y:s.y-95,homeY:s.y-95,amp:34,lo:s.x+30,hi:s.x+s.w-60,dir:R()<.5?1:-1,alive:true,speed:.9+t*.5+ci*.1,ph:R()*6});});
 const UT=['wood','mushroom','ice','star'];
 let lu=-9;segs.forEach((s,i)=>{if(s.first||s.isExit||s.busy||i-lu<3||R()>.3+t*.12)return;lu=i;const uw=Math.round(66-t*12),bw=Math.round(116-t*18),y=s.y,ut=fin?UT[Math.floor(R()*4)]:UT[ci];
  plats.push({x:s.x+4,y:y-92,w:uw,type:ut,floating:true,baseY:y-92,phase:0},{x:s.x+s.w-uw-4,y:y-92,w:uw,type:ut,floating:true,baseY:y-92,phase:0});
  const bx=s.x+s.w/2-bw/2,by=y-185,r=R(),co=[.2,.5,.8].map(f=>({x:bx+bw*f,y:by-34,got:false,bob:f*9}));
  if(n<2||r<.4){plats.push({x:bx,y:by,w:bw,type:ut,floating:true,baseY:by,phase:0});if(n>=3)haz.push({k:'spike',ci:fin?KCI.spike:ci,x:bx+bw/2-15,y:by-14,w:30,h:14});}
  else if(r<.75){dyn.push({kind:'crumble',style:ut==='plank'?'wood':ut==='mushroom'?'mush':ut,ci,x:bx,y:by,w:bw,h:14,state:0,timer:0,delay:.5-t*.15,solid:true});items.push(...co);}
  else{dyn.push({kind:'move',style:ut==='wood'?'wood':ut==='mushroom'?'mush':ut,ci,w:bw-10,h:14,cx:bx+bw/2,cy:by,ax:36,ay:0,sp:1.1+t*.8,ph:R()*6,x:0,y:0,solid:true});items.push(...co);}});
 if(ci===1&&n>=1||fin){const nf=fin?3:1+(n>>1);for(let i=0;i<nf;i++)fogs.push({x:Math.round(700+R()*(L-1700)),w:460,T:5.2-t*1.3,ph:R()*6});}
 plats.forEach((p,i)=>{const nn=Math.max(1,Math.floor(p.w/90));for(let j=0;j<nn;j++){if((i+j)%3!==1||p.floating)items.push({x:p.x+32+j*(p.w-64)/Math.max(1,nn-1),y:p.y-(p.floating?30:38)-(j%2)*12,got:false,bob:(i+j)*.7});}});
 segs.forEach(s=>{for(let dx=s.x+34;dx<s.x+s.w-30;dx+=92){if(dx>goal-70&&dx<goal+80)continue;decor.push({x:dx,y:s.y,type:Math.floor(dx/92)%4,ice:!!s.ice});}});
 dyn.forEach(m=>{m.dx=0;m.dy=0;});stepDyn(0);
 banner=n===0?{t:3,t0:3,top:chapters[ci].n,sub:chapters[ci].title}:{t:2.2,t0:2.2,top:`STAGE ${stage+1} / 40`,sub:`${chapters[ci].title} ${n+1}/10`};fade=n===0?1.6:.9;
 $('stageName').textContent=`CH.${ci+1} ${chapters[ci].title} ${n+1}/10`;$('stageNo').textContent=String(stage+1).padStart(2,'0');$('chapNo').textContent=ci+1;updateHud();}
function stepDyn(dt){dyn.forEach(m=>{m.dx=0;m.dy=0;
 if(m.kind==='move'){const a=gt*m.sp+m.ph,nx=m.cx+Math.sin(a)*m.ax-m.w/2,ny=m.cy+Math.cos(a)*m.ay;m.dx=nx-m.x;m.dy=ny-m.y;m.x=nx;m.y=ny;}
 else if(m.kind==='crumble'){if(m.state===1){m.timer-=dt;if(m.timer<=0){m.state=2;m.timer=2.4;}}else if(m.state===2){m.timer-=dt;if(m.timer<=0)m.state=0;}m.solid=m.state!==2;}
 else if(m.kind==='blink'){const u=(gt+m.ph)%m.per;m.solid=u<m.on;m.warn=m.solid&&u>m.on-.7;}
 else if(m.kind==='tele'){const q=gt+m.ph,i=Math.floor(q/m.T)%2,pos=m.pos[i];if(m.idx!==i){if(m.idx!==undefined&&m.touch){player.x+=pos[0]-m.x;player.y+=pos[1]-m.y;}m.idx=i;m.x=pos[0];m.y=pos[1];}m.warn=(q%m.T)>m.T-.7;}});}
function pulse(h){const u=((gt+h.ph)%h.T)/h.T;if(u<.5)return{s:0,up:0};if(u<.68)return{s:1,up:0};if(u<.95)return{s:2,up:Math.min(1,(u-.68)/.06)};return{s:2,up:Math.max(0,1-(u-.95)/.05)};}
function barSt(h){const u=(gt+h.ph)%h.T,o=h.T*h.f;return u>=h.T-o?2:u>=h.T-o-.7?1:0;}
function hr(h){switch(h.k){case'vine':return h;case'spike':return{x:h.x+5,y:h.y+2,w:h.w-10,h:h.h-2};
 case'tree':{const cy=h.y0+Math.sin(gt*h.sp+h.ph)*h.amp;return{x:h.x,y:cy-h.h/2,w:h.w,h:h.h};}
 case'root':{const cx=(h.x0+h.x1)/2+Math.sin(gt*h.sp+h.ph)*(h.x1-h.x0)/2;return{x:cx-h.w/2,y:h.y,w:h.w,h:h.h};}
 case'plant':case'vent':{const s=pulse(h);return s.up>.2?{x:h.x,y:h.base-s.up*h.H,w:h.w,h:s.up*h.H}:null;}
 case'bar':return barSt(h)===2?{x:h.x,y:h.y,w:h.w,h:h.h}:null;
 case'energy':{const a=gt*h.sp+h.ph,s=Math.sin(a);return{x:h.cx+s*h.ax-h.w/2,y:h.cy+s*h.ay-h.h/2,w:h.w,h:h.h};}}return null;}
let goalY=350;
function updateHud(){$('coins').textContent=coins;$('checkpointCount').textContent=`${checkpointIndex}/${checkpointSpots.length}`;}
function pxRect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
function tri(a,b,c,d,e,f,col){g.fillStyle=col;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.closePath();g.fill();}
function wrap(v,m,o){return((v%m)+m)%m-o;}
function bg(){const d=defs[stage],ci=d.ch,gr=g.createLinearGradient(0,0,0,H),T=gt;gr.addColorStop(0,d.sky[0]);gr.addColorStop(1,d.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(ci===0){g.fillStyle='#fff4a8';g.fillRect(785,66,38,38);g.fillRect(777,74,54,22);for(let i=0;i<7;i++){let x=wrap(i*190-camera*.14,W+150,70),y=65+(i%3)*63;pxRect(x+14,y,48,16,'#fffdf4');pxRect(x+5,y+8,68,14,'#fffdf4');pxRect(x+24,y-8,27,17,'#fffdf4');}}
 else if(ci===1){g.fillStyle='rgba(255,255,190,.09)';for(let i=0;i<4;i++){const x=wrap(i*260-camera*.1,W+300,150);g.beginPath();g.moveTo(x,0);g.lineTo(x+60,0);g.lineTo(x+170,H);g.lineTo(x+60,H);g.fill();}
  for(let i=0;i<6;i++){const x=wrap(i*210-camera*.2,W+300,150),y=200+(i%3)*30;pxRect(x+55,y,36,H-y,'#1f5f58');pxRect(x,y-8,146,26,'#2b7a73');pxRect(x+20,y-24,106,18,'#2b7a73');pxRect(x+44,y-36,58,14,'#2b7a73');pxRect(x+24,y,10,6,'#7fe0d0');pxRect(x+100,y+2,10,6,'#7fe0d0');}}
 else if(ci===2){for(let i=0;i<7;i++){const x=wrap(i*190-camera*.12,W+300,120);if(i%2){tri(x,400,x+85,170,x+170,400,'#c9ecfb');tri(x+85,170,x+170,400,x+100,400,'#9fcbe8');}else{g.fillStyle='#4a2f40';g.beginPath();g.moveTo(x,400);g.lineTo(x+60,220);g.lineTo(x+110,220);g.lineTo(x+170,400);g.fill();pxRect(x+58,214,54,10,'#ff7a3a');pxRect(x+78,200+Math.sin(T*3+i)*3,14,14,'#ffd06a');}}}
 else{for(let i=0;i<70;i++){const x=wrap(i*137.5-camera*(.03+(i%3)*.02),W,0),y=(i*61.8)%400,tw=Math.sin(T*2+i)>.2?3:2;pxRect(x,y,tw,tw,'#fff');}
  const px=wrap(700-camera*.05,W+200,100),py=130;for(let dy=-46;dy<=46;dy+=4){const hw=Math.floor(Math.sqrt(46*46-dy*dy));pxRect(px-hw,py+dy,hw*2,4,dy<-10?'#9b7bff':'#6f52c8');}pxRect(px-86,py-4,172,8,'#ffd98aaa');
  const u=(T%7)/7;if(u<.1)pxRect(W*(1-u/.1),60+u*400,24,3,'#fff');g.fillStyle='rgba(255,120,220,.08)';g.fillRect(0,200,W,60);g.fillStyle='rgba(120,200,255,.07)';g.fillRect(0,280,W,50);}
 for(let l=0;l<3;l++){g.fillStyle=d.hills[l];g.beginPath();g.moveTo(0,H);for(let x=-20;x<=W+20;x+=10){let q=x+camera*(.08+l*.12);g.lineTo(x,350+l*42+Math.sin(q*.0035+l)*38+Math.sin(q*.009)*15)}g.lineTo(W,H);g.fill();}
 if(ci===2){const lg=g.createLinearGradient(0,380,0,H);lg.addColorStop(0,'rgba(255,90,40,0)');lg.addColorStop(1,'rgba(255,90,40,.45)');g.fillStyle=lg;g.fillRect(0,380,W,H-380);}
 for(let i=0;i<13;i++){const x=wrap(i*117-camera*.3,W+100,40),y=365+(i%3)*23;
  if(ci===0){pxRect(x,y,7,38,'#328d68');pxRect(x-9,y-12,15,10,'#64c76b');pxRect(x+4,y-23,17,12,'#7bdc73');}
  else if(ci===1){pxRect(x,y,7,40,'#1d5a4e');pxRect(x-9,y-12,25,14,['#d9558a','#55c8b8','#e89a4a'][i%3]);pxRect(x-3,y-8,4,4,'#fff');}
  else if(ci===2){if(i%2)tri(x,y+38,x+10,y-12,x+20,y+38,'#cfeeff');else{pxRect(x,y+14,22,24,'#4a2f40');pxRect(x+4,y+10,12,5,'#ff8a3a');}}
  else tri(x,y+40,x+8,y-6,x+16,y+40,'#7a5cff66');}
 if(ci===1)for(let i=0;i<22;i++)pxRect(wrap(i*61+Math.sin(T+i)*20-camera*.25,W,0),(i*37+T*(8+i%4*4))%(H-120),3,3,'#fff6a8aa');
 if(ci===2)for(let i=0;i<26;i++)pxRect(wrap(i*43+Math.sin(T*.8+i)*14-camera*.3,W,0),(i*53+T*(24+i%5*9))%H,3,3,i%2?'#ffffffcc':'#ffb066cc');}
function drawPlatform(p){const x=Math.round(p.x-camera),y=Math.round(p.y);if(x+p.w<0||x>W)return;const d=defs[stage],ci=d.ch;
 if(p.type==='plank'){pxRect(x,y,p.w,13,'#805044');pxRect(x+3,y+2,p.w-6,7,'#d58b53');pxRect(x,y,p.w,3,'#ffe09a');return;}
 if(p.type==='mushroom'){pxRect(x+8,y+7,p.w-16,15,'#f1c5a4');pxRect(x,y,p.w,12,['#e79c69','#e66d88','#e79c69','#b07dff'][ci]);for(let k=12;k<p.w;k+=27)pxRect(x+k,y+3,7,5,'#fff0d4');pxRect(x+12,y+20,p.w-24,5,'#a66d58');return;}
 if(p.type==='ice'){pxRect(x,y+4,p.w,12,'#7fb4d8');pxRect(x,y,p.w,8,'#dff7ff');pxRect(x+4,y+2,Math.max(6,p.w*.4),2,'#fff');pxRect(x+p.w*.6,y+9,6,3,'#bfe6f7');return;}
 if(p.type==='star'){pxRect(x,y+5,p.w,9,'#3a2f7a');pxRect(x,y,p.w,6,'#a9a0ff');pxRect(x+3,y+1,p.w-6,2,'#fff');pxRect(x-3,y+2,5,5,'#ffe27a');pxRect(x+p.w-2,y+2,5,5,'#ffe27a');return;}
 const ice=p.ice,rock=ci===2&&!ice,wood=p.type==='wood';
 const s1=rock?'#573a4c':['#9a654e','#7a5648','#5f7396','#4a3f94'][ci],s2=rock?'#3f2938':['#754c43','#5e4238','#4c5f83','#3a3078'][ci],hl=rock?'#8a5a6a':['#d29365','#b88f6a','#a9d4f0','#8a7cff'][ci];
 const topc=ice?'#e6fbff':rock?'#7a5566':wood?'#c17b4b':d.top,gc=ice?'#9fd3ee':rock?'#5a3b4d':wood?'#8b513c':d.ground,base=p.floating?18:Math.min(95,H-y+80);
 pxRect(x,y,p.w,base,wood?'#a96845':rock?'#4a2f40':d.soil);for(let k=0;k<p.w;k+=28){pxRect(x+k+2,y+17,24,base-19,wood?'#bd8050':(k/28%2?s1:s2));pxRect(x+k+4,y+20,16,3,hl);}
 pxRect(x,y,p.w,9,topc);pxRect(x,y+8,p.w,4,gc);
 if(ice){for(let k=12;k<p.w;k+=38)pxRect(x+k,y+2,14,2,'#fff');}else if(rock){for(let k=10;k<p.w;k+=30)pxRect(x+k,y+3,4,3,'#ff8a3a');}else for(let k=8;k<p.w;k+=24){pxRect(x+k,y-3,4,5,topc);pxRect(x+k+4,y-1,3,3,topc);}}
function drawDyn(m){const x=Math.round(m.x-camera);if(x>W+90||x+m.w<-90)return;
 if(m.kind==='crumble'&&m.state===2){pxRect(x,m.y+6,m.w,2,'#ffffff30');return;}
 if(m.kind==='blink'&&!m.solid){pxRect(x,m.y+6,m.w,2,'#dff7ff55');return;}
 const sh=m.kind==='crumble'&&m.state===1?(Math.floor(gt*40)%2?2:-2):0;
 if(m.warn&&Math.floor(gt*16)%2)g.globalAlpha=.4;
 drawPlatform({x:m.x+sh,y:m.y,w:m.w,type:m.style==='wood'?'plank':m.style==='mush'?'mushroom':m.style});g.globalAlpha=1;
 if(m.kind==='crumble'){pxRect(x+m.w/2-1+sh,m.y+2,2,9,'#00000055');pxRect(x+m.w/2+2+sh,m.y+7,6,2,'#00000055');}}
function drawHaz(h){const ci=h.ci,cm=camera;
 switch(h.k){
 case'vine':{const x=Math.round(h.x-cm),y=h.y;if(x<-60||x>W+60)return;pxRect(x+10,y+8,10,h.h-8,'#2c6f38');pxRect(x+4,y+22,22,7,'#3f9c4a');pxRect(x+6,y+34,18,6,'#2c6f38');const c='#f3f08a';tri(x,y+22,x+9,y+17,x+9,y+30,c);tri(x+30,y+22,x+21,y+17,x+21,y+30,c);tri(x+8,y+9,x+15,y-4,x+22,y+9,c);tri(x+2,y+38,x+9,y+33,x+9,y+43,c);tri(x+28,y+38,x+21,y+33,x+21,y+43,c);pxRect(x+2,y+h.h-5,26,5,'#5a3d2d');return;}
 case'spike':{const x=Math.round(h.x-cm);if(x<-60||x>W+60)return;const c=PAL.spike[ci];for(let k=0;k<h.w;k+=16){pxRect(x+k+1,h.y+9,14,7,'#51445d');tri(x+k,h.y+10,x+k+8,h.y-4,x+k+16,h.y+10,c);}return;}
 case'tree':{const r=hr(h),x=Math.round(r.x-cm),y=Math.round(r.y);if(x<-60||x>W+60)return;pxRect(x+h.w/2-1,0,3,y,'#6a5040');pxRect(x,y,h.w,h.h,'#3b2a2a');pxRect(x+2,y+2,h.w-4,h.h-4,PAL.tree[ci]);pxRect(x+6,y+6,5,h.h-12,'#ffffff30');pxRect(x+3,y+h.h-8,h.w-6,6,'#e8c48a');pxRect(x+h.w/2-3,y+h.h-6,6,2,'#a87a4a');pxRect(x+8,y+22,6,6,'#2e2020');pxRect(x+2,y-6,h.w-4,8,ci===0?'#4fb05a':'#7fa5e0');return;}
 case'root':{const r=hr(h),x=Math.round(r.x-cm),y=r.y;if(x<-90||x>W+90)return;const c=PAL.root[ci];pxRect(x,y+16,r.w,r.h-16,'#33241c');pxRect(x+2,y+18,r.w-4,r.h-20,c);pxRect(x+8,y+6,r.w-16,14,c);pxRect(x+10,y+2,14,8,c);pxRect(x+r.w-26,y+4,14,8,c);pxRect(x+4,y+r.h-6,10,6,'#33241c');pxRect(x+r.w-14,y+r.h-6,10,6,'#33241c');pxRect(x+20,y+8,5,4,'#bdf6a0');pxRect(x+42,y+12,4,4,'#bdf6a0');return;}
 case'plant':case'vent':{const s=pulse(h),x=Math.round(h.x-cm),b=h.base;if(x<-60||x>W+60)return;
  if(h.k==='plant'){const c=PAL.plant[ci],nn=3,sw=h.w/nn,hh=s.s===0?7:s.s===1?14+Math.sin(gt*30)*2:s.up*h.H;pxRect(x,b-6,h.w,6,'#2c5a3f');for(let i=0;i<nn;i++)tri(x+i*sw,b-5,x+i*sw+sw/2,b-5-hh*(i===1?1:.78),x+(i+1)*sw,b-5,c);if(s.s===1&&Math.floor(gt*10)%2)pxRect(x+h.w/2-2,b-30,4,4,'#fff06a');}
  else{const lc=ci===2?['#ff5a2a','#ffd06a']:['#b04dff','#8affff'];pxRect(x-2,b-6,h.w+4,6,'#3a2a3a');pxRect(x+4,b-5,h.w-8,5,s.s===0?'#7a3b3b':lc[0]);
   if(s.s===1){pxRect(x+8,b-5,h.w-16,5,lc[1]);for(let i=0;i<3;i++)pxRect(x+6+i*10,b-12-((gt*50+i*7)%14),4,4,lc[1]);}
   if(s.s===2&&s.up>.05){const hh=s.up*h.H;pxRect(x+3,b-hh,h.w-6,hh,lc[0]);pxRect(x+10,b-hh+6,h.w-20,Math.max(0,hh-6),lc[1]);pxRect(x,b-hh-4,h.w,8,lc[0]);}}return;}
 case'bar':{const x=Math.round(h.x-cm),st=barSt(h);if(x<-40||x>W+40)return;const hot=h.style==='heat',c1=hot?['#ff6a2a','#ffd06a']:['#ff3d8b','#ffe0f0'],cx=x+h.w/2;
  pxRect(x-6,h.y-8,h.w+12,12,'#3b3050');pxRect(x-6,h.y+h.h-4,h.w+12,12,'#3b3050');pxRect(cx-2,h.y-4,4,4,st?c1[0]:'#777');pxRect(cx-2,h.y+h.h,4,4,st?c1[0]:'#777');
  if(st===2){if(hot){for(let yy=h.y+4;yy<h.y+h.h-4;yy+=8){const o=((yy/8|0)+Math.floor(gt*12))%2?3:-3;pxRect(x+o,yy,h.w,8,c1[0]);pxRect(x+o+4,yy,h.w-8,8,c1[1]);}}else{pxRect(cx-6,h.y+4,12,h.h-8,'#ff3d8b44');pxRect(cx-3,h.y+4,6,h.h-8,c1[0]);pxRect(cx-1,h.y+4,2,h.h-8,c1[1]);}}
  else if(st===1){if(Math.floor(gt*14)%2)pxRect(cx-1,h.y+4,3,h.h-8,c1[0]);}else pxRect(cx-1,h.y+4,2,h.h-8,'#ffffff22');return;}
 case'energy':{const r=hr(h),x=Math.round(r.x-cm),y=Math.round(r.y);if(x<-90||x>W+90)return;pxRect(x-2,y-2,r.w+4,r.h+4,'#2a1d5a');pxRect(x,y,r.w,r.h,'#7a5cff');pxRect(x+2,y+2,r.w-4,r.h-4,'#a9f4ff');const f=Math.floor(gt*10)%2;pxRect(x+(f?3:r.w-6),y+(f?3:r.h-6),3,3,'#fff');
  if(h.v==='v'){for(let k=8;k<r.w-8;k+=16)pxRect(x+k,y-5,4,4,'#a9f4ff');}else if(h.v==='h'){for(let k=8;k<r.h-8;k+=16)pxRect(x-5,y+k,4,4,'#a9f4ff');}else{tri(x+r.w/2,y-8,x+r.w/2-4,y,x+r.w/2+4,y,'#ffe27a');tri(x+r.w/2,y+r.h+8,x+r.w/2-4,y+r.h,x+r.w/2+4,y+r.h,'#ffe27a');}return;}}}
function drawDecor(o){const x=Math.round(o.x-camera),y=o.y,ci=defs[stage].ch;if(x<-30||x>W+30)return;
 if(ci===0){pxRect(x,y-25,8,25,'#368f61');pxRect(x-8,y-34,12,9,'#61c96b');pxRect(x+5,y-43,13,10,'#8cda66');if(o.type%2)pxRect(x+14,y-8,4,4,o.type===1?'#ff8aa8':'#fff08a');}
 else if(ci===1){pxRect(x+3,y-22,6,22,'#e8d6b5');pxRect(x-5,y-32,22,12,['#e66e91','#7fe0d0','#ffb35a','#b07dff'][o.type]);pxRect(x,y-29,5,4,'#fff');pxRect(x+9,y-27,4,3,'#fff');}
 else if(ci===2){if(o.ice){tri(x,y,x+8,y-34,x+16,y,'#bfe9ff');tri(x+10,y,x+17,y-22,x+24,y,'#8fd0f5');}else{pxRect(x,y-14,18,14,'#5a3b4d');pxRect(x+3,y-16,10,4,'#ff8a3a');pxRect(x+6,y-10,3,3,'#ffd06a');}}
 else{tri(x,y,x+7,y-30,x+14,y,'#7a5cff');tri(x+8,y,x+16,y-20,x+22,y,'#a9f4ff');if(Math.sin(gt*3+o.x)>0)pxRect(x+6,y-38,3,3,'#fff');}}
function drawWorld(){const d=defs[stage],ci=d.ch;
 if(ci===2||stage===39&&false){for(let x=0;x<W;x+=8){const wy=Math.round(Math.sin(gt*2+x*.05+camera*.01)*3);pxRect(x,498+wy,8,H-498-wy,'#ff6a2a');pxRect(x,498+wy,8,3,'#ffd06a');}}
 plats.forEach(drawPlatform);decor.forEach(drawDecor);
 springPads.forEach(b=>{const x=Math.round(b.x-camera),pu=Math.sin(gt*5+b.phase)*2,pY=b.platformY;if(x<-70||x>W+70)return;
  if(b.big){pxRect(x+20,pY-18,16,18,'#f1c5a4');pxRect(x,pY-32+pu,56,14,'#e0527a');pxRect(x+8,pY-42+pu,40,12,'#f58ab1');pxRect(x+12,pY-36+pu,6,5,'#fff0d4');pxRect(x+34,pY-38+pu,6,5,'#fff0d4');pxRect(x+24,pY-26+pu,5,4,'#fff0d4');}
  else{pxRect(x,b.y+4,36,9,'#9d4e76');pxRect(x+3,b.y+1+pu,30,8,'#f58ab1');pxRect(x+8,b.y-2+pu,20,5,'#ffd5a0');pxRect(x+14,b.y-3+pu,8,3,'#fff2d2');}});
 dyn.forEach(drawDyn);
 items.forEach(it=>{if(it.got)return;let x=Math.round(it.x-camera),y=Math.round(it.y+Math.sin(performance.now()/350+it.bob)*4);pxRect(x-6,y-9,12,18,'#d98b24');pxRect(x-4,y-10,8,17,'#ffd34d');pxRect(x-1,y-6,3,7,'#fff3b4');});
 haz.forEach(drawHaz);
 fogs.forEach(f=>{const x=f.x-camera;if(x>W||x+f.w<0)return;const u=((gt+f.ph)%f.T)/f.T,on=u>.3&&u<.85;g.fillStyle=on?'rgba(120,200,140,.22)':'rgba(170,230,170,.07)';for(let i=0;i<6;i++)g.fillRect(x+i*70+Math.sin(gt+i)*14,300+(i%3)*40,110,34);});
 enemies.forEach(e=>{if(!e.alive)return;let x=Math.round(e.x-camera),y=Math.round(e.y);const fur=['#b4c5d8','#a9e1bc','#c4e9f5','#c7b6f2'][ci];if(e.fly){const wf=Math.floor(gt*8)%2;pxRect(x+8,y+8,16,14,'#3c344c');pxRect(x+10,y+10,12,10,fur);pxRect(x+12,y+13,3,3,'#fff8df');pxRect(x+18,y+13,3,3,'#fff8df');pxRect(x-4,y+(wf?4:10),14,6,'#3c344c');pxRect(x+22,y+(wf?4:10),14,6,'#3c344c');pxRect(x+8,y+3,4,6,'#3c344c');pxRect(x+20,y+3,4,6,'#3c344c');return;}pxRect(x+5,y+7,22,19,'#3c344c');pxRect(x+9,y+2,14,9,'#3c344c');pxRect(x+7,y+8,20,16,fur);pxRect(x+10,y+12,4,5,'#fff8df');pxRect(x+21,y+12,4,5,'#fff8df');pxRect(x+12,y+14,2,3,'#332d43');pxRect(x+22,y+14,2,3,'#332d43');pxRect(x+14,y+21,5,2,'#d77d8a');pxRect(x+7,y+25,7,4,'#3c344c');pxRect(x+21,y+25,7,4,'#3c344c');});
 shots.forEach(s=>{pxRect(s.x-camera-5,s.y-5,10,10,'#fff0a0');pxRect(s.x-camera-2,s.y-2,4,4,'#ff9f56');});
 const flag=(x,y,active)=>{let fx=Math.round(x-camera);if(fx>-40&&fx<W+40){pxRect(fx,y-47,5,48,'#604b52');pxRect(fx+5,y-46,27,15,active?'#ff9a69':'#68c98b');pxRect(fx+5,y-46,9,5,'#fff0c8');pxRect(fx-5,y-2,15,4,'#604b52');pxRect(fx+8,y-28,4,4,'#fff4b0');}};flag(checkpoint.x,checkpoint.y,true);checkpointSpots.forEach((cp,i)=>flag(cp.x+17,cp.y,i===checkpointIndex));
 let gx=goal-camera;
 pxRect(gx-28,goalFloorY-8,120,8,'#60465f');pxRect(gx-20,goalFloorY-13,104,5,'#f2c879');
 pxRect(gx-12,goalFloorY-20,16,7,'#c18b62');pxRect(gx+67,goalFloorY-20,16,7,'#c18b62');
 pxRect(gx,goalY,64,105,'#59466f');pxRect(gx+5,goalY+4,54,101,'#e8b96f');pxRect(gx+10,goalY+9,44,96,'#6b9ca7');
 pxRect(gx+16,goalY+16,32,89,'#b7ead6');pxRect(gx+20,goalY+22,24,83,'#79c9c0');
 const shimmer=Math.sin(performance.now()/170)*3;pxRect(gx+22,goalY+29+shimmer,20,4,'#e9fff0');pxRect(gx+26,goalY+42-shimmer,12,4,'#fff3b0');
 pxRect(gx+37,goalY+55,5,6,'#fff0a0');pxRect(gx-5,goalY-7,8,8,'#fff0b0');pxRect(gx+61,goalY-7,8,8,'#fff0b0');drawPlayer();}
function drawPlayer(){let p=player,x=Math.round(p.x-camera),y=Math.round(p.y);g.save();if(p.inv>0&&Math.floor(p.inv*12)%2===0)g.globalAlpha=.45;pxRect(x+5,y+32,20,4,'#33465a55');const dark='#343448',light=equipped==='mint'?'#8de3c2':['#d6dce5','#e8d6b5','#cfe6f5','#d8c9f0'][defs[stage].ch];pxRect(x+3,y+9,23,21,dark);pxRect(x+5,y+3,7,10,dark);pxRect(x+18,y+3,7,10,dark);pxRect(x+6,y+8,20,19,light);pxRect(x+8,y+5,14,5,light);pxRect(x+8,y+16,5,6,'#fff6df');pxRect(x+19,y+16,5,6,'#fff6df');pxRect(x+10,y+18,2,4,dark);pxRect(x+20,y+18,2,4,dark);pxRect(x+14,y+24,4,2,'#e98b88');pxRect(x+1,y+25,7,5,dark);pxRect(x+22,y+26,7,5,dark);if(accessory){pxRect(x+8,y-1,13,4,'#ffd34d');pxRect(x+13,y-5,5,5,'#fff0a0');}if(p.atk>0){pxRect(x+(p.face>0?27:-8),y+14,10,5,'#fff2a6');pxRect(x+(p.face>0?33:-3),y+10,5,13,'#ffb85a');}g.restore();}
function burst(x,y,col){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.7)*4,life:1,col});}
function respawn(){player.x=checkpoint.x;player.y=checkpoint.y-player.h;player.vx=0;player.vy=0;player.inv=1.1;player.on=false;camera=clamp(player.x-W*.34,0,defs[stage].length-W);burst(player.x+14,player.y+15,'#fff0a0');}
function hurt(){if(player.inv>0)return;sfx(180,.18,'sawtooth');respawn();}
function update(dt){if(mode!=='play')return;gt+=dt;let p=player,max=keys.Shift?5.1:3.7;const d=defs[stage];if(keys.KeyC&&shopOwned.shield&&shieldReady){shieldReady=false;shieldTime=2.2;p.inv=2.2;sfx(660,.18,'triangle');setTimeout(()=>{shieldReady=true;},6500);}
 const onIce=p.on&&p.ice,acc=onIce?.17:.62,fr=onIce?.972:.78;
 if(keys.ArrowRight||keys.KeyD){p.vx=Math.min(max,p.vx+acc);p.face=1;}else if(keys.ArrowLeft||keys.KeyA){p.vx=Math.max(-max,p.vx-acc);p.face=-1;}else{p.vx*=fr;if(Math.abs(p.vx)<.05)p.vx=0;}
 if((keys.Space||keys.ArrowUp||keys.KeyW)&&p.on){p.vy=-11.5;p.on=false;burst(p.x+14,p.y+32,'#fff0a0');}
 if((keys.KeyX||keys.KeyJ)&&p.atk<=0){p.atk=.22;shots.push({x:p.x+p.w/2+p.face*23,y:p.y+17,vx:p.face*8,life:.65});}
 stepDyn(dt);
 const oldBottom=p.y+p.h;p.vy=Math.min(13,p.vy+.55);p.x+=p.vx;p.y+=p.vy;p.x=clamp(p.x,0,d.length-30);p.on=false;p.ice=false;dyn.forEach(m=>m.touch=false);
 [...plats,...dyn.filter(m=>m.solid)].forEach(pl=>{if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&oldBottom<=pl.y+5&&p.y+p.h>=pl.y-(pl.dy>0?pl.dy+1:0)&&p.vy>=0){p.y=pl.y-p.h;p.vy=0;p.on=true;if(pl.dx)p.x+=pl.dx;if(pl.ice)p.ice=true;if(pl.kind)pl.touch=true;}});
 dyn.forEach(m=>{if(m.kind==='crumble'&&m.touch&&m.state===0){m.state=1;m.timer=m.delay;sfx(240,.08,'square');}});
 if(p.on){const spring=springPads.find(b=>p.x+p.w>b.x&&p.x<b.x+b.w&&Math.abs((p.y+p.h)-b.platformY)<2);if(spring){p.vy=-spring.pow;p.on=false;burst(spring.x+spring.w/2,spring.platformY-5,'#ffb5d1');sfx(780,.14,'triangle');}}
 if(p.y>H+35)respawn();
 if(p.inv<=0){const px=p.x+5,py=p.y+4,pw=p.w-10,ph=p.h-7;for(const h of haz){const r=hr(h);if(r&&px<r.x+r.w&&px+pw>r.x&&py<r.y+r.h&&py+ph>r.y){hurt();break;}}}
 enemies.forEach(e=>{if(!e.alive)return;e.x+=e.dir*(e.speed||1.05);if(e.x<e.lo||e.x>e.hi)e.dir*=-1;if(e.fly)e.y=e.homeY+Math.sin(gt*2.2+e.ph)*e.amp;if(p.inv<=0&&p.x+p.w>e.x&&p.x<e.x+30&&p.y+p.h>e.y&&p.y<e.y+29){if(p.vy>1&&p.y+p.h<e.y+17){e.alive=false;p.vy=-7.5;burst(e.x,e.y,'#e5d3ff');}else hurt();}});
 shots.forEach(s=>{s.x+=s.vx;s.life-=dt;enemies.forEach(e=>{if(e.alive&&Math.abs(s.x-e.x-15)<22&&Math.abs(s.y-e.y-14)<22){e.alive=false;s.life=0;burst(e.x,e.y,'#fff0a2');}});});shots=shots.filter(s=>s.life>0);
 items.forEach(it=>{if(!it.got&&Math.abs(p.x+14-it.x)<19&&Math.abs(p.y+17-it.y)<25){it.got=true;coins++;$('coins').textContent=coins;burst(it.x,it.y,'#ffd45c');}});
 if(checkpointIndex<checkpointSpots.length){const cp=checkpointSpots[checkpointIndex],feet=p.y+p.h;const ground=plats.find(pl=>!pl.floating&&Math.abs(pl.y-cp.y)<2&&cp.x>=pl.x&&cp.x<=pl.x+pl.w);if(ground&&p.on&&p.x+p.w>=cp.x-12&&p.x<=cp.x+42&&Math.abs(feet-cp.y)<7){checkpoint={x:cp.x-17,y:ground.y};checkpointIndex++;updateHud();burst(cp.x+17,cp.y-30,'#8be0a4');sfx(1046,.1);setTimeout(()=>sfx(1397,.13),90);}}
 let ft=0;fogs.forEach(f=>{const u=((gt+f.ph)%f.T)/f.T;if(u>.3&&u<.85&&p.x>f.x-30&&p.x<f.x+f.w+30)ft=1;});fogLvl+=(ft-fogLvl)*.08;
 if(p.inv>0)p.inv-=dt;if(shieldTime>0){shieldTime-=dt;if(shieldTime<=0)p.inv=0;}if(p.atk>0)p.atk-=dt;p.anim+=Math.abs(p.vx)*.08;camera=clamp(p.x-W*.34,0,d.length-W);
 if(p.on&&p.x+p.w>goal-8&&p.x<goal+66&&Math.abs((p.y+p.h)-goalFloorY)<5){mode='clear';sfx(1318,.2);if(stage===39){showEnding();return;}$('clear').classList.remove('hidden');const ci=d.ch;
  if(stage===39){$('clearTitle').textContent='🎉 모든 모험 완료! 🎉';$('clearDesc').textContent=`축하해! 원더 트레일 40단계를 모두 정복했어! 코인 ${coins}개를 모았어.`;$('nextBtn').textContent='처음부터 다시 모험하기 ↻';}
  else if(d.n===9){$('clearTitle').textContent=`${chapters[ci].n} 클리어!`;$('clearDesc').textContent=`${chapters[ci].title} 정복! 다음은 ‘${chapters[ci+1].title}’. 코인 ${coins}개 보유.`;$('nextBtn').textContent='다음 챕터 →';}
  else{$('clearTitle').textContent=`STAGE ${stage+1} 클리어!`;$('clearDesc').textContent=`코인 ${coins}개를 모았어. 다음 코스가 기다리고 있어!`;$('nextBtn').textContent='다음 스테이지 →';}}
 particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.1;q.life-=.04;});particles=particles.filter(q=>q.life>0);}
function drawOverlay(){const d=defs[stage],ci=d.ch;
 if(fogLvl>.02){const px=player.x-camera+14,py=player.y+17,gr=g.createRadialGradient(px,py,45,px,py,190);gr.addColorStop(0,'rgba(40,70,60,0)');gr.addColorStop(1,`rgba(36,60,52,${.94*fogLvl})`);g.fillStyle=gr;g.fillRect(0,0,W,H);}
 const cw=14,gp=2,cg=8,tw=40*cw+39*gp+3*(cg-gp),x0=(W-tw)/2;let cx=x0;
 for(let i=0;i<40;i++){const done=i<stage,cur=i===stage;pxRect(cx,H-14,cw,5,'#00000055');if(done)pxRect(cx,H-14,cw,5,'#ffd34d');else if(cur)pxRect(cx,H-14,Math.max(2,cw*clamp(player.x/d.length,0,1)),5,'#fff');cx+=cw+gp+(i%10===9?cg-gp:0);}
 g.font='9px Galmuri11,monospace';g.textAlign='center';g.fillStyle='#ffffffdd';g.fillText(`${chapters[ci].n}  ·  STAGE ${stage+1}/40  ·  ${d.n+1}/10`,W/2,H-20);
 if(fade>0){const pal=d.sky[0];if(d.n===0){const w=W/16;for(let i=0;i<16;i++){const hh=H*clamp(fade*1.2-i*.04,0,1);pxRect(i*w,H-hh,w+1,hh,i%2?pal:'#fffdf2');}}else{g.globalAlpha=clamp(fade,0,1);g.fillStyle='#2b3a55';g.fillRect(0,0,W,H);g.globalAlpha=1;}}
 if(banner&&banner.t>0&&mode==='play'){const a=clamp(Math.min(banner.t*2,(banner.t0-banner.t)*3),0,1);g.globalAlpha=a;pxRect(W/2-200,86,400,66,'#34435d');pxRect(W/2-197,89,394,60,'#fffdf2');g.fillStyle='#e58a70';g.font='bold 11px Galmuri11,monospace';g.fillText(banner.top,W/2,112);g.fillStyle='#30475c';g.font='bold 20px Galmuri11,monospace';g.fillText(banner.sub,W/2,138);g.globalAlpha=1;}
 g.textAlign='left';}
function render(){if(mode==='ending'){drawEnding();return;}bg();drawWorld();particles.forEach(q=>{g.globalAlpha=q.life;pxRect(q.x-camera,q.y,4,4,q.col);g.globalAlpha=1;});drawOverlay();}

let endPage=0,et=0;
const endTexts=()=>[['탈출','별빛의 종착지 끝에서 마지막 문이 열렸다. 눈부신 빛 속으로 한 걸음, 두 걸음… 모험가는 마침내 길고 위험했던 트레일을 벗어났다.'],['새로운 아침','눈을 떠 보니 익숙한 초록 언덕 위. 40개의 세계를 지나온 발걸음은 가벼웠고, 멀리 작은 집의 굴뚝에서 연기가 피어오르고 있었다.'],['집으로',`주머니 속에는 모험 내내 모은 코인 ${coins}개가 짤랑거렸다. 모험가는 문을 열고 환하게 외쳤다. “다녀왔어!”`],['별이 된 이야기','그날 밤, 하늘에는 새로운 별자리가 생겼다. 네모난 얼굴의 작은 모험가를 닮은 별들. 사람들은 그 별자리를 ‘원더 트레일’이라 불렀다.']];
function showEnding(){mode='ending';endPage=0;et=0;$('ending').classList.remove('hidden');setEnding();}
function setEnding(){const t=endTexts()[endPage];$('endEyebrow').textContent=`ENDING ${endPage+1}/4`;$('endTitle').textContent=t[0];$('endDesc').textContent=t[1];$('endNext').textContent=endPage===3?'처음부터 다시 모험하기 ↻':'다음 →';}
$('endNext').onclick=()=>{if(endPage<3){endPage++;et=0;setEnding();}else{$('ending').classList.add('hidden');stage=0;coins=0;resetStage();start();}};
function heroAt(x,y){const o={x:player.x,y:player.y,inv:player.inv,atk:player.atk},c=camera;player.x=x;player.y=y;player.inv=0;player.atk=0;camera=0;drawPlayer();player.x=o.x;player.y=o.y;player.inv=o.inv;player.atk=o.atk;camera=c;}
function endSky(a,b){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H);}
function endHouse(x,y,lit){pxRect(x,y-70,120,70,'#e8c8a0');pxRect(x,y-70,120,6,'#c9a47a');tri(x-14,y-70,x+60,y-130,x+134,y-70,'#c4574f');pxRect(x+92,y-122,14,34,'#8a6a5a');pxRect(x+48,y-44,26,44,'#7a4a36');pxRect(x+58,y-22,4,4,'#ffd34d');pxRect(x+12,y-52,24,22,lit?'#ffe27a':'#9edff2');pxRect(x+12,y-42,24,2,'#7a4a36');pxRect(x+23,y-52,2,22,'#7a4a36');pxRect(x+84,y-52,24,22,lit?'#ffe27a':'#9edff2');}
function endHills(c1,c2,y){[[c1,0,.004,36],[c2,1,.007,22]].forEach(([c,l,f,a])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=10)g.lineTo(x,y+l*30+Math.sin(x*f+l*2)*a);g.lineTo(W,H);g.fill();});}
function drawEnding(){const T=et;g.textAlign='left';
 if(endPage===0){endSky('#150f3a','#6a4bb0');for(let i=0;i<60;i++)pxRect((i*137)%W,(i*61)%330,2+i%2,2+i%2,Math.sin(T*2+i)>0?'#fff':'#ffffff66');
  const cx=700,cy=300;g.fillStyle='rgba(255,240,170,.13)';for(let i=0;i<6;i++){const a=i*1.05+T*.3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*700,cy+Math.sin(a)*700);g.lineTo(cx+Math.cos(a+.22)*700,cy+Math.sin(a+.22)*700);g.fill();}
  pxRect(0,400,W,140,'#2e2760');pxRect(0,400,W,8,'#a9a0ff');pxRect(cx-62,cy-102,124,204,'#59466f');pxRect(cx-52,cy-92,104,192,'#e8b96f');pxRect(cx-40,cy-80,80,180,'#fff6c8');pxRect(cx-24,cy-64,48,164,'#fff');
  const hx=Math.min(650,100+T*75);g.globalAlpha=T>7.5?Math.max(0,1-(T-7.5)):1;heroAt(hx,366);g.globalAlpha=1;}
 else if(endPage===1){endSky('#ffb88a','#bfe9f0');for(let i=0;i<30;i++)pxRect((i*137)%W,(i*61)%200,2,2,'#ffffff'+(Math.max(0,Math.floor(120-T*30))).toString(16).padStart(2,'0'));
  const sy=380-Math.min(T*14,170);pxRect(740,sy,64,64,'#fff4a8');pxRect(732,sy+8,80,48,'#fff4a8');
  endHills('#8fd9a8','#63cda0',330);pxRect(0,430,W,110,'#65bd4e');pxRect(0,430,W,8,'#a5e65d');endHouse(650,430,true);
  for(let i=0;i<5;i++){const k=(T*.6+i*.2)%1;pxRect(744+Math.sin(k*6+i)*8,300-k*90,8+k*8,8+k*8,`rgba(255,255,255,${.7-k*.6})`);}
  heroAt(Math.min(540,80+T*60),396);}
 else if(endPage===2){endSky('#4a3a7a','#f2a07a');for(let i=0;i<24;i++)pxRect((i*149)%W,(i*53)%220,2,2,'#fff');endHills('#5b4a8a','#46397a',340);pxRect(0,440,W,100,'#4f9a4a');pxRect(0,440,W,8,'#7fc870');
  endHouse(500,440,true);g.fillStyle='rgba(255,226,122,.25)';g.beginPath();g.moveTo(548,440);g.lineTo(520,540);g.lineTo(620,540);g.lineTo(572,440);g.fill();
  heroAt(Math.min(440,60+T*70),406);
  for(let i=0;i<Math.min(coins,15);i++){const r=Math.floor((Math.sqrt(8*i+1)-1)/2),c0=i-r*(r+1)/2,x=170+c0*14-r*7,y=470-r*12;pxRect(x,y,12,10,'#d98b24');pxRect(x+2,y-1,8,9,'#ffd34d');if(Math.sin(T*3+i)>.8)pxRect(x+4,y-8,3,3,'#fff');}
  g.fillStyle='#fffdf2';g.font='bold 13px Galmuri11,monospace';g.fillText(`✦ ${coins}`,150,500);}
 else{endSky('#0d0a2e','#3a2f7a');for(let i=0;i<90;i++)pxRect((i*137)%W,(i*61)%380,2+i%2,2+i%2,Math.sin(T*2+i)>-.3?'#fff':'#ffffff55');
  const P=[[400,110],[480,110],[560,110],[400,190],[560,190],[400,270],[480,270],[560,270],[440,160],[520,160],[460,225],[500,225]];
  g.strokeStyle='#ffe27a88';g.lineWidth=2;[[0,1],[1,2],[2,4],[4,7],[7,6],[6,5],[5,3],[3,0],[8,9],[10,11]].forEach(([a,b])=>{if(T>Math.max(a,b)*.3+.3){g.beginPath();g.moveTo(P[a][0],P[a][1]);g.lineTo(P[b][0],P[b][1]);g.stroke();}});
  P.forEach((q,i)=>{if(T>i*.3){const s=4+Math.sin(T*4+i)*1.5;pxRect(q[0]-s/2,q[1]-s/2,s,s,'#fff4b0');pxRect(q[0]-1,q[1]-s,2,s*2,'#ffe27a');}});
  endHills('#1d1850','#141040',400);pxRect(0,470,W,70,'#141040');endHouse(120,470,true);heroAt(300,436);
  if(T>5){g.globalAlpha=Math.min(1,(T-5)/1.5);g.fillStyle='#ffe27a';g.font='bold 34px Galmuri11,monospace';g.textAlign='center';g.fillText('THE  END',W/2,64);g.globalAlpha=1;g.textAlign='left';}}}
function loop(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;update(dt);if(mode==='ending')et+=dt;if(mode==='play'){fade=Math.max(0,fade-dt*(defs[stage].n===0?.9:1.6));if(banner)banner.t-=dt;}render();requestAnimationFrame(loop);}
function start(){mode='play';['start','pause','clear','ending'].forEach(id=>$(id).classList.add('hidden'));}
$('startBtn').onclick=()=>{stage=0;coins=0;resetStage();start();};$('resumeBtn').onclick=start;$('pauseBtn').onclick=()=>{if(mode==='play'){mode='pause';$('pause').classList.remove('hidden');}};$('nextBtn').onclick=()=>{if(stage===39){stage=0;coins=0;}else{stage++;}resetStage();start();};$('soundBtn').onclick=toggleMusic;
$('shopBtn').onclick=()=>{if(mode==='play'||mode==='pause'){mode='shop';$('shop').classList.remove('hidden');renderShop();}};
$('shopClose').onclick=()=>{$('shop').classList.add('hidden');mode='play';};
function renderShop(){ $('shopCoins').textContent=coins; document.querySelectorAll('[data-buy]').forEach(b=>{const id=b.dataset.buy,owned=!!shopOwned[id];b.textContent=owned?(id==='mint'?'보유 · 장착':'보유 완료'):({mint:'구매 · 35 코인',star:'구매 · 20 코인',shield:'구매 · 60 코인'}[id]);b.disabled=owned||coins<({mint:35,star:20,shield:60}[id]);});$('equipMint').textContent=equipped==='mint'?'민트 캐릭터 장착 중':'민트 캐릭터 장착';$('equipStar').textContent=accessory?'별 장신구 장착 중':'별 장신구 장착';}
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy,cost={mint:35,star:20,shield:60}[id];if(!shopOwned[id]&&coins>=cost){coins-=cost;shopOwned[id]=true;if(id==='mint')equipped='mint';if(id==='star')accessory=true;updateHud();renderShop();sfx(1175,.16);}});$('equipMint').onclick=()=>{if(shopOwned.mint){equipped='mint';renderShop();}};$('equipStar').onclick=()=>{if(shopOwned.star){accessory=true;renderShop();}};
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='KeyP'&&mode==='play')$('pauseBtn').click();});addEventListener('keyup',e=>keys[e.code]=false);resetStage();requestAnimationFrame(loop);
})();
