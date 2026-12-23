"use strict";
// ============================================================
//  MUELLES POR MUNDO Y LIANAS
//  Cada mundo tiene su trampolín pintado (assets/<mundo>_spring.png) con gemas
//  en lo alto, y el Bosque y la Gruta tienen lianas para columpiarse:
//  salta al lazo, ← → para coger impulso, SALTO para soltarte, ↓ para dejarte caer.
// ============================================================
loadImgs(['lago_spring','volcan_spring','cumbre_spring','gruta_spring','castillo_spring','liana','ui_scroll_lago','ui_scroll_volcan','ui_scroll_cumbre','ui_scroll_gruta','ui_scroll_castillo']);
// [x, y del suelo, alto del dibujo]
const SPRINGS_W = {
  lago:[[160,-470]], volcan:[[1850,600]], cumbre:[[430,600],[1195,600,1520],[1400,150],[3020,600]],   /* el de 1195 sube a la repisa de hielo de la jaula: antes no se veía cómo llegar */
  gruta:[[420,600],[2670,600]], castillo:[[410,600],[1190,600]] };
const SPRING_H = { lago:56, volcan:80, cumbre:56, gruta:86, castillo:100 };
// [x del ancla, y del suelo de debajo]
const LIANAS = { bosque:[[1310,600],[2080,600],[5780,600],[6470,600]], gruta:[[2745,600]] };
const LIA = { len:440, up:640, max:0.86 };
function placeSaltos(){ if(!L||!L.world) return; let extra=0;
  const S=SPRINGS_W[L.world]; if(S && ok(IMG[L.world+'_spring'])){ const hh=SPRING_H[L.world];
    S.forEach(s=>{ L.springs.push({x:s[0]-26,y:s[1]-hh+8,w:52,h:hh-8,t:0,ah:hh,gy:s[1],v:s[2]}); for(let i=0;i<3;i++){ L.gems.push({x:s[0],y:s[1]-250-i*52,got:false,t:i}); extra++; } }); }
  L.lianas=[]; const V=LIANAS[L.world]; if(V && ok(IMG.liana)){
    V.forEach(v=>{ const ay=v[1]-LIA.up; L.lianas.push({ax:v[0],ay,th:0,om:0,on:false,cd:0,idle:Math.random()*6});
      for(const a of [-0.8,-0.4,0,0.4,0.8]){ L.gems.push({x:v[0]+Math.sin(a)*(LIA.len+26),y:ay+Math.cos(a)*(LIA.len+26),got:false,t:a*3}); extra++; } }); }
  L.totalGems=(L.totalGems||0)+extra; }
function lianaEnd(v){ return {x:v.ax+Math.sin(v.th)*LIA.len, y:v.ay+Math.cos(v.th)*LIA.len}; }
function lianaLet(v,jump){ v.on=false; v.cd=0.5; const sp=v.om*LIA.len; P.vx=clamp(sp*Math.cos(v.th)*1.1,-560,560); P.vy=-Math.abs(sp*Math.sin(v.th))*0.6-(jump?620:0); P.djUsed=false; P.gliding=false; if(jump){ Sfx.play('jump'); P.sx=0.8; P.sy=1.25; } }
function updateLianas(dt){ if(!L||!L.lianas||!L.lianas.length) return; const pcx=P.x+P.w/2;
  for(const v of L.lianas){ v.cd=Math.max(0,v.cd-dt); v.idle+=dt;
    if(!v.on){ // se mece sola un poco y vuelve al centro
      v.om+=(-(PHYS.grav/LIA.len)*Math.sin(v.th)-v.om*1.4)*dt; v.th+=v.om*dt; if(Math.abs(v.th)<0.03&&Math.abs(v.om)<0.05) v.th=Math.sin(v.idle*1.3)*0.03;
      const e=lianaEnd(v); if(v.cd<=0 && !P.onGround && !P.dead && scene==='play' && !(P.inv>0.9) && Math.abs(pcx-e.x)<38 && P.y<e.y+26 && P.y+P.h>e.y-44){ v.on=true; v.om=clamp(P.vx/LIA.len*1.15,-1.9,1.9); P.rolling=0; P.pound=false; Sfx.play('liana'); v._sg=Math.sign(v.om)||1; burst(e.x,e.y,8,'#8DE08A',180,0.4,4,300); }
      continue; }
    if(pressed.jump){ lianaLet(v,true); continue; } if(keys.down || P.inv>0.9 || P.dead){ lianaLet(v,false); continue; }
    const push=(keys.right?1:0)-(keys.left?1:0);
    v.om+=(-(PHYS.grav/LIA.len)*Math.sin(v.th)+push*2.6-v.om*0.25)*dt; v.th+=v.om*dt;
    if(Math.abs(v.th)>LIA.max){ v.th=Math.sign(v.th)*LIA.max; if(Math.sign(v.om)===Math.sign(v.th)) v.om=0; }
    const e=lianaEnd(v); P.x=e.x-P.w/2; P.y=e.y+4; P.vx=0; P.vy=0; P.onGround=false; P.gliding=false; P.glideT=0; P.rolling=0; P.safe=null; if(Math.abs(v.om)>0.3) P.face=v.om>0?1:-1; } }
function drawLianas(){ if(!L||!L.lianas) return; const im=IMG.liana; if(!ok(im)) return;
  const hh=LIA.len*im.naturalHeight/(im.naturalHeight-44), ww=hh*im.naturalWidth/im.naturalHeight, cut=im.naturalHeight*0.72;
  for(const v of L.lianas){ const x=v.ax-cam.x, y=v.ay-cam.y; if(x<-520||x>W+520) continue;
    // el tallo sigue hacia arriba hasta perderse por encima de la pantalla
    for(let k=1;k<=2;k++) g.drawImage(im,0,0,im.naturalWidth,cut,x-ww/2,y-hh*0.72*k,ww,hh*0.72);
    g.save(); g.translate(x,y); g.rotate(-v.th); g.drawImage(im,-ww/2,0,ww,hh); g.restore();
    if(!v.on && Math.abs(P.x+P.w/2-v.ax)<210 && P.onGround) LIA_H.push([x,y+LIA.len-74,'Salta al lazo y colúmpiate']);
    else if(v.on){ { const sg=Math.sign(v.om); if(sg && sg!==v._sg){ v._sg=sg; if(Math.abs(v.th)>0.25) Sfx.play('liana'); } }   /* cruje en cada vaivén */  LIA_H.push([x,y+LIA.len+120,'← → impulso  ·  SALTO te suelta']); } } }
{ const sl=startLevel, uw=updateWorld, def=drawExtrasBack;
  startLevel=function(id){ sl(id); placeSaltos(); };
  updateWorld=function(dt){ uw(dt); updateLianas(dt); };
  drawExtrasBack=function(){ def(); drawLianas(); }; }

// Los avisos de las lianas se pintan al final, por delante de cajas y cofres.
const LIA_H=[];
{ const df=drawExtrasFront; drawExtrasFront=function(){ df(); for(const h of LIA_H) hint(h[0],h[1],h[2]); LIA_H.length=0; }; }

// El arco del cruce tiene que pisar suelo entero: si se sale del borde de su plataforma, se corre hacia dentro.
{ const sl=startLevel; startLevel=function(id){ sl(id); const c=L&&L.cross; if(!c||c.bridge) return; const cx=c.x+35, by=c.y+c.h, hw=118;
    const s=L.solids.find(s=>!s.kind && cx>s.x && cx<s.x+s.w && Math.abs(s.y-by)<40); if(!s || s.w<hw*2+20) return;
    let d=0; if(cx+hw>s.x+s.w-8) d=(s.x+s.w-8)-(cx+hw); else if(cx-hw<s.x+8) d=(s.x+8)-(cx-hw); if(d) c.x+=d; }; }
