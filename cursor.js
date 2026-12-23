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
    if(!['title','intro','cine','splash'].includes(scene) && typeof drawSoundBtns==='function') drawSoundBtns(); const dt=1/60;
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
