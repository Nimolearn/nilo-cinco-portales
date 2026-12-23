// Jefes, segunda capa: ayudantes que acuden a la llamada, un poder nuevo por guardián y el Sr. Aburrido
// asomándose a animar (a aburrir) en la última fase. Todo avisa antes de hacer daño.
// Estado en b._x. No toca la lógica de cada jefe: envuelve updateBoss/updateBoss2 y drawBoss/drawBoss2.
const JF = {
  bosque:  {helper:null,     call:'¡Brotes, a mí!',            sp:'roots',  spSay:'¡Raíces, arriba!'},
  lago:    {helper:'jelly',  call:'¡Medusas, a mí! ¡Glub!',    sp:'dark',   spSay:'¡Apago la luz! ¡Glub!'},
  volcan:  {helper:'sala',   call:'¡Salamandras, al cráter!',  sp:'geyser', spSay:'¡Que suba la lava!'},
  cumbre:  {helper:'bolin',  call:'¡Bolines, a rodar!',        sp:'wind',   spSay:'¡Soplo de ventisca!'},
  gruta:   {helper:'babosa', call:'¡Babosas, a mis túneles!',  sp:'rocks',  spSay:'¡Que tiemble el techo!'},
  castillo:{helper:'reloj',  call:'Relojes... que pase lento.', sp:null,    spSay:''}
};
const JF_ABU = ['¡Deberes para ti, zorrito!','¡Cien cuentas para mañana!','Deberes, deberes y más deberes...','Aaaah... copia esto cien veces.','¿Jugar? Qué pérdida de tiempo...','Una ficha gris para el zorro.','Bostezo... ¿todavía sigues ahí?','¡Y para el lunes, otras veinte!','Sin recreo hasta que acabes.','Menos saltos y más copiar.'];
// lo primero que dice al asomarse, distinto en cada mundo
const JF_ABU_HI = {bosque:'¡Esa zarza la llené yo de espinas!',lago:'A Farolón le apagué yo la imaginación.',volcan:'¿Valor? Mejor quédate sentado, como Magmo.',cumbre:'Ventisco ya no juega: le di un buen sermón.',gruta:'A Don Topo le quité el ingenio. Y ahora, a ti.',castillo:'Bienvenido a mi clase gris.'};
function jfKind(b){ return b.kind||'bosque'; }
// 0 Bosque, 1 Lago, 2 Volcán, 3 Cumbre, 4 Gruta: las peleas se complican a medida que Nilo tiene más poderes
function jfLv(b){ const i=WORLD_ORDER.indexOf(jfKind(b)), d=typeof diffGet==='function'?diffGet():1; return clamp((i<0?0:i)+(d-1)*2,0,5); }
function jfGy(b){ return b.gy!==undefined?b.gy:L.ground; }
function jfX(b){ return b._x||(b._x={hl:[],callT:4,spT:6,sp:null,abu:null,paper:[],phase:b.phase}); }
function jfFighting(b){ return !b.dead && b.state!=='sleep' && b.state!=='intro' && b.state!=='stun' && scene==='play'; }
function jfClear(b,poof){ const X=b._x; if(!X) return; for(const e of X.hl){ if(e.alive && poof){ burst(e.x+e.w/2,e.y+e.h/2,14,'#FFF6DE',220,0.4,5,0); } const k=L.enemies.indexOf(e); if(k>=0) L.enemies.splice(k,1); }
  X.hl=[]; X.sp=null; X.paper=[]; jfWindOff(b); if(X.darkOn){ L.dark=X.dark0; X.darkOn=false; delete b.lx; delete b.ly; delete b.lr; } }
function jfReset(){ const b=L&&L.boss; if(!b||!b._x) return; jfClear(b,false); b._x.callT=5; b._x.spT=7; if(b._x.abu) b._x.abu.cd=4; }
function jfWindOff(b){ const X=b._x; if(X&&X.wind){ const k=L.zones.indexOf(X.wind); if(k>=0) L.zones.splice(k,1); X.wind=null; } }

// ---- ayudantes ----
function jfSpawn(b){ const X=jfX(b), kd=jfKind(b), D=JF[kd], gy=jfGy(b); const mid=(b.arenaL+b.arenaR)/2, far=(P.x+P.w/2<mid)?1:-1;
  let x=mid+far*((b.arenaR-b.arenaL)/2-230)+rnd(-40,40); if(Math.abs(x-b.x)<170) x-=far*220; x=clamp(x,b.arenaL+90,b.arenaR-90);
  let e;
  if(!D.helper){ e={type:'bud',x,y:gy-340,w:46,h:40,vx:-far*70,alive:true,t:0,x0:x,y0:gy-40,squash:0,mode:'calm',mt:0,cd:1.4}; }
  else { const E=EDEF[D.helper]; const fly=E.ai==='jelly'||E.ai==='flutter'; const y=fly?clamp(P.y-120,120,gy-260):gy-340;
    e={type:E.ai,skin:D.helper,x,y,w:E.w,h:E.h,vx:(E.vx?-far*Math.abs(E.vx):0),alive:true,t:0,x0:x,y0:y,squash:0,mode:'calm',mt:0,cd:1.4,guard:E.guard,cause:E.cause}; if(E.ai==='jelly') e.amp=90; }
  e.helper=true; L.enemies.push(e); X.hl.push(e);
  burst(e.x+e.w/2,e.y+e.h/2,18,'#FFF6DE',260,0.5,5,0); rings.push({x:e.x+e.w/2,y:e.y+e.h/2,t:0,max:0.45,r:90,c:'#FFF6DE'}); Sfx.play('portal'); }
function jfHelpers(b,dt){ const X=jfX(b), kd=jfKind(b);
  for(let i=X.hl.length-1;i>=0;i--){ const e=X.hl[i];
    if(e.alive && (e.y>jfGy(b)+500 || e.x<b.arenaL-260 || e.x>b.arenaR+260)){ const k=L.enemies.indexOf(e); if(k>=0) L.enemies.splice(k,1); X.hl.splice(i,1); continue; }
    if(!e.alive){ if(!e._paid){ e._paid=true; if(P.hearts<P.maxHearts){ P.hearts++; floatText(e.x+e.w/2,e.y-46,'+1 corazón',C.coral); Sfx.play('heart'); } else { run.bonus=(run.bonus||0)+2; run.gemPulse=1; floatText(e.x+e.w/2,e.y-46,'+2 gemas','#9fe6ff'); } }
      if(e.squash>2.6){ const k=L.enemies.indexOf(e); if(k>=0) L.enemies.splice(k,1); X.hl.splice(i,1); } } }
  const lv=jfLv(b); if(b.phase<(lv===0?3:2) || !b.asked || !jfFighting(b)) return;
  const max=(b.phase>=3&&lv>=2)?2:1, alive=X.hl.filter(e=>e.alive).length; X.callT-=dt;
  if(alive<max && X.callT<=0 && X.hl.length<max+1){ X.callT=(b.phase>=3?10:13)+(lv===0?6:lv===1?3:0); if(!X.called||alive===0){ b._say={t:JF[kd].call,life:2.6}; X.called=true; } jfSpawn(b); } }

// ---- poderes nuevos ----
function jfSpecialStart(b){ const X=jfX(b), kd=jfKind(b), D=JF[kd], gy=jfGy(b), px=P.x+P.w/2; if(!D.sp) return;
  b._say={t:D.spSay,life:2.6}; Sfx.play('boss'); addShake(6);
  const spots=(n,gap)=>{ const a=[]; for(let i=0;i<n;i++){ const x=clamp(px+(i-(n-1)/2)*gap+rnd(-24,24),b.arenaL+70,b.arenaR-70); if(Math.abs(x-b.x)>120||n===1) a.push(x); } return a; };
  if(D.sp==='roots'){ X.sp={k:'roots',t:0,marks:spots((b.phase>=3&&jfLv(b)>=2)?3:2,210).map((x,i)=>({x,d:0.95+i*0.22,life:1.15}))}; }
  else if(D.sp==='geyser'){ X.sp={k:'geyser',t:0,marks:spots((b.phase>=3&&jfLv(b)>=2)?3:2,230).map((x,i)=>({x,d:1.05+i*0.25,life:1.25}))}; }
  else if(D.sp==='rocks'){ X.sp={k:'rocks',t:0,marks:spots(b.phase>=3?4:3,170).map((x,i)=>({x,d:0.9+i*0.3,life:0.55}))}; }
  else if(D.sp==='wind'){ const dir=(px<(b.arenaL+b.arenaR)/2)?-1:1, per=60; X.sp={k:'wind',t:0,dur:3.6};
    X.wind={kind:'wind',x:b.arenaL,y:gy-560,w:b.arenaR-b.arenaL,h:560,fx:dir*330,per,dur:2.6,ph:(per-0.8)-gt,k:0}; L.zones.push(X.wind); }
  else if(D.sp==='dark'){ X.sp={k:'dark',t:0,dur:5}; X.dark0=L.dark; X.darkOn=true; } }
function jfSpecial(b,dt){ const X=jfX(b), gy=jfGy(b), pb={x:P.x,y:P.y,w:P.w,h:P.h};
  if(!X.sp){ const lv=jfLv(b); if(b.phase>=(lv===0?3:2) && b.asked && jfFighting(b)){ X.spT-=dt; if(X.spT<=0 && (b.state==='idle'||b.state==='hide')){ X.spT=(b.phase>=3?9:12)+(lv===0?6:lv===1?3:0); jfSpecialStart(b); } } return; }
  const s=X.sp; s.t+=dt;
  if(s.marks){ let live=false; for(const m of s.marks){ const a=s.t-m.d; if(a<m.life) live=true; if(a<0){ if(Math.random()<0.4) parts.push({x:m.x+rnd(-26,26),y:s.k==='rocks'?gy-rnd(380,520):gy-4,vx:rnd(-30,30),vy:s.k==='rocks'?rnd(120,260):rnd(-140,-40),life:0.4,max:0.4,color:s.k==='geyser'?'#FFB347':'#b9a58f',size:rnd(2,5),grav:300}); continue; }
      if(!m.on){ m.on=true; Sfx.play(s.k==='rocks'?'crate':'slam'); addShake(s.k==='rocks'?5:8); if(s.k!=='rocks') burst(m.x,gy,14,s.k==='geyser'?'#FFD166':'#7a5a3a',260,0.4,5,500); }
      if(a>=m.life) continue;
      if(s.k==='rocks'){ const ry=gy-620+(a/m.life)*600; if(Math.hypot(m.x-(P.x+P.w/2),ry-(P.y+P.h/2))<40){ if(P.rolling>0||P.spin>0) burst(m.x,ry,10,C.cream,220); else hurtPlayer(m.x,'boss'); m.d=-99; m.life=0; } if(a+dt>=m.life){ burst(m.x,gy-6,12,'#8b7a6a',240,0.4,5,600); addShake(4); } }
      else { const h=s.k==='geyser'?200:74, hw=s.k==='geyser'?24:30, k=Math.min(1,a/0.16)*Math.min(1,(m.life-a)/0.2); if(k>0.6 && ov(pb,{x:m.x-hw,y:gy-h*k,w:hw*2,h:h*k})) hurtPlayer(m.x,'boss'); } }
    if(!live) X.sp=null; }
  else if(s.k==='wind'){ if(s.t>=s.dur){ jfWindOff(b); X.sp=null; } }
  else if(s.k==='dark'){ const k=Math.min(1,s.t/0.5)*Math.min(1,(s.dur-s.t)/0.6); L.dark=Math.max(X.dark0||0,0.84*k); b.lx=b.x+(b.face||-1)*150; b.ly=b.y-110; b.lr=380; if(s.t>=s.dur){ L.dark=X.dark0; X.darkOn=false; delete b.lx; delete b.ly; delete b.lr; X.sp=null; } } }

// ---- el Sr. Aburrido se asoma en la última fase de los cinco guardianes ----
function jfAbu(b,dt){ const X=jfX(b), gy=jfGy(b); if(jfKind(b)==='castillo' || jfLv(b)<2) return;
  for(let i=X.paper.length-1;i>=0;i--){ const p=X.paper[i]; p.d-=dt; if(p.d>0) continue; p.y+=560*dt; p.rot+=dt*7;
    if(Math.hypot(p.x-(P.x+P.w/2),p.y-(P.y+P.h/2))<34){ if(P.rolling>0||P.spin>0){ burst(p.x,p.y,10,C.cream,220); } else hurtPlayer(p.x,'boss'); X.paper.splice(i,1); continue; }
    if(p.y>=gy-10){ burst(p.x,gy,8,'#d9dbe6',200,0.4,4,500); X.paper.splice(i,1); } }
  if(!X.abu){ if(b.phase>=3 && b.asked && jfFighting(b)){ X.abu={t:0,cd:5.2,out:0,say:{t:JF_ABU_HI[L.world]||'¡Yo hechicé a tu guardián!',life:5}}; Sfx.play('boss'); banner={title:'¡EL SR. ABURRIDO!',sub:'Tira deberes desde arriba: ¡esquívalos!',t:3.2};
    if(!save.seenAbu){ save.seenAbu=true; persist(); dialog={i:0,lines:[{who:'aburrido',t:'¡Yo hechicé a tu guardián! Y como sigues jugando... ¡toma DEBERES!'},{who:'chispa',t:'Sus deberes son esas hojas grises que caen de su nube. Cada hoja que te toca te quita un corazón: muévete y esquívalas.'}],done:()=>{}}; scene='dialog'; } } return; }
  const A=X.abu; A.t+=dt; if(A.say){ A.say.life-=dt; if(A.say.life<=0) A.say=null; }
  if(b.dead){ if(!A.out){ A.out=0.001; A.say={t:'¡Bah! Te espero en mi castillo...',life:2.4}; } A.out+=dt; return; }
  if(!jfFighting(b)) return; A.cd-=dt;
  if(A.cd<=0){ A.cd=jfLv(b)===2?8.5:6.5; A.n=(A.n||0)+1; A.say={t:JF_ABU[A.n%JF_ABU.length],life:2.4}; A.throwT=0.5; const px=P.x+P.w/2; for(let i=0;i<(jfLv(b)===2?1:2);i++) X.paper.push({x:clamp(px+(i?rnd(140,220)*(Math.random()<0.5?-1:1):0),b.arenaL+50,b.arenaR-50),y:cam.y-40,d:1.0+i*0.35,rot:0}); Sfx.play('ko'); }
  if(A.throwT>0) A.throwT-=dt; }
function jfAbuPos(b){ const A=b._x.abu, side=(b.x-cam.x>W/2)?-1:1; const bx=W/2-side*(W/2-150), k=Math.min(1,A.t/0.8), e=1-(1-k)*(1-k); return {x:bx,y:-200+e*525+Math.sin(gt*2)*8-(A.out?A.out*A.out*900:0),side}; }
function jfBubble(t,x,y,a){ g.save(); g.globalAlpha=a; g.font='800 17px '+FONT_T; const w=Math.min(520,g.measureText(t).width+60); x=clamp(x,w/2+12,W-w/2-12); g.translate(x,y);
  g.fillStyle='#3B2416'; rr(-w/2-3,-25,w+6,50,20); g.fill(); g.fillStyle='#FFF6DE'; rr(-w/2,-22,w,44,17); g.fill(); text(t,0,1,17,'#3B2416','center',FONT_T); g.restore(); }
function jfPaper(x,y,rot){ g.save(); g.translate(x,y); g.rotate(rot); g.scale(1.7,1.7); g.fillStyle='#3B2416'; rr(-19,-24,38,48,5); g.fill(); g.fillStyle='#F4F1E6'; rr(-16,-21,32,42,3); g.fill();
  g.fillStyle='#3B5BA9'; g.font='800 7px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('DEBERES',0,-15); g.fillStyle='#4a4f66'; g.font='700 6.5px sans-serif'; g.textAlign='left'; ['2+2=','7x8=','9-3='].forEach((t,i)=>g.fillText(t,-12,-5+i*8));
  g.strokeStyle='#9aa0b5'; g.lineWidth=1.2; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(3,-3+i*8); g.lineTo(12,-3+i*8); g.stroke(); }
  g.strokeStyle='#E0245E'; g.lineWidth=1.6; g.beginPath(); g.arc(8,13,5,0,7); g.stroke(); g.fillStyle='#E0245E'; g.font='800 7px sans-serif'; g.textAlign='center'; g.fillText('0',8,13.5); g.restore(); }

// ---- dibujo ----
function jfDrawBack(b){ const X=b._x; if(!X) return; const gy=jfGy(b), by=gy-cam.y;
  if(X.sp && X.sp.marks){ const s=X.sp; for(const m of s.marks){ const a=s.t-m.d, x=m.x-cam.x; if(a>=m.life) continue;
      if(s.k==='roots'){ if(a<0){ fissure(x+Math.sin(gt*50)*2,by+2,54,0); hintBubble(x,by-46); } else { const k=Math.min(1,a/0.16)*Math.min(1,(m.life-a)/0.2); fissure(x,by+2,60,0); if(ok(IMG.thorns)){ g.save(); if(L.gfilt) g.filter=L.gfilt; for(const o of [-22,0,22]) spr(IMG.thorns,x+o,by+6,(o?70:92)*k,o<0); g.restore(); } } }
      else if(s.k==='geyser'){ if(a<0){ fissure(x,by+2,56,0.75); flame(x-14,by-26-Math.sin(gt*22)*6,28,26+Math.sin(gt*22)*6,gt+m.x); hintBubble(x,by-70); } else { const k=Math.min(1,a/0.16)*Math.min(1,(m.life-a)/0.2); fissure(x,by+2,60,1); flame(x-30,by-210*k,60,210*k,gt+m.x); } }
      else if(s.k==='rocks'){ const k=a<0?clamp(1+a/m.d,0,1):1; g.fillStyle=`rgba(20,12,30,${0.2+0.3*k})`; g.beginPath(); g.ellipse(x,by-3,18+26*k,5+5*k,0,0,7); g.fill(); if(a<0) hintBubble(x,by-56); } } } }
function jfDrawFront(b){ const X=b._x; if(!X) return; const gy=jfGy(b);
  if(X.sp && X.sp.k==='rocks'){ const s=X.sp; for(const m of s.marks){ const a=s.t-m.d; if(a<0||a>=m.life) continue; const x=m.x-cam.x, y=gy-620+(a/m.life)*600-cam.y; g.save(); g.translate(x,y); g.rotate(a*9+m.x); g.lineJoin='round';
      g.beginPath(); [[-24,-6],[-12,-24],[8,-26],[25,-10],[22,14],[4,26],[-18,20]].forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py)); g.closePath(); const gr=g.createLinearGradient(-20,-24,20,24); gr.addColorStop(0,'#b7a999'); gr.addColorStop(0.55,'#8b7a6a'); gr.addColorStop(1,'#5b4c42'); g.fillStyle=gr; g.fill(); g.strokeStyle='#2c2019'; g.lineWidth=3.5; g.stroke();
      g.strokeStyle='#d8cdbf'; g.lineWidth=2.5; g.beginPath(); g.moveTo(-14,-10); g.lineTo(-6,-18); g.lineTo(6,-19); g.stroke(); g.strokeStyle='#4a3c33'; g.beginPath(); g.moveTo(2,4); g.lineTo(10,12); g.moveTo(-8,8); g.lineTo(-4,16); g.stroke(); g.restore(); } }
  for(const p of X.paper){ const x=p.x-cam.x; if(p.d>0){ g.fillStyle=`rgba(224,36,94,${0.10+0.08*Math.sin(gt*20)})`; g.fillRect(x-20,0,40,gy-cam.y); hintBubble(x,gy-cam.y-30); } else jfPaper(x,p.y-cam.y,p.rot); }
  if(X.abu && P.x>b.arenaL-140 && P.x<b.arenaR+140){ const A=X.abu, p=jfAbuPos(b); if(p.y>-260){ const im=ok(IMG.b_castillo_atk)?IMG.b_castillo_atk:IMG.b_castillo; g.save(); g.setTransform(RS,0,0,RS,0,0);
      const gl=g.createRadialGradient(p.x,p.y-70,10,p.x,p.y-70,150); gl.addColorStop(0,'rgba(120,124,150,0.45)'); gl.addColorStop(1,'rgba(120,124,150,0)'); g.fillStyle=gl; g.beginPath(); g.arc(p.x,p.y-70,150,0,7); g.fill();
      if(!spr(im,p.x,p.y,170,p.side<0,1+(A.throwT>0?0.08:0),1-(A.throwT>0?0.06:0))) drawAburrido(p.x,p.y-150,0.6);
      if(A.say) jfBubble(A.say.t,p.x+p.side*40,p.y+34,Math.min(1,A.say.life*3)); g.restore(); } } }

// ---- enganches ----
function jfUpdate(b,dt){ const X=jfX(b); if(X.phase!==b.phase){ X.phase=b.phase; X.callT=Math.min(X.callT,2.2); X.spT=Math.min(X.spT,5); }
  if(b.dead){ if(X.hl.length||X.sp||X.paper.length) jfClear(b,true); jfAbu(b,dt); return; }
  if(b.state==='sleep') return;
  jfHelpers(b,dt); jfSpecial(b,dt); jfAbu(b,dt); }
{ const u1=updateBoss, u2=updateBoss2, d1=drawBoss, d2=drawBoss2, ll=loseLife;
  updateBoss=function(dt){ u1(dt); if(L.boss) jfUpdate(L.boss,dt); };
  updateBoss2=function(dt){ u2(dt); if(L.boss) jfUpdate(L.boss,dt); };
  drawBoss=function(){ jfDrawBack(L.boss); d1(); jfDrawFront(L.boss); };
  drawBoss2=function(){ jfDrawBack(L.boss); d2(); jfDrawFront(L.boss); };
  loseLife=function(){ ll(); jfReset(); }; }
