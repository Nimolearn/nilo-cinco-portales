// Habilidades de Chispa (se compran en la forja) y cofre sorpresa de Bombo.
// ch_escudo: una vez por mundo, Chispa para un golpe. ch_cura: una vez por mundo, con un solo corazón, Chispa te da otro.
// ch_aviso: Chispa avisa con un "!" y una flecha cuando hay algo escondido cerca (jaulas, losas agrietadas, zonas secretas).
{ const at=SHOP.findIndex(it=>it.id==='heart')+1;
  SHOP.splice(at,0,
    {id:'ch_escudo', name:'Chispa escudo', desc:'Una vez por mundo, Chispa para un golpe por ti.', price:350, kind:'up', icon:'ch_escudo'},
    {id:'ch_cura', name:'Chispa sanadora', desc:'Una vez por mundo, si te queda un corazón, Chispa te da otro.', price:300, kind:'up', icon:'ch_cura'},
    {id:'ch_aviso', name:'Chispa rastreadora', desc:'Chispa te avisa cuando hay algo escondido cerca.', price:200, kind:'up', icon:'ch_aviso'},
    {id:'luck', name:'Cofre sorpresa', desc:'Dentro hay gemas o una skin. Ábrelo cuantas veces quieras.', price:60, kind:'up', icon:'luck', again:true}); }
const LUCK={t:0};
function luckOpen(it){ if((save.wallet||0)<it.price){ Sfx.play('ko'); shopMsg={t:`Te faltan ${it.price-(save.wallet||0)} gemas. ¡Cruza un portal a por más!`,c:'#A0213F',life:2}; return; }
  save.wallet-=it.price; LUCK.t=1.6; const r=Math.random(); let msg;
  const pool=SHOP.filter(s=>(s.kind==='skin'||s.kind==='cskin') && !s.secret && !shopOwned(s));
  if(r<0.09 && pool.length){ const s=pool[Math.floor(Math.random()*pool.length)]; if(s.kind==='skin'){ save.skins[s.id]=true; save.skin=s.id; } else { (save.cskins||(save.cskins={}))[s.id]=true; save.cskin=s.id; } msg='¡PREMIO GORDO! '+s.name.replace('Skin: ','Skin de ').replace('Chispa: ','Chispa color ')+'. Ya la llevas puesta.'; Sfx.play('win'); flash=0.3; }
  else { const n=r<0.32?10:(r<0.62?30:(r<0.88?60:140)); save.wallet+=n; msg=n>=140?'¡Menudo tesoro! +'+n+' gemas':(n>=60?'¡Buen premio! +'+n+' gemas':(n>=30?'+'+n+' gemas. No está mal.':'Solo '+n+' gemas... ¡otra vez será!')); Sfx.play(n>=60?'win':'gem'); if(n>=60) flash=0.2; }   /* cuesta 60 y da 44 de media: gasta gemas, con la gracia del premio gordo */
  Sfx.play('open'); shopMsg={t:msg,c:'#1E6B4A',life:2.6}; persist(); }
function chHidden(){ if(!L||L.id==='hub') return null; const px=P.x+P.w/2, py=P.y+P.h/2; let best=null, bd=1e9; const see=(x,y)=>{ const dx=x-px, dy=y-py; if(Math.abs(dx)<520 && Math.abs(dy)<420){ const d=Math.hypot(dx,dy); if(d<bd){ bd=d; best={x,y,d}; } } };
  if(L.cages) for(const c of L.cages) if(!c.open) see(c.x+c.w/2,c.y+c.h/2);
  if(L.sec && !L.sec.chest.open) see(L.sec.sx+48,L.sec.G);
  if(L.secretZones) for(const z of L.secretZones) if(!L.secretFound[z.id]) see(z.x+z.w/2,z.y+z.h/2);
  return best; }
function chRing(x,y,r,col){ const gl=g.createRadialGradient(x,y,r*0.62,x,y,r); gl.addColorStop(0,col+'00'); gl.addColorStop(0.75,col+'aa'); gl.addColorStop(1,col+'00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
{ const sl=startLevel, hp=hurtPlayer, up=updatePlayer, dcf=drawChispaFollow, sb=shopBuy, si=shopIcon, so=shopOwned;
  startLevel=function(id){ sl(id); if(P){ P._chShield=false; P._chHeal=false; } };
  hurtPlayer=function(fromX,cause){ if(save.up.ch_escudo && L && L.id!=='hub' && !P._chShield && !(P.inv>0) && !(P.rolling>0 && fromX===undefined)){ P._chShield=true; P.inv=1.3; const c=P._ch||{x:P.x,y:P.y}; Sfx.play('check'); addShake(5); flash=0.15; burst(c.x,c.y,22,'#FFF3A6',300,0.5,4,0); floatText(P.x+P.w/2,P.y-34,'¡Chispa te protege!',C.sun); return; } return cause===undefined?hp(fromX):hp(fromX,cause); };
  updatePlayer=function(dt){ up(dt); if(save.up.ch_cura && L && L.id!=='hub' && scene==='play' && P.hearts===1 && P.maxHearts>1 && !P._chHeal){ P._chHeal=true; P.hearts=2; Sfx.play('check'); burst(P.x+P.w/2,P.y+P.h/2,18,'#FF8FA3',260,0.5,4,0); floatText(P.x+P.w/2,P.y-34,'¡Chispa te cura!  +1 corazón','#FFB3C1'); } };
  drawChispaFollow=function(){ const c=P._ch; if(c && save.up.ch_escudo && L && L.id!=='hub' && !P._chShield) chRing(c.x-cam.x,c.y-cam.y+Math.sin(gt*3)*8,34+Math.sin(gt*4)*2,'#9FE8FF');
    dcf(); const c2=P._ch; if(!c2 || !save.up.ch_aviso || scene!=='play') return; const h=chHidden(); if(!h) return; const x=c2.x-cam.x, y=c2.y-cam.y+Math.sin(gt*3)*8-38-Math.abs(Math.sin(gt*6))*6, dx=h.x-(P.x+P.w/2);
    outlined(Math.abs(dx)<70?(h.y>P.y+P.h?'! ↓':'! ↑'):(dx>0?'! →':'← !'),x,y,20,'#FFF3A6','#2B1B4A','center',5); };
  shopOwned=function(it){ return it.again?false:so(it); };
  shopBuy=function(i){ const it=SHOP[i]; if(it && it.id==='luck'){ luckOpen(it); return; } sb(i); };
  shopIcon=function(it,x,y){ const k=it.icon; if(k!=='luck' && k!=='ch_escudo' && k!=='ch_cura' && k!=='ch_aviso'){ si(it,x,y); return; } g.save(); const raw=window.__chispaRaw||drawChispa;
    if(k==='luck'){ if(LUCK.t>0) LUCK.t-=1/60; const op=LUCK.t>0, im=op&&ok(IMG.chest_open)?IMG.chest_open:IMG.chest; if(op){ const gl=g.createRadialGradient(x,y,4,x,y,60); gl.addColorStop(0,'#FFF6C9cc'); gl.addColorStop(1,'#FFC93C00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,60,0,7); g.fill(); } spr(im,x,y+38,op?82:70,false,1,1,op?0:Math.sin(gt*5)*0.05); if(!op) outlined('?',x+30,y-22,24,C.sun,C.ink,'center',5); }
    else if(k==='ch_escudo'){ chRing(x,y+4,46,'#9FE8FF'); raw(x,y+6,1.2); }
    else if(k==='ch_cura'){ raw(x-10,y+8,1.1); if(ok(IMG.hud_heart)) g.drawImage(IMG.hud_heart,x+10,y-30+Math.sin(gt*4)*3,34,31); }
    else { raw(x-6,y+10,1.1); outlined('!',x+26,y-20+Math.sin(gt*6)*3,26,'#FFF3A6','#2B1B4A','center',5); }
    g.restore(); }; }
