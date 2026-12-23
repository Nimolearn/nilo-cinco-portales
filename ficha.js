// Ficha de progreso del mundo: al entrar se ve unos segundos qué llevas conseguido y qué te falta,
// y se puede volver a mirar con calma en la pausa.
const FICHA={t:0,dur:9};
function fichaRows(w){ const rows=[], b=save.best&&save.best[w], tot=(L&&L.totalGems)||0;
  rows.push(['Orbe del mundo', save.orbs[w]?'conseguido':'falta', !!save.orbs[w]]);
  rows.push(['Gemas (tu mejor vez)', (b?b.gems:0)+' de '+tot, !!b && tot>0 && b.gems>=tot]);
  const qs=QUESTIONS.filter(q=>q.mundo===w); if(qs.length){ const n=qs.filter(q=>save.cards[q.id]).length; rows.push(['Cartas del álbum', n+' de '+qs.length, n>=qs.length]); }
  if(typeof cagesCount==='function' && typeof CAGES!=='undefined' && CAGES[w]){ const c=cagesCount(w); rows.push(['Chispitas liberadas', c+' de 3', c>=3]); }
  { const R=(save.retos&&save.retos[w])||[0,0,0], n=R.filter(Boolean).length; rows.push(['Retos del mundo', n+' de 3', n>=3]); }
  if(typeof SEC!=='undefined' && SEC[w]){ const k=!!(save.secrets&&save.secrets[w+'_cueva']); rows.push(['Cueva secreta', k?'encontrada':'falta', k]); }
  if(typeof PUZ!=='undefined' && PUZ[w]){ const k=puzDone(w); rows.push(['Puerta del Enigma', k?'resuelta':'falta', k]); }
  if(typeof RUEDA_DOOR!=='undefined' && RUEDA_DOOR[w]){ const k=puzDone('rueda'); rows.push(['Rueda de la bola', k?'resuelta':'falta', k]); }
  if(typeof MIR!=='undefined'){ const k=!!(save.mirror&&save.mirror[w]); rows.push(['Mundo espejo', k?'superado':(save.ended?'falta':'al acabar el juego'), k]); }
  const tb=save.tbest&&save.tbest[w]; return {rows, best:tb?fmtTime(tb):null, done:!!save.orbs[w]}; }
function fichaDraw(x,y,a){ const w=L&&L.id; if(!w||!WORLD_ORDER.includes(w)) return; const F=fichaRows(w), rows=F.rows, n=rows.filter(r=>r[2]).length, cw=372, rh=31, ch=112+rows.length*rh+34;
  g.save(); g.globalAlpha=a;
  g.fillStyle='#3B2416'; rr(x-4,y-4,cw+8,ch+8,22); g.fill(); g.fillStyle='#24160Fee'; rr(x,y,cw,ch,18); g.fill(); g.strokeStyle='#E9C98A'; g.lineWidth=2; rr(x+5,y+5,cw-10,ch-10,14); g.stroke();
  drawPlank(x+18,y-18,cw-36,50); outlined(WORLDS[w].name,x+cw/2,y+7,21,'#FFF6DE','#3B2416','center',5);
  outlined('Llevas '+n+' de '+rows.length,x+cw/2,y+56,20,n>=rows.length?'#BFF5C9':C.sun,'#1c120c','center',5);
  // barrita del total
  { const bx=x+34, bw=cw-68, by=y+76; g.fillStyle='#00000066'; rr(bx,by,bw,10,5); g.fill(); if(n>0){ g.fillStyle=n>=rows.length?'#7BD88F':'#FFD166'; rr(bx,by,Math.max(10,bw*n/rows.length),10,5); g.fill(); } }
  rows.forEach((r,i)=>{ const yy=y+112+i*rh; if(i%2===0){ g.fillStyle='#ffffff0d'; rr(x+14,yy-15,cw-28,rh-2,8); g.fill(); }
    g.fillStyle=r[2]?'#5BD66A':'#00000055'; g.beginPath(); g.arc(x+34,yy,10,0,7); g.fill(); g.strokeStyle=r[2]?'#E8FFE9':'#E9C98A88'; g.lineWidth=2; g.stroke(); if(r[2]) text('✓',x+34,yy+1,14,'#fff','center');
    text(r[0],x+54,yy+1,17,r[2]?'#E8FFE9':'#FFF6DE','left',FONT_T); text(r[1],x+cw-24,yy+1,17,r[2]?'#BFF5C9':'#FFD166','right',FONT_T); });
  text(F.best?'Tu récord contrarreloj: '+F.best:(F.done?'Contrarreloj: aún sin marca':'Supera el mundo para abrir el contrarreloj'),x+cw/2,y+ch-22,15,'#ffffffcc','center');
  g.restore(); }
{ const sl=startLevel, dh=drawHUD, dp=drawPause, up=update;
  /* la ficha se queda hasta que el jugador la cierra con la X (Jero, 23/12); al reintentar el mismo mundo no vuelve a salir */
  const FX=W-372-26, FY=150, XB={x:FX+372-22,y:FY-22,w:44,h:44};
  startLevel=function(id){ sl(id); const w=L&&WORLD_ORDER.includes(L.id)?L.id:null; FICHA.t=0;   /* la ficha pequeña ya no sale al entrar: la sustituye el panel grande de retos.js */ if(!w) FICHA.shut=null; FICHA.a=0; FICHA.n=0; };
  update=function(dt){ if(FICHA.t>0 && scene==='play' && click && hit(XB.x-6,XB.y-6,XB.w+12,XB.h+12)){ FICHA.t=0; FICHA.shut=L&&L.id; click=null; Sfx.play('select'); } up(dt); };
  drawHUD=function(){ dh(); if(FICHA.t>0 && scene==='play' && L && WORLD_ORDER.includes(L.id)){ if(L.boss&&L.boss.active){ FICHA.t=0; return; } { const n=performance.now(); FICHA.a=Math.min(1,(FICHA.a||0)+Math.min(0.25,Math.max(1/60,(n-(FICHA.n||n))/1000))*3); FICHA.n=n; } const a=FICHA.a; fichaDraw(FX,FY-(1-a)*14,a);
      g.save(); g.globalAlpha=a; const cx=XB.x+22, cy=XB.y+22-(1-a)*14; g.fillStyle='#3B2416'; g.beginPath(); g.arc(cx,cy,21,0,7); g.fill(); g.fillStyle='#E2574C'; g.beginPath(); g.arc(cx,cy,17,0,7); g.fill(); g.strokeStyle='#FFF6DE'; g.lineWidth=4; g.lineCap='round'; g.beginPath(); g.moveTo(cx-6,cy-6); g.lineTo(cx+6,cy+6); g.moveTo(cx+6,cy-6); g.lineTo(cx-6,cy+6); g.stroke(); g.restore();
      if(a>0.9) text('Ciérralo con la X. Puedes volver a verlo en la pausa',FX+186,FY+112+fichaRows(L.id).rows.length*31+34+22,14,'#ffffffcc','center'); } };
  drawPause=function(){ dp(); if(L && WORLD_ORDER.includes(L.id)) fichaDraw(868,222,1); }; }
