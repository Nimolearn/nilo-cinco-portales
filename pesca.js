// Pesca de gemas: la tina del mercado. E echa la caña (cuesta 3 gemas); cuando el corcho se hunde, E otra vez.
// Seis lances al día (save.pesca={day,n}). Si falta el dibujo de la tina, no aparece nada.
loadImgs(['pesca_tina','pesca_cana','pesca_corcho','pesca_pez','pesca_pezgema','pesca_bota']);
const PES={x:466,cost:3,max:6,f:null,msg:null};
const PES_PRIZE=[{im:'pesca_pez',n:12,p:0.48,t:'¡Un pez dorado!  +12 gemas'},{im:'pesca_pezgema',n:25,p:0.17,t:'¡Un pez gema!  +25 gemas'},{im:'pesca_bota',n:0,p:0.35,t:'Una bota vieja... Bombo dice que no es suya.'}];
function pesDay(){ const d=(typeof dailyDay==='function')?dailyDay():Math.floor(Date.now()/86400000); if(!save.pesca||save.pesca.day!==d) save.pesca={day:d,n:0}; return save.pesca; }
function pesOn(){ return typeof merc!=='undefined' && merc && ok(IMG.pesca_tina); }
function pesNear(){ return pesOn() && Math.abs(P.x+P.w/2-(PES.x-72))<46 && !merc.npc.some(n=>n.near); }
function pesSay(t,c){ PES.msg={t,c:c||'#FFF6DE',life:2.6}; }
function pescaUpdate(dt){ if(!pesOn()) return false; if(PES.msg){ PES.msg.life-=dt; if(PES.msg.life<=0) PES.msg=null; } const F=PES.f;
  if(!F){ if(pesNear() && pressed.act){ const D=pesDay(); if(D.n>=PES.max){ pesSay('Los peces descansan hasta mañana.'); Sfx.play('ko'); return true; } if((save.wallet||0)<PES.cost){ pesSay('Hacen falta '+PES.cost+' gemas para el cebo.'); Sfx.play('ko'); return true; }
      save.wallet-=PES.cost; D.n++; persist(); PES.f={st:'wait',t:0,bite:rnd(1.3,3.6),k:0}; P.face=1; P.vx=0; Sfx.play('jump'); return true; } return false; }
  F.t+=dt; P.vx=0; P.face=1; P.onGround=true;
  if(F.st==='wait'){ if(pressed.act && F.t>0.35){ F.st='miss'; F.t=0; pesSay('¡Demasiado pronto! El pez se ha asustado.'); Sfx.play('ko'); } else if(F.t>=F.bite){ F.st='bite'; F.t=0; Sfx.play('gem'); } }
  else if(F.st==='bite'){ if(pressed.act){ let r=Math.random(), pz=PES_PRIZE[0]; for(const q of PES_PRIZE){ if(r<q.p){ pz=q; break; } r-=q.p; } F.st='catch'; F.t=0; F.pz=pz; if(pz.n){ save.wallet=(save.wallet||0)+pz.n; persist(); Sfx.play('win'); } else Sfx.play('crate'); pesSay(pz.t,pz.n?'#BFF5C9':'#FFF6DE'); }
    else if(F.t>0.62){ F.st='miss'; F.t=0; pesSay('¡Se ha escapado! Pulsa E en cuanto se hunda el corcho.'); Sfx.play('ko'); } }
  else if(F.t>(F.st==='catch'?1.5:0.9)) PES.f=null;
  if(pressed.pause){ PES.f=null; return false; }
  return true; }
function pesWater(){ return {x:PES.x, y:MER_FY-118}; }
function pescaDrawBack(){ if(!pesOn()) return; const im=IMG.pesca_tina; g.save(); g.fillStyle='rgba(30,18,10,0.28)'; g.beginPath(); g.ellipse(PES.x,MER_FY-28,70,9,0,0,7); g.fill(); g.restore(); spr(im,PES.x,MER_FY-22,112); }
function pescaDrawFront(){ if(!pesOn()) return; const F=PES.f, w=pesWater();
  if(F){ const hx=P.x+P.w/2+20, hy=P.y+P.h*0.45, lift=F.st==='catch'?clamp(F.t*4,0,1):0, ang=-0.5-lift*0.5, rl=118, tx=hx+Math.cos(ang)*rl, ty=hy+Math.sin(ang)*rl;
    const dip=F.st==='bite'?10+Math.sin(F.t*30)*3:Math.sin(gt*3)*2, cx=w.x-6, cy=F.st==='catch'?lerp(w.y,hy-70,clamp(F.t*2.2,0,1)):w.y+dip;
    g.save(); g.strokeStyle='rgba(255,255,255,0.85)'; g.lineWidth=1.6; g.beginPath(); g.moveTo(tx,ty); g.quadraticCurveTo((tx+cx)/2+10,(ty+cy)/2+18*(1-lift),cx,cy-8); g.stroke(); g.restore();
    if(ok(IMG.pesca_cana)){ const c=IMG.pesca_cana; g.save(); g.translate(hx,hy); g.rotate(ang); const ch=22, cw=ch*c.naturalWidth/c.naturalHeight, k=rl/cw; g.drawImage(c,-6,-ch*k/2,cw*k,ch*k); g.restore(); }
    if(F.st==='catch' && F.pz){ const pi=IMG[F.pz.im]; if(ok(pi)) spr(pi,cx,cy+34,58,false,1,1,Math.sin(F.t*18)*0.25*(1-clamp(F.t,0,1))); }
    else if(F.st!=='miss' || F.t<0.3){ spr(IMG.pesca_corcho,cx,cy+12,26); if(F.st==='bite'){ for(let i=0;i<2;i++){ const r=((F.t*2+i*0.5)%1); g.save(); g.globalAlpha=0.7*(1-r); g.strokeStyle='#E9F8FF'; g.lineWidth=2; g.beginPath(); g.ellipse(cx,w.y+6,10+r*30,3+r*7,0,0,7); g.stroke(); g.restore(); } outlined('¡Ahora!  E',cx,w.y-52-Math.abs(Math.sin(F.t*14))*6,22,C.sun,C.ink,'center',6); } }
  } else if(pesNear()){ const D=pesDay(); hint(PES.x-40,MER_FY-170,D.n>=PES.max?'Los peces descansan hasta mañana':'E  ·  Pescar gemas  ('+PES.cost+' gemas, quedan '+(PES.max-D.n)+' lances)'); }
  if(PES.msg){ g.save(); g.globalAlpha=clamp(PES.msg.life*2,0,1); outlined(PES.msg.t,clamp(PES.x,330,W-330),MER_FY-196,20,PES.msg.c,C.ink,'center',6); g.restore(); } }
