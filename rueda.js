"use strict";
// ============================================================
//  LA RUEDA DE LA BOLA: puerta aparte de la Puerta del Enigma (tabla RUEDA_DOOR), con tres niveles.
//  Un laberinto redondo de anillos que giran. La bola de luz espera arriba; cada anillo tiene una PUERTA y POZOS.
//  ↑ ↓ eligen anillo, ← → lo giran un paso. Algunos anillos arrastran a otro (mismo sentido o al revés).
//  Usa el marco de puzles.js (niveles, movimientos mínimos + 2, R reinicia, ESC sale). save.puz.rueda.
// ============================================================
/*CORE*/
// Reglas: cada anillo tiene 8 posiciones. La bola descansa arriba (las 12) sobre un anillo. Al girar un anillo
// (y los que arrastra), si arriba queda su PUERTA la bola baja al siguiente; si queda un POZO, cae y se vuelve a empezar.
function ruedaTop(D,pos,k){ return ((-pos[k])%8+8)%8; }
function ruedaSettle(D,st){ const N=D.doors.length; st.drops=[]; while(st.k<N){ const s=ruedaTop(D,st.pos,st.k); if(D.traps[st.k].includes(s)){ st.dead=true; break; } if(D.doors[st.k]===s){ st.k++; st.drops.push(st.k); } else break; } st.win=!st.dead && st.k>=N; return st; }
function ruedaTurn(D,st,r,dir){ const pos=st.pos.slice(); pos[r]=((pos[r]+dir)%8+8)%8; for(const l of (D.links[r]||[])) pos[l[0]]=((pos[l[0]]+dir*l[1])%8+8)%8; return ruedaSettle(D,{pos,k:st.k,dead:false}); }
function ruedaMin(D,st0){ const key=s=>s.pos.join('')+s.k, q=[{s:{pos:st0.pos.slice(),k:st0.k},d:0}], seen=new Set([key(q[0].s)]), N=D.doors.length;
  for(let h=0;h<q.length;h++){ const c=q[h]; for(let r=0;r<N;r++) for(const dir of [-1,1]){ const n=ruedaTurn(D,c.s,r,dir); if(n.dead) continue; if(n.win) return c.d+1; const kk=key(n); if(seen.has(kk)) continue; seen.add(kk); q.push({s:n,d:c.d+1}); } } return -1; }
/*END*/

const RUEDA_COL=[['dorado','#E8B04A'],['azul','#6CC4FF'],['morado','#C9A2FF'],['verde','#7BD88F']];
PUZ.rueda={type:'rueda', title:'La rueda de la bola', rounds:[
  {doors:[5,6,3],traps:[[3],[5],[0]],links:[[[2,1]],[[0,-1]],[]],pos:[4,5,5]},
  {doors:[6,3,7],traps:[[1,4],[0,2],[3,5]],links:[[[2,1]],[],[[0,1]]],pos:[0,7,1]},
  {doors:[3,1,3,5],traps:[[5,7],[0,4],[0,1],[1,6]],links:[[[3,1]],[],[[3,1]],[[1,-1]]],pos:[6,1,1,2]}],
  why:'Antes de abrir una puerta conviene mirar qué habrá debajo: el anillo que arrastras también cuenta.'};
const RUEDA_DOOR={ bosque:{x:6390,gy:600} };
const RUEDA_C={x:640,y:386};
function ruedaGeo(D){ const N=D.doors.length, sp=N>=4?46:58, bt=N>=4?24:30; return {N,sp,bt,Ro:k=>208-k*sp,ballAt:k=>k>=N?0:208-k*sp+11}; }
function ruedaReset(D){ const G=ruedaGeo(D); PZ.ru={pos:D.pos.slice(),k:0,dead:false,win:false,tgt:D.pos.slice(),vis:D.pos.slice(),bk:0,br:G.ballAt(0),busy:false,sink:0,sel:0,cv:null,spin:0}; }
function ruedaRingCanvas(D,k){ const G=ruedaGeo(D), Ro=G.Ro(k), Ri=Ro-G.bt, S=Math.ceil(Ro*2+12), c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); x.translate(S/2,S/2);
  x.beginPath(); x.arc(0,0,Ro,0,7); x.arc(0,0,Ri,0,7,true); x.closePath();
  const im=IMG.puz_wall; if(ok(im)){ const p=x.createPattern(im,'repeat'); x.save(); x.scale(0.5,0.5); x.fillStyle=p; x.fillRect(-S,-S,S*2,S*2); x.restore(); x.globalCompositeOperation='destination-in'; x.beginPath(); x.arc(0,0,Ro,0,7); x.arc(0,0,Ri,0,7,true); x.closePath(); x.fill('evenodd'); x.globalCompositeOperation='source-over'; } else { x.fillStyle='#77758a'; x.fill('evenodd'); }
  x.globalCompositeOperation='source-atop'; x.fillStyle=RUEDA_COL[k][1]+'55'; x.fillRect(-S,-S,S*2,S*2); const sh=x.createRadialGradient(0,0,Ri,0,0,Ro); sh.addColorStop(0,'rgba(0,0,0,0.38)'); sh.addColorStop(0.35,'rgba(0,0,0,0)'); sh.addColorStop(0.8,'rgba(255,255,255,0.10)'); sh.addColorStop(1,'rgba(0,0,0,0.30)'); x.fillStyle=sh; x.fillRect(-S,-S,S*2,S*2); x.globalCompositeOperation='source-over';
  for(let s=0;s<8;s++){ const a=-Math.PI/2+s*Math.PI/4+Math.PI/8; x.strokeStyle='rgba(20,14,40,0.45)'; x.lineWidth=2; x.beginPath(); x.moveTo(Math.cos(a)*Ri,Math.sin(a)*Ri); x.lineTo(Math.cos(a)*Ro,Math.sin(a)*Ro); x.stroke(); }
  /* la puerta: un corte limpio en el anillo */
  { const a=-Math.PI/2+D.doors[k]*Math.PI/4, hw=17; x.save(); x.rotate(a+Math.PI/2); x.globalCompositeOperation='destination-out'; x.fillRect(-hw,-Ro-4,hw*2,G.bt+8); x.globalCompositeOperation='source-over'; x.strokeStyle='#FFE08A'; x.lineWidth=4; x.lineCap='round'; x.beginPath(); x.moveTo(-hw,-Ro+1); x.lineTo(-hw,-Ri-1); x.moveTo(hw,-Ro+1); x.lineTo(hw,-Ri-1); x.stroke(); x.restore(); }
  x.strokeStyle='#17122a'; x.lineWidth=3; x.beginPath(); x.arc(0,0,Ro,0,7); x.stroke(); x.beginPath(); x.arc(0,0,Ri,0,7); x.stroke();
  /* los pozos */
  for(const s of D.traps[k]){ const a=-Math.PI/2+s*Math.PI/4, r=(Ro+Ri)/2, px=Math.cos(a)*r, py=Math.sin(a)*r, pr=G.bt/2-2; const gr=x.createRadialGradient(px,py,1,px,py,pr); gr.addColorStop(0,'#05030a'); gr.addColorStop(0.7,'#1a0b1e'); gr.addColorStop(1,'#5a1830'); x.fillStyle=gr; x.beginPath(); x.arc(px,py,pr,0,7); x.fill(); x.strokeStyle='#FF6B7A'; x.lineWidth=2.5; x.beginPath(); x.arc(px,py,pr,0,7); x.stroke(); }
  return c; }
function ruedaDo(r,dir){ const R=PZ.ru, D=PZ.D; if(R.busy||R.dead||R.win) return; const n=ruedaTurn(D,R,r,dir); R.tgt[r]+=dir; for(const l of (D.links[r]||[])) R.tgt[l[0]]+=dir*l[1]; R.pos=n.pos; R.k=n.k; R.dead=n.dead; R.win=n.win; R.busy=true; PZ.moves++; Sfx.play('crate'); }
function ruedaInput(dt){ const R=PZ.ru, D=PZ.D, G=ruedaGeo(D); let moving=false;
  for(let k=0;k<G.N;k++){ const d=R.tgt[k]-R.vis[k]; if(Math.abs(d)>0.004){ R.vis[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*4.5); moving=true; } else R.vis[k]=R.tgt[k]; }
  if(!moving && R.busy){ /* los anillos ya pararon: ahora cae la bola */
    if(R.sink>0){ R.sink+=dt*2.2; if(R.sink>=1){ const mv=PZ.moves; puzReset0(); PZ.moves=mv; PZ.msg='¡Al pozo! La rueda vuelve a su sitio.'; PZ.msgT=2.6; } return; }
    const tgtR=G.ballAt(R.k), stopK=R.k; if(R.bk<stopK){ const nr=G.ballAt(R.bk+1); R.br-=dt*260; if(R.br<=nr){ R.br=nr; R.bk++; Sfx.play(R.bk>=G.N?'power':'check'); } return; }
    if(R.dead){ R.sink=0.001; Sfx.play('ko'); addShake(5); return; }
    R.busy=false; }
  if(PZ.msgT>0){ PZ.msgT-=dt; if(PZ.msgT<=0) PZ.msg=null; }
  if(R.busy) { click=null; return; }
  if(pressed.up){ R.sel=Math.max(0,R.sel-1); Sfx.play('select'); } if(pressed.down){ R.sel=Math.min(G.N-1,R.sel+1); Sfx.play('select'); }
  if(pressed.left) ruedaDo(R.sel,-1); else if(pressed.right) ruedaDo(R.sel,1);
  if(click){ const dx=click.x-RUEDA_C.x, dy=click.y-RUEDA_C.y, d=Math.hypot(dx,dy);
    if(hit(214,340,96,92)){ ruedaDo(R.sel,-1); } else if(hit(970,340,96,92)){ ruedaDo(R.sel,1); }
    else for(let k=0;k<G.N;k++) if(d<=G.Ro(k)+4 && d>=G.Ro(k)-G.bt-4){ if(R.sel!==k){ R.sel=k; Sfx.play('select'); } }
    click=null; } }
function ruedaBall(x,y,s){ const gl=g.createRadialGradient(x,y,2,x,y,30*s); gl.addColorStop(0,'rgba(190,240,255,0.85)'); gl.addColorStop(1,'rgba(150,220,255,0)'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,30*s,0,7); g.fill(); const b=g.createRadialGradient(x-3*s,y-4*s,1,x,y,11*s); b.addColorStop(0,'#FFFFFF'); b.addColorStop(0.5,'#BFF0FF'); b.addColorStop(1,'#4FA8D8'); g.fillStyle=b; g.beginPath(); g.arc(x,y,11*s,0,7); g.fill(); g.strokeStyle='#1d4a6e'; g.lineWidth=2.5; g.stroke(); }
function ruedaDraw(){ const R=PZ.ru, D=PZ.D, G=ruedaGeo(D), cx=RUEDA_C.x, cy=RUEDA_C.y; if(!R.cv) R.cv=D.doors.map((d,k)=>ruedaRingCanvas(D,k));
  /* fondo del pozo de piedra y sol del centro */
  g.save(); g.beginPath(); g.arc(cx,cy,G.Ro(0)+6,0,7); g.clip(); if(ok(IMG.puz_floor)){ const p=g.createPattern(IMG.puz_floor,'repeat'); g.fillStyle=p; g.fillRect(cx-230,cy-230,460,460); } g.fillStyle='rgba(14,10,34,0.72)'; g.fillRect(cx-230,cy-230,460,460); g.restore();
  g.strokeStyle='#17122a'; g.lineWidth=5; g.beginPath(); g.arc(cx,cy,G.Ro(0)+6,0,7); g.stroke();
  { const rr0=G.Ro(G.N-1)-G.bt-6, im=IMG.puz_plate_on, pu=1+Math.sin(gt*4)*0.04; g.save(); if(R.win){ g.shadowColor='#FFE08A'; g.shadowBlur=30; } if(ok(im)) g.drawImage(im,cx-rr0*pu,cy-rr0*pu*0.92,rr0*2*pu,rr0*2*pu*0.92); else { g.fillStyle='#FFD86B'; g.beginPath(); g.arc(cx,cy,rr0,0,7); g.fill(); } g.restore(); }
  const linked=(D.links[R.sel]||[]);
  for(let k=0;k<G.N;k++){ const c=R.cv[k]; g.save(); g.translate(cx,cy); g.rotate(R.vis[k]*Math.PI/4); g.drawImage(c,-c.width/2,-c.height/2); g.restore();
    if(!R.busy && !PZ.won){ if(k===R.sel){ g.save(); g.shadowColor='#FFD86B'; g.shadowBlur=16; g.strokeStyle='#FFD86B'; g.lineWidth=4; g.beginPath(); g.arc(cx,cy,G.Ro(k)+1,0,7); g.stroke(); g.restore(); }
      else if(linked.some(l=>l[0]===k)){ g.save(); g.setLineDash([12,9]); g.lineDashOffset=-gt*30*(linked.find(l=>l[0]===k)[1]); g.strokeStyle='#9AD8FF'; g.lineWidth=4; g.beginPath(); g.arc(cx,cy,G.Ro(k)+1,0,7); g.stroke(); g.restore(); } } }
  /* marca de las 12: por aquí baja la bola */
  g.fillStyle='#FFE08A'; g.strokeStyle='#3B2416'; g.lineWidth=3; g.beginPath(); g.moveTo(cx-12,cy-G.Ro(0)-40); g.lineTo(cx+12,cy-G.Ro(0)-40); g.lineTo(cx,cy-G.Ro(0)-26); g.closePath(); g.fill(); g.stroke();
  { let s=1, by=cy-R.br; if(R.sink>0){ const G2=G, mid=G.Ro(R.bk)-G.bt/2; by=cy-(R.br+(mid-R.br)*Math.min(1,R.sink*1.6)); s=Math.max(0,1-R.sink); } if(s>0.02) ruedaBall(cx,by,s*(R.bk>=G.N?0.9:1)); }
  /* botones para girar con ratón o dedo */
  { drawPlank(214,340,96,92); outlined('↺',262,376,44,'#FFF6DE','#3B2416','center',6); text('←',262,416,16,'#FFE9A8','center',FONT_T); drawPlank(970,340,96,92); outlined('↻',1018,376,44,'#FFF6DE','#3B2416','center',6); text('→',1018,416,16,'#FFE9A8','center',FONT_T); }
  /* qué anillo llevo y a cuál arrastra */
  { const nm=RUEDA_COL[R.sel]; outlined('Anillo '+nm[0],262,300,20,nm[1],'#2a2233','center',5); text('↑ ↓ para cambiar',262,322,13,'#FFF6DE','center');
    if(linked.length){ const l=linked[0], o=RUEDA_COL[l[0]]; outlined('Arrastra al '+o[0],1018,292,18,o[1],'#2a2233','center',5); outlined(l[1]>0?'en el mismo sentido':'al revés',1018,316,16,'#9AD8FF','#2a2233','center',4); } else outlined('Gira solo',1018,304,18,'#FFF6DE','#2a2233','center',5); }
  if(PZ.msg && PZ.msgT>0){ g.globalAlpha=clamp(PZ.msgT*2,0,1); g.fillStyle='rgba(18,15,51,0.6)'; g.fillRect(0,170,W,48); outlined(PZ.msg,640,194,24,'#FF9A8A','#17181f','center',6); g.globalAlpha=1; }
  outlined('Gira los anillos (← →) para poner cada puerta arriba y que la bola baje hasta el sol.',640,612,18,C.cream,'#2a2233','center',5);
  outlined('Si arriba queda un pozo rojo bajo la bola, cae. Los anillos de borde azul se mueven con el tuyo.',640,638,17,'#FFE9A8','#2a2233','center',5); }
// --- la puerta en el mundo ---
function ruedaPlace(){ if(!L) return; L.ruedaDoor=null; const D=RUEDA_DOOR[L.world]; if(D && ok(IMG.puz_door)) L.ruedaDoor={x:D.x,gy:D.gy,near:false}; }
function ruedaDoorUpd(){ const d=L&&L.ruedaDoor; if(!d) return; d.near=Math.abs(P.x+P.w/2-d.x)<56 && Math.abs((P.y+P.h)-d.gy)<30 && P.onGround; if(d.near && pressed.act && scene==='play' && !(run&&run.timed)){ pressed.act=false; openPuzzle('rueda'); } }
function ruedaDoorDraw(){ const d=L&&L.ruedaDoor; if(!d) return; const x=d.x-cam.x, y=d.gy-cam.y; if(x<-200||x>W+200) return; const done=puzDone('rueda');
  g.save(); g.filter='hue-rotate(150deg) saturate(1.15)'; spr(done?IMG.puz_door_open:IMG.puz_door,x,y+4,168); g.restore();
  /* emblema: anillos con la bola, para distinguirla de la Puerta del Enigma */
  { const ex=x, ey=y-196+Math.sin(gt*2)*3; g.strokeStyle='#17122a'; g.lineWidth=7; g.beginPath(); g.arc(ex,ey,17,0.5,6.0); g.stroke(); g.strokeStyle='#6CC4FF'; g.lineWidth=4; g.beginPath(); g.arc(ex,ey,17,0.5,6.0); g.stroke(); g.strokeStyle='#17122a'; g.lineWidth=6; g.beginPath(); g.arc(ex,ey,8,2.4,7.8); g.stroke(); g.strokeStyle='#E8B04A'; g.lineWidth=3; g.beginPath(); g.arc(ex,ey,8,2.4,7.8); g.stroke(); ruedaBall(ex+17,ey-1,0.42); }
  if(d.near) hint(x,y-230,(run&&run.timed)?'Cerrada mientras corre el reloj':(done?'Tecla E: repetir la rueda':'Tecla E: La rueda de la bola')); }
{ const sl=startLevel, uw=updateWorld, deb=drawExtrasBack;
  startLevel=function(id){ sl(id); ruedaPlace(); };
  updateWorld=function(dt){ uw(dt); ruedaDoorUpd(); };
  drawExtrasBack=function(){ deb(); ruedaDoorDraw(); }; }
