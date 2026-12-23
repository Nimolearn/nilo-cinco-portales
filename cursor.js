// Cursor propio: una mano de guante que señala y hace el gesto de pulsar. Con ratón sustituye a la flecha;
// en táctil aparece un instante donde tocas.
const CUR={x:0,y:0,vis:false,press:0,rings:[],touch:0,mouse:false};
{ const pos=e=>{ CUR.idle=0; const r=cv.getBoundingClientRect(); CUR.x=(e.clientX-r.left)*W/r.width; CUR.y=(e.clientY-r.top)*H/r.height; };
  cv.addEventListener('pointermove',e=>{ pos(e); if(e.pointerType==='mouse'){ CUR.vis=true; CUR.mouse=true; cv.style.cursor='none'; } });
  cv.addEventListener('pointerdown',e=>{ pos(e); CUR.press=1; CUR.rings.push({x:CUR.x,y:CUR.y,t:0}); if(e.pointerType==='mouse'){ CUR.vis=true; CUR.mouse=true; cv.style.cursor='none'; } else { CUR.mouse=false; CUR.vis=true; CUR.touch=0.7; } });
  cv.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse') CUR.vis=false; });
  const rd=render;
  render=function(){ rd(); if(typeof assetsReady!=='undefined' && !assetsReady) return;
    /* música y sonido siempre a mano y por delante de cualquier ventana (forja, diálogos, pausa, álbum, preguntas...) */
    if(!['title','intro','cine','splash'].includes(scene) && typeof drawSoundBtns==='function') drawSoundBtns(); /* nombre de cada botón al pasar el ratón */
    if(CUR.mouse && CUR.vis && (CUR.tipT=(CUR.tipT||0)+1/60, CUR.lx!==CUR.x||CUR.ly!==CUR.y ? (CUR.lx=CUR.x,CUR.ly=CUR.y,CUR.tipT=0) : 0, CUR.tipT<2.5) && !['intro','cine','splash'].includes(scene)){ const top=scene==='title'   /* la etiqueta se va sola a los 2,5 s de dejar el ratón quieto */, by=top?14:H-62; let its=top?[[W-124,Sfx.musicOff?'Música: apagada':'Música: encendida'],[W-68,Sfx.muted?'Efectos de sonido: apagados':'Efectos de sonido: encendidos']]:[[W-230,'Pausa y menú (ESC)'],[W-174,'Mochila y forja (B)'],[W-118,Sfx.musicOff?'Música: apagada (M)':'Música: encendida (M)'],[W-62,Sfx.muted?'Efectos de sonido: apagados (N)':'Efectos de sonido: encendidos (N)']]; if(!top && scene!=='play' && scene!=='mercado') its=its.slice(2);
      for(const [x,t] of its) if(CUR.x>=x && CUR.x<=x+48 && CUR.y>=by && CUR.y<=by+48){ g.font=`800 17px ${FONT_B}`; const tw=g.measureText(t).width+28, tx=Math.min(W-12-tw,Math.max(12,x+24-tw/2)), ty=top?by+56:by-42; g.fillStyle='#1F2A6Bee'; rr(tx,ty,tw,34,12); g.fill(); g.strokeStyle='#8fb8ff'; g.lineWidth=2; rr(tx,ty,tw,34,12); g.stroke(); text(t,tx+tw/2,ty+17,17,'#FFF6DE','center',FONT_B,800); } } const dt=1/60;
    g.save(); g.setTransform(RS,0,0,RS,0,0);
    for(let i=CUR.rings.length-1;i>=0;i--){ const r=CUR.rings[i]; r.t+=dt*3.2; if(r.t>=1){ CUR.rings.splice(i,1); continue; } g.globalAlpha=(1-r.t)*0.9; g.strokeStyle='#FFF6DE'; g.lineWidth=4*(1-r.t)+1; g.beginPath(); g.arc(r.x,r.y,8+r.t*26,0,7); g.stroke(); g.strokeStyle='#FFD166'; g.lineWidth=2; g.beginPath(); g.arc(r.x,r.y,4+r.t*16,0,7); g.stroke(); }
    g.globalAlpha=1;
    if(CUR.press>0) CUR.press=Math.max(0,CUR.press-dt*5.5);
    if(!CUR.mouse && CUR.touch>0){ CUR.touch-=dt; if(CUR.touch<=0) CUR.vis=false; }
    CUR.idle=(CUR.idle||0)+dt;   // quieta 5 segundos: la mano se esconde para no tapar el juego; vuelve al mover el ratón
    const im=IMG.puz_mano;
    if(CUR.vis && ok(im)){ const s=66/im.naturalHeight, k=CUR.press, a=CUR.mouse?clamp((5-CUR.idle)*2.5,0,1):clamp(CUR.touch*3,0,1);
      g.globalAlpha=a; g.translate(CUR.x,CUR.y); g.rotate(Math.PI-0.42+k*0.10); g.translate(0,k*7); g.scale(1+k*0.10,1-k*0.16);
      g.shadowColor='rgba(0,0,0,0.35)'; g.shadowBlur=6; g.shadowOffsetY=3;
      g.drawImage(im,-im.naturalWidth*0.51*s,-im.naturalHeight*0.97*s,im.naturalWidth*s,im.naturalHeight*s); }
    g.restore(); }; }
