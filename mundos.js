"use strict";
// ============================================================
//  NILO Y LOS CINCO PORTALES — mundos 2 a 6
//  Sistemas comunes (nadar, hielo, lava, oscuridad, plataformas
//  móviles, jefes) y los niveles. Todo original.
// ============================================================
const AIRMAX = 26;
const WORLDS = {
  bosque:{n:1,name:'Bosque Brote',orb:'Curiosidad',make:null},
  lago:{n:2,name:'Lago Espejo',orb:'Imaginación',make:()=>makeLago(),done:'¡Lago Espejo recuperado!',doneSub:'Farolón vuelve a iluminar el fondo del lago y el Orbe de la Imaginación brilla en la plaza.'},
  volcan:{n:3,name:'Volcán de Brasa',orb:'Valor',make:()=>makeVolcan(),done:'¡Volcán de Brasa recuperado!',doneSub:'Magmo se calma, la lava se duerme y el Orbe del Valor vuelve a la plaza.'},
  cumbre:{n:4,name:'Cumbre Helada',orb:'Constancia',make:()=>makeCumbre(),done:'¡Cumbre Helada recuperada!',doneSub:'Ventisco deja de soplar y el Orbe de la Constancia vuelve a la plaza.'},
  gruta:{n:5,name:'Gruta de Cristal',orb:'Ingenio',make:()=>makeGruta(),done:'¡Gruta de Cristal recuperada!',doneSub:'Don Topo enciende todos los cristales y el Orbe del Ingenio vuelve a la plaza.'},
  castillo:{n:6,name:'Castillo Gris',orb:'Alegría',make:()=>makeCastillo(),done:'¡Castillo Gris conquistado!',doneSub:'El Sr. Aburrido se ha reído por primera vez. El color vuelve a todo el reino.'},
};
const WORLD_ORDER = ['bosque','lago','volcan','cumbre','gruta','castillo'];
// poderes que da cada orbe (sirven para volver a mundos ya hechos y llegar a sus secretos)
const POWERS = {
  bosque:{k:'glide',name:'Planeo de bufanda',how:'Mantén ESPACIO en el aire: la bufanda se abre como una capita y planeas un momento. En la forja está la Supercapa.'},
  lago:{k:'lung',name:'Pulmón de pez',how:'Bajo el agua el aire te dura el doble.'},
  volcan:{k:'ember',name:'Embestida de brasa',how:'Tu voltereta (tecla R) rompe los bloques de hielo y la roca agrietada.'},
  cumbre:{k:'grip',name:'Botas de escarcha',how:'Ya casi no resbalas en el hielo.'},
  gruta:{k:'light',name:'Luz de Chispa',how:'Chispa alumbra mucho más en la oscuridad.'},
};
function pw(k){ if(window.NILO_PRUEBA) return true; if(save.pw && save.pw[k]) return true; for(const w in POWERS) if(POWERS[w].k===k && save.orbs && save.orbs[w]) return true; return false; }   /* quien tiene el orbe de un mundo tiene su poder; en la versión de prueba, todos */
function grantPower(w){ const p=POWERS[w]; if(!p) return null; save.pw=save.pw||{}; if(save.pw[p.k]) return null; save.pw[p.k]=true; return p; }
function drawPowerDemo(k,x,y,w,h){ const t=(gt%3)/3; g.save(); rr(x,y,w,h,12); g.clip(); const gy=y+h-16;
  const sky=(a,b)=>{ const gr=g.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(x,y,w,h); };
  const floor=(c1,c2)=>{ g.fillStyle=c1; g.fillRect(x,gy,w,20); g.fillStyle=c2; g.fillRect(x,gy,w,4); };
  if(k==='glide'){ sky('#8fd3ff','#dff4ff'); g.fillStyle='#5a8f4a'; g.fillRect(x,gy,54,20); g.fillRect(x+w-50,gy,50,20); g.fillStyle='#7BD88F'; g.fillRect(x,gy,54,4); g.fillRect(x+w-50,gy,50,4);
    g.strokeStyle='#ffffffaa'; g.lineWidth=2; g.setLineDash([5,5]); g.beginPath(); g.moveTo(x+40,y+34); g.quadraticCurveTo(x+w*0.5,y+18,x+w-30,gy-4); g.stroke(); g.setLineDash([]);
    const px=x+40+(w-70)*t, py=y+50+(gy-y-50)*t*t*0.9+Math.sin(gt*5)*2; for(let i=0;i<3;i++){ g.strokeStyle='#ffffffcc'; g.lineWidth=2; g.beginPath(); g.moveTo(px-26-i*8,py-30+i*9); g.lineTo(px-44-i*8,py-36+i*9); g.stroke(); }
    spr(IMG.nilo_jump,px,py,58,false,1,1,0.15); }
  else if(k==='lung'){ sky('#2f8fd0','#0b3a66'); for(let i=0;i<7;i++){ const bx=x+20+i*33+Math.sin(gt*2+i)*5, by=y+h-((gt*40+i*37)%(h+10)); g.strokeStyle='#ffffffaa'; g.lineWidth=1.5; g.beginPath(); g.arc(bx,by,3+i%3,0,7); g.stroke(); }
    const px=x+30+(w-60)*t; spr(IMG['nilo_swim'+(Math.floor(gt*8)%4)],px,y+h*0.5+26+Math.sin(gt*4)*4,50,false);
    g.fillStyle='#0b2a45cc'; rr(x+12,y+10,w-24,14,7); g.fill(); g.fillStyle='#7FE3FF'; rr(x+14,y+12,(w-28)*(1-t*0.18),10,5); g.fill(); g.strokeStyle='#FFF6DE'; g.lineWidth=2; rr(x+12,y+10,w-24,14,7); g.stroke(); }
  else if(k==='ember'){ sky('#c9683c','#6b2f2a'); floor('#3a2222','#a0584a'); const hitT=0.62, rx=x+w-70; 
    if(t<hitT){ g.fillStyle='#6b4a4a'; rr(rx,gy-62,46,62,8); g.fill(); g.strokeStyle='#1c0c12'; g.lineWidth=3; rr(rx,gy-62,46,62,8); g.stroke(); g.strokeStyle='#FF9F43'; g.lineWidth=2.5; g.beginPath(); g.moveTo(rx+10,gy-56); g.lineTo(rx+24,gy-36); g.lineTo(rx+16,gy-22); g.lineTo(rx+30,gy-6); g.stroke(); }
    else { const q=(t-hitT)/(1-hitT); for(let i=0;i<9;i++){ const a=-2.6+i*0.55, d=q*70; g.globalAlpha=1-q; g.fillStyle=i%2?'#6b4a4a':'#FF9F43'; g.beginPath(); g.arc(rx+23+Math.cos(a)*d,gy-30+Math.sin(a)*d+q*q*40,6-q*3,0,7); g.fill(); } g.globalAlpha=1; }
    const px=t<hitT? x+24+(rx-x-40)*(t/hitT) : rx+10+(t-hitT)*90; for(let i=1;i<4;i++){ g.globalAlpha=0.25*(4-i)/3; g.fillStyle='#FF9F43'; g.beginPath(); g.arc(px-i*13,gy-20,15-i*2,0,7); g.fill(); } g.globalAlpha=1;
    spr(IMG.nilo_roll,px,gy,42,false,1,1,gt*14); }
  else if(k==='grip'){ sky('#bfe6ff','#f4fbff'); floor('#9fd0ff','#ffffff'); g.strokeStyle='#ffffffcc'; g.lineWidth=2; for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(x+18+i*50,gy+8); g.lineTo(x+34+i*50,gy+14); g.stroke(); }
    const run=t<0.55, px=run? x+26+(w*0.5)*(t/0.55) : x+26+w*0.5; if(run) spr(IMG['nilo_r'+(Math.floor(gt*14)%8)],px,gy,52,false); else { spr(IMG.nilo_idle,px,gy,52,false,1+Math.max(0,0.62-t)*1.5,1); outlined('¡Clavado!',px+62,gy-52,15,'#fff','#4a7fb5','center',4); }
    g.fillStyle='#4a7fb5'; g.fillRect(px-12,gy-3,24,4); }
  else if(k==='light'){ g.fillStyle='#07060f'; g.fillRect(x,y,w,h); const px=x+w*0.42, r=34+70*Math.min(1,t*1.6);
    const gl=g.createRadialGradient(px,gy-30,6,px,gy-30,r); gl.addColorStop(0,'#FFF6C9'); gl.addColorStop(0.5,'#6a5acd'); gl.addColorStop(1,'#07060f'); g.fillStyle=gl; g.fillRect(x,y,w,h);
    g.fillStyle='#2a2440'; g.fillRect(x,gy,w,20); for(let i=0;i<4;i++){ const cx2=x+26+i*58; if(Math.abs(cx2-px)<r*0.9){ g.fillStyle=['#B48CFF','#7FE3FF','#FF9FD0','#9EF0C8'][i]; g.beginPath(); g.moveTo(cx2,gy); g.lineTo(cx2+8,gy-22-i%2*8); g.lineTo(cx2+16,gy); g.fill(); } }
    spr(IMG.nilo_idle,px,gy,50,false); if(ok(IMG.chispa)) g.drawImage(IMG.chispa,px+18,gy-74+Math.sin(gt*4)*4,30,30*IMG.chispa.naturalHeight/IMG.chispa.naturalWidth); }
  g.restore(); g.strokeStyle='#FFF6DE'; g.lineWidth=2.5; rr(x,y,w,h,12); g.stroke(); }
function drawMedal(cx,cy,r,k){ g.save(); g.fillStyle='#E0524F'; g.beginPath(); g.moveTo(cx-r*0.7,cy+r*0.5); g.lineTo(cx-r*0.95,cy+r*1.9); g.lineTo(cx-r*0.35,cy+r*1.5); g.lineTo(cx,cy+r*1.9); g.lineTo(cx+r*0.35,cy+r*1.5); g.lineTo(cx+r*0.95,cy+r*1.9); g.lineTo(cx+r*0.7,cy+r*0.5); g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.5; g.stroke();
  const gr=g.createRadialGradient(cx-r*0.3,cy-r*0.3,2,cx,cy,r); gr.addColorStop(0,'#FFF3B0'); gr.addColorStop(1,'#F5B700'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,r,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; g.stroke(); g.strokeStyle='#ffffffaa'; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,r-5,0,7); g.stroke();
  text({glide:'🧣',lung:'🫧',ember:'🔥',grip:'❄️',light:'✨'}[k]||'⭐',cx,cy+1,r*0.95,'#3B2416','center');
  const a=gt*2; g.fillStyle='#fff'; for(let i=0;i<2;i++){ const sx2=cx+Math.cos(a+i*3.1)*r*1.15, sy2=cy+Math.sin(a+i*3.1)*r*1.15; g.beginPath(); g.arc(sx2,sy2,2.5,0,7); g.fill(); } g.restore(); }
function drawPowerNote(p){ const x=990,y=178,w=276; const lines=wrapText(p.how+(p.k==='ember'?' Vuelve a otros mundos: hay secretos nuevos.':''),w-30,`600 15px ${FONT_B}`); const h=226+lines.length*20; g.fillStyle='#2A2580ee'; rr(x,y,w,h,18); g.fill(); g.strokeStyle=C.sun; g.lineWidth=3; rr(x,y,w,h,18); g.stroke();
  drawMedal(x+36,y+34,20,p.k); text(run&&run.result&&run.result.powerNew===false?'PODER DE ESTE MUNDO':'PODER NUEVO',x+66,y+24,13,C.cream,'left'); outlined(p.name,x+66,y+48,19,C.sun,C.ink,'left',5);
  drawPowerDemo(p.k,x+14,y+84,w-28,118); lines.forEach((l,k)=>text(l,x+w/2,y+222+k*20,15,C.cream,'center')); }
function hitBrk(s){ if(pw(s.brk)){ const k=L.solids.indexOf(s); if(k>=0) L.solids.splice(k,1); burst(s.x+s.w/2,s.y+s.h/2,36,s.col||'#DDF3FF',340,0.6,6,700); addShake(10); Sfx.play('crate'); floatText(s.x+s.w/2,s.y-20,'¡Paso abierto!',C.sun); }
  else if(!s.told||gt-s.told>2){ s.told=gt; floatText(s.x+s.w/2,s.y-20,'Hace falta la '+POWERS.volcan.name+' (Volcán de Brasa)',C.cream); Sfx.play('ko'); } }
function drawBrk(s,x,y){ const d=s.draw; s.draw=null; drawBlock(s,x,y); s.draw=d; const col=s.ice?'#9fdcff':'#FF9F43', pu=0.55+0.45*Math.abs(Math.sin(gt*3));
  g.save(); rockPath(s,x,y); g.clip(); g.fillStyle=s.ice?'rgba(190,230,255,0.45)':'rgba(255,120,40,'+(0.10+0.08*pu)+')'; g.fillRect(x,y,s.w,s.h);
  const crack=()=>{ g.beginPath(); g.moveTo(x+s.w*0.3,y+4); g.lineTo(x+s.w*0.52,y+s.h*0.22); g.lineTo(x+s.w*0.34,y+s.h*0.45); g.lineTo(x+s.w*0.58,y+s.h*0.66); g.lineTo(x+s.w*0.4,y+s.h-4); g.moveTo(x+s.w*0.52,y+s.h*0.22); g.lineTo(x+s.w*0.85,y+s.h*0.14); g.moveTo(x+s.w*0.34,y+s.h*0.45); g.lineTo(x+s.w*0.1,y+s.h*0.56); g.moveTo(x+s.w*0.58,y+s.h*0.66); g.lineTo(x+s.w*0.9,y+s.h*0.76); };
  g.lineCap='round'; g.lineJoin='round'; g.globalAlpha=0.35*pu; g.strokeStyle=col; g.lineWidth=12; crack(); g.stroke(); g.globalAlpha=1; g.strokeStyle='#1a1010'; g.lineWidth=5; crack(); g.stroke(); g.strokeStyle=col; g.lineWidth=2.5; crack(); g.stroke(); g.restore(); }
function stash(b,lv,G,ice){ lv.camL=-420; b.block(-170,G-170,60,170,{brk:'ember',draw:drawBrk,ice}); b.block(-380,G-230,270,60); b.crate(-330,G-46,4); b.crate(-284,G-46,4); b.crate(-330,G-92,4); b.gemRow(-300,G-150,3,40); lv.secretZones.push({x:-380,y:G-170,w:210,h:170,id:'alijo'}); }
function portalOpen(w){ if(window.NILO_PRUEBA) return true; const i=WORLD_ORDER.indexOf(w); return i<=0 || !!save.orbs[WORLD_ORDER[i-1]] || !!save.orbs[w]; }
QUESTIONS.forEach(q=>{ q.mundo='bosque'; });
function addQuestions(mundo, list){ list.forEach(q=>{ q.mundo=mundo; QUESTIONS.push(q); QMAP[q.id]=q; }); }

// ---------------- imágenes de los mundos ----------------
function loadImgs(list, ext='png'){ list.forEach(n=>{ const im=new Image(); im.src='assets/'+n+'.'+ext; IMG[n]=im; }); }
// suelos, bloques y plataformas propios de cada mundo (tools/tiles.py los genera y da estos valores)
const TILE={ lago:{dirt:['#4a717d','#1f2f34'],platTop:0.08}, volcan:{dirt:['#4a2b27','#1f1210'],platTop:0.088}, cumbre:{dirt:['#7d94a5','#343e45'],platTop:0.086}, gruta:{dirt:['#3e3355','#1a1523'],platTop:0.082}, castillo:{dirt:['#666765','#2b2b2a'],platTop:0.063} };
function tileInfo(){ const t=L&&TILE[L.world]; return (t&&ok(IMG[L.world+'_ground']))?t:{}; }
loadImgs(['ctrl_pad','ctrl_phone','ctrl_keys']);
loadImgs(['nilo_dj','nilo_dive','nilo_win','nilo_win2','nilo_dance','nilo_party','nilo_fire','nilo_glide','nilo_glide2']);
loadImgs(['vera_hi','vera_talk','vera_happy','bombo_hi','bombo_talk','bombo_happy','vera_scared','vera_sad','bombo_scared','bombo_sad','hub_castle','hub_step']);
loadImgs(['lago_crate','volcan_crate','cumbre_crate','gruta_crate','castillo_crate','volcan_lava','lago_plat','volcan_ground','volcan_block','volcan_plat','cumbre_ground','cumbre_block','cumbre_plat','gruta_ground','gruta_block','gruta_plat','castillo_ground','castillo_block','castillo_plat']);
function worldArt(k){ if(!L||!L.world) return null; const im=IMG[L.world+'_'+k]; return ok(im)?im:null; }
const SPEAKERS = {};
function drawPortrait(who){ const freed=(L&&L.boss&&L.boss.kind===who&&L.boss.dead)||(L&&L.id==='hub')||(typeof scene!=='undefined'&&scene==='ending'); let im=freed?IMG['b_'+who+'_happy']:(IMG['b_'+who+'_atk']||IMG['b_'+who+'_happy']); if(!ok(im) && (who==='aburrido2'||who==='aburrido')) im=IMG.aburrido;   /* el Sr. Aburrido, encajado en el círculo como los demás */
  if(ok(im)){ const k=Math.min(146/im.naturalHeight,132/im.naturalWidth), w=im.naturalWidth*k, h=im.naturalHeight*k; g.drawImage(im,240-w/2,570-h/2,w,h); } else if(who==='aburrido2'){ drawAburrido(240,580,0.8); } else { g.fillStyle=(SPEAKERS[who]||['',C.cream])[1]; g.beginPath(); g.arc(240,570,48,0,7); g.fill(); g.fillStyle=C.ink; g.beginPath(); g.arc(224,560,6,0,7); g.arc(256,560,6,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.beginPath(); g.arc(240,576,20,0.2,Math.PI-0.2); g.stroke(); } }

// ---------------- constructor de niveles ----------------
function baseLevel(id,w){ const W0=WORLDS[id]; return {id, world:id, name:W0.name, w, ground:600, solids:[], plats:[], crates:[], gems:[], enemies:[], thorns:[], springs:[], chests:[], checkpoints:[], signs:[], vines:[], cross:null, chase:null, boss:null, orb:null, secretZones:[], secretFound:{}, kill:900, palette:id, shots:[], movers:[], crumbles:[], blinks:[], hazards:[], zones:[], lights:[], safe:true}; }
function LB(lv){ const G=lv.ground; const o={G,
  gnd:(x,w,y=G)=>lv.solids.push({x,y,w,h:720-y+1600}),
  block:(x,y,w,h,ext)=>{ const b=Object.assign({x,y,w,h,kind:'block'},ext); lv.solids.push(b); return b; },
  plat:(x,y,w)=>lv.plats.push({x,y,w,h:18}),
  gem:(x,y)=>lv.gems.push({x,y,got:false,t:Math.random()*6}),
  gemRow:(x,y,n,dx=44,arc=0)=>{ for(let i=0;i<n;i++) o.gem(x+i*dx, y-(arc&&n>1?Math.sin(i/(n-1)*Math.PI)*arc:0)); },
  gemCol:(x,y,n,dy=44)=>{ for(let i=0;i<n;i++) o.gem(x,y+i*dy); },
  crate:(x,y,gm=0)=>lv.crates.push({x,y,w:46,h:46,alive:true,gems:gm}),
  enemy:(skin,x,y,ext={})=>{ const D=EDEF[skin]; const e=Object.assign({type:D.ai,skin,x,y,w:D.w,h:D.h,vx:D.vx||0,alive:true,t:Math.random()*6,x0:x,y0:y,squash:0,mode:'calm',mt:0,cd:Math.random()*2,guard:D.guard,cause:D.cause},ext); lv.enemies.push(e); return e; },
  thorn:(x,w,y=G)=>lv.thorns.push({x,y:y-24,w,h:24}),
  spring:(x,y=G)=>lv.springs.push({x,y:y-26,w:52,h:26,t:0}),
  chest:(x,y,qid,hidden=false)=>lv.chests.push({x,y:y-48,w:60,h:48,qid,state:'closed',hidden,t:0}),
  check:(x,y=G)=>{ const cp={x,y:y-90,on:false,gy:y}; lv.checkpoints.push(cp); lv.crates.push({x:x-25,y:y-50,w:50,h:50,alive:true,gems:3,cp}); },
  sign:(x,txt,y=G)=>lv.signs.push({x,y,txt}),
  mover:(x,y,w,ax,ay,per=3,ph=0)=>lv.movers.push({x,y,w,h:18,x0:x,y0:y,ax,ay,per,ph,dx:0,dy:0,noIce:true}),
  crumble:(x,y,w)=>lv.crumbles.push({x,y,w,h:18,y0:y,st:0,t:0}),
  blink:(x,y,w,per=3,ph=0,on=0.55)=>lv.blinks.push({x,y,w,h:18,per,ph,on,vis:true}),
  haz:(kind,x,y,w,h,ext)=>{ const z=Object.assign({kind,x,y,w,h,t:Math.random()*3,y0:y},ext); lv.hazards.push(z); return z; },
  zone:(kind,x,y,w,h,ext)=>{ const z=Object.assign({kind,x,y,w,h},ext); lv.zones.push(z); return z; },
  light:(x,y,r=150)=>lv.lights.push({x,y,r,on:false,t:Math.random()*6}),
  finish:(spawnX,spawnY)=>{ lv.totalGems = lv.gems.length + lv.crates.reduce((s,c)=>s+c.gems,0); lv.spawn={x:spawnX,y:spawnY}; lv.cp={x:spawnX,y:spawnY}; return lv; }
 }; return o; }

// ---------------- enemigos nuevos ----------------
// ai: 'bud' (camina y embiste), 'wasp' (vuela y cae en picado), 'spit' (escupe), o propios
const EDEF = {};
const ENEMY_AI = {};
function fbEnemy(x,y,e,D,mood,rot){ // dibujo de reserva si falta la imagen
  g.save(); g.translate(x+e.w/2,y+e.h/2); if(rot) g.rotate(rot); const sc=(D.pose&&mood!=='ko')?(D.pose(e).sc||1):1; g.scale(sc,sc);
  g.fillStyle=mood==='atk'?(D.col2||'#E0245E'):D.col; g.beginPath(); g.ellipse(0,0,e.w*0.62,e.h*0.62,0,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; g.stroke();
  const f=(e.vx||e.dir||-1)>0?1:-1; g.fillStyle='#fff'; g.beginPath(); g.arc(6*f-7,-4,7,0,7); g.arc(6*f+9,-4,7,0,7); g.fill();
  g.fillStyle=C.ink; if(mood==='ko'){ g.lineWidth=3; g.beginPath(); g.moveTo(6*f-11,-8); g.lineTo(6*f-3,0); g.moveTo(6*f-3,-8); g.lineTo(6*f-11,0); g.moveTo(6*f+5,-8); g.lineTo(6*f+13,0); g.moveTo(6*f+13,-8); g.lineTo(6*f+5,0); g.stroke(); }
  else { g.beginPath(); g.arc(8*f-7,-3,3,0,7); g.arc(8*f+9,-3,3,0,7); g.fill(); if(mood==='atk'){ g.lineWidth=3; g.beginPath(); g.moveTo(6*f-15,-14); g.lineTo(6*f-2,-9); g.moveTo(6*f+17,-14); g.lineTo(6*f+4,-9); g.stroke(); } }
  g.restore(); }
function drawEnemySkin(e,x,y){ const D=EDEF[e.skin]; const hh=D.dh;
  if(!e.alive){ if(!e.ko) return; const kx=e.ko.x-cam.x, ky=e.ko.y-cam.y; if(ky<H+300 && e.squash<2.5){ if(!spr(IMG[e.skin+'_ko'],kx,ky,hh,e.ko.vx>0,1,1,e.ko.rot)) fbEnemy(kx-e.w/2,ky-e.h,e,D,'ko',e.ko.rot); } return; }
  if(x<-140||x>W+140||e.hidden&&!D.showHidden) return;
  const angry = D.angry? D.angry(e) : (e.mode!=='calm'); const atk=IMG[e.skin+'_atk'];
  const im = angry&&ok(atk)?atk:IMG[e.skin]; const wob=Math.sin(e.t*(D.wob||10));
  const flip = D.noflip?false:((e.vx||e.dir||-1)>0);
  let sx=1+wob*0.04, sy=1-wob*0.04, rot=0, sc=1, oy=0; if(D.pose){ const p=D.pose(e); sx*=p.sx||1; sy*=p.sy||1; rot=p.rot||0; sc=p.sc||1; oy=p.oy||0; }
  if(D.glow && D.glow(e)){ const gl=g.createRadialGradient(x+e.w/2,y+e.h/2,4,x+e.w/2,y+e.h/2,e.w*1.5); gl.addColorStop(0,D.glowCol||'#FFE06699'); gl.addColorStop(1,'#FFE06600'); g.fillStyle=gl; g.beginPath(); g.arc(x+e.w/2,y+e.h/2,e.w*1.5,0,7); g.fill(); }
  if(!spr(im,x+e.w/2,y+e.h+(D.foot===undefined?3:D.foot)+oy+(sc-1)*hh*0.5,hh*sc,flip,sx,sy,rot)) fbEnemy(x,y,e,D,angry?'atk':'idle',0);
  if(D.over) D.over(e,x,y);
  if(e.warn) hintBubble(x+e.w/2,y-34);
}
// pez globo: patrulla; si te acercas se hincha (no se le puede tocar) y luego se cansa
ENEMY_AI.puffer=(e,dt,dx,dy,adx)=>{ e.warn=false;
  if(e.mode==='calm'){ e.x=e.x0+Math.sin(e.t*0.9)*(e.range||110); e.y=e.y0+Math.sin(e.t*2.1)*14; e.vx=Math.cos(e.t*0.9); if(Math.hypot(dx,dy)<190 && e.cd<=0){ e.mode='warn'; e.mt=0.45; } }
  else if(e.mode==='warn'){ e.warn=true; if(e.mt<=0){ e.mode='puff'; e.mt=1.7; Sfx.play('toss'); } }
  else if(e.mode==='puff'){ if(e.mt<=0){ e.mode='tired'; e.mt=1.5; } }
  else if(e.mode==='tired'){ e.y+=18*dt; if(e.mt<=0){ e.mode='calm'; e.cd=1.2; e.y0=e.y; e.t=Math.asin(clamp((e.x-e.x0)/(e.range||110),-1,1))/0.9; } } };
// medusa: sube a impulsos y se deja caer; de vez en cuando da calambre
ENEMY_AI.jelly=(e,dt,dx,dy,adx)=>{ e.warn=false; const amp=e.amp||120; e.ph=(e.ph||0)+dt; const cyc=e.ph%3.2;
  if(cyc<0.5) e.y-=amp/0.5*dt*(1-cyc/0.5)*2; else e.y+=amp/2.7*dt; e.y=clamp(e.y,e.y0-amp,e.y0+10);
  e.zt=(e.zt===undefined?2+Math.random()*3:e.zt)-dt; if(e.zt<0.5 && e.zt>0) e.warn=true; if(e.zt<=0){ e.mode='zap'; if(e.zt<-1.1){ e.mode='calm'; e.zt=3+Math.random()*2; } } };
// brasa saltarina: sale de la lava en arco. No se puede pisar.
ENEMY_AI.hop=(e,dt)=>{ e.ph=(e.ph===undefined?Math.random()*2:e.ph)+dt; const per=e.per||2.6, air=1.15; const c=e.ph%per; e.hidden=c>air; e.warn=false;
  if(!e.hidden){ const k=c/air; e.y=e.y0-(e.amp||300)*4*k*(1-k); e.vy=k<0.5?-1:1; if(c<dt*1.5) burst(e.x+e.w/2,e.y0,8,'#FF9F43',200,0.4,4,300); } else { e.y=e.y0+40; if(per-c<0.5 && Math.random()<0.3) parts.push({x:e.x+e.w/2+rnd(-10,10),y:e.y0-4,vx:rnd(-30,30),vy:rnd(-160,-60),life:0.4,max:0.4,color:'#FFD166',size:4,grav:300}); } };
// pingüino: te ve en línea y se lanza de barriga hasta chocar
ENEMY_AI.slide=(e,dt,dx,dy,adx)=>{ e.vy=(e.vy||0)+PHYS.grav*dt; e.warn=false;
  if(e.mode==='calm'){ e.vx=0; e.dir=Math.sign(dx)||-1; if(adx<420 && Math.abs(dy)<60 && e.cd<=0){ e.mode='warn'; e.mt=0.5; } }
  else if(e.mode==='warn'){ e.warn=true; e.vx=0; if(e.mt<=0){ e.mode='slide'; e.mt=2.2; e.vx=e.dir*430; Sfx.play('roll'); } }
  else if(e.mode==='slide'){ if(Math.random()<0.5) parts.push({x:e.x+e.w/2,y:e.y+e.h,vx:-e.dir*60,vy:-40,life:0.3,max:0.3,color:'#fff',size:4,grav:0}); if(e.mt<=0){ e.mode='tired'; e.mt=1.3; e.vx=0; } }
  else if(e.mode==='tired'){ e.vx=0; if(e.mt<=0){ e.mode='calm'; e.cd=0.8; } }
  const pv=e.vx; moveBody(e,dt); if(e.mode==='slide' && e.vx===0 && pv!==0){ e.mode='tired'; e.mt=1.5; addShake(4); Sfx.play('crate'); }
  if(e.mode==='slide'){ const ahead={x:e.vx>0?e.x+e.w+2:e.x-4,y:e.y+e.h+4,w:2,h:6}; let floor=false; for(const sd of L.solids) if(ov(ahead,sd)) floor=true; if(!floor && e.onGround){ e.mode='tired'; e.mt=1.3; e.vx=0; } } };
// murciélago: cuelga del techo y se lanza cuando pasas por debajo
ENEMY_AI.hang=(e,dt,dx,dy,adx)=>{ e.warn=false;
  if(e.mode==='calm'){ e.vx=0; if(adx<230 && dy>20 && dy<(EDEF[e.skin].range||420) && e.cd<=0){ e.mode='warn'; e.mt=0.4; } }
  else if(e.mode==='warn'){ e.warn=true; if(e.mt<=0){ e.mode='dive'; e.mt=1.0; const tx=P.x+P.w/2, ty=P.y+P.h/2; const d=Math.hypot(tx-(e.x+e.w/2),ty-(e.y+e.h/2))||1; e.dvx=(tx-(e.x+e.w/2))/d*520; e.dvy=(ty-(e.y+e.h/2))/d*520; Sfx.play('slam'); } }
  else if(e.mode==='dive'){ e.x+=e.dvx*dt; e.y+=e.dvy*dt; e.vx=e.dvx; if(e.mt<=0) e.mode='back'; }
  else if(e.mode==='back'){ e.x=lerp(e.x,e.x0,dt*2.2); e.y=lerp(e.y,e.y0,dt*2.2); e.vx=e.x0-e.x; if(Math.hypot(e.x0-e.x,e.y0-e.y)<10){ e.mode='calm'; e.cd=1.6; e.x=e.x0; e.y=e.y0; } } };
// topo: asoma, tira una piedra y se esconde. Solo se le puede dar cuando está fuera.
ENEMY_AI.mole=(e,dt,dx,dy,adx)=>{ e.warn=false; e.vx=dx>0?1:-1;
  if(e.mode==='calm'){ e.hidden=true; if(adx<560 && Math.abs(dy)<240 && e.cd<=0){ e.mode='warn'; e.mt=0.55; } }
  else if(e.mode==='warn'){ e.hidden=true; e.warn=true; if(e.mt<=0){ e.mode='up'; e.mt=0.45; e.hidden=false; } }
  else if(e.mode==='up'){ if(e.mt<=0){ const tt=0.8; L.shots.push({x:e.x+e.w/2,y:e.y,vx:clamp(dx/tt,-480,480),vy:-520,t:0}); Sfx.play('toss'); e.mode='out'; e.mt=1.1; } }
  else if(e.mode==='out'){ if(e.mt<=0){ e.mode='calm'; e.cd=1.6+Math.random(); e.hidden=true; } } };
// ficha gris: hoja de examen que planea en zigzag hacia ti
ENEMY_AI.flutter=(e,dt,dx,dy,adx)=>{ if(adx<520 && Math.abs(dy)<420){ e.x+=Math.sign(dx)*(e.sp||70)*dt; e.y+=clamp(dy,-1,1)*38*dt; } e.x+=Math.cos(e.t*2.4)*70*dt; e.y+=Math.sin(e.t*4.2)*46*dt; e.vx=Math.sign(dx)||-1; };

// ---------------- plataformas especiales ----------------
function extraPlats(arr){ if(!L.movers) return; for(const m of L.movers) arr.push(m); for(const c of L.crumbles) if(c.st<2) arr.push(c); for(const b of L.blinks) if(b.vis) arr.push(b); for(const z of L.hazards) if(z.kind==='crusher' && z.top) arr.push(z.top); }
function pushX(b,dx){ if(!dx) return; b.x+=dx; for(const s of solidsAll()){ if(ov(b,s)){ if(dx>0) b.x=s.x-b.w; else b.x=s.x+s.w; } } }
function pushY(b,dy){ if(!dy) return; b.y+=dy; for(const s of solidsAll()){ if(ov(b,s)){ if(dy>0) b.y=s.y-b.h; else b.y=s.y+s.h; } } }
function levelReset(soft){ if(!L||!L.movers) return; for(const c of L.crumbles){ c.st=0; c.t=0; c.y=c.y0; } for(const z of L.hazards){ if(z.kind==='drop'){ z.st=0; z.y=z.y0; z.t=0; } } if(L.rise && !soft) L.rise.reset(); if(L.rise && soft && L.rise.active) L.rise.back(); if(L.onReset) L.onReset(soft); }

// antes de mover a Nilo: plataformas móviles, punto seguro, nado
function prePlayer(dt){
  if(!L || !L.movers) return false;
  for(const m of L.movers){ const k=(gt/m.per+m.ph)*Math.PI*2; const nx=m.x0+Math.sin(k)*m.ax, ny=m.y0+Math.sin(k)*m.ay; m.dx=nx-m.x; m.dy=ny-m.y; m.x=nx; m.y=ny; }
  if(P.onGround && P.standOn && P.standOn.dx!==undefined){ pushX(P,P.standOn.dx); P.y+=P.standOn.dy; }
  for(const c of L.crumbles){ if(c.st===0 && P.onGround && P.standOn===c){ c.st=1; c.t=0.55; Sfx.play('crate'); }
    if(c.st===1){ c.t-=dt; if(c.t<=0){ c.st=2; c.t=3.2; c.vy=0; } } else if(c.st===2){ c.vy+=1800*dt; c.y+=c.vy*dt; c.t-=dt; if(c.t<=0){ c.st=0; c.y=c.y0; burst(c.x+c.w/2,c.y,8,'#fff',160,0.3,4,0); } } }
  for(const b of L.blinks){ const c=((gt/b.per+b.ph)%1+1)%1; const was=b.vis; b.vis=c<b.on; b.warn=c>b.on-0.12&&c<b.on; if(b.vis&&!was) burst(b.x+b.w/2,b.y,6,'#d8d0ff',120,0.3,3,0); }
  if(P.onGround && !P.cartOn && !(P.standOn && (P.standOn.dx!==undefined||P.standOn.st!==undefined||P.standOn.vis!==undefined||P.standOn.alive!==undefined))){ P.safeT=(P.safeT||0)+dt; if(P.safeT>0.35){ let okS=true; for(const z of L.hazards) if(Math.abs(z.x+z.w/2-P.x)<z.w/2+90 && Math.abs(z.y-P.y)<260) okS=false; for(const z of (L.zones||[])) if(z.kind==='wind' && P.x+P.w>z.x && P.x<z.x+z.w && P.y+P.h>z.y && P.y<z.y+z.h) okS=false; if(okS && Math.abs(P.vx)<140){ let sx=P.x; const so=P.standOn; if(so && so.w){ const m=Math.min(34,Math.max(0,(so.w-P.w)/2)); sx=clamp(P.x,so.x+m,so.x+so.w-P.w-m); } P.safe={x:sx,y:P.y}; } } } else P.safeT=0;
  if(P.grace>0) P.grace-=dt;
  if(L.waterY!==undefined && P.y+P.h*0.5>L.waterY){ updateSwim(dt); return true; }
  if(L.waterY!==undefined) P.air=Math.min(AIRMAX,P.air+dt*14);
  return false;
}

// ---------------- nadar ----------------
function updateSwim(dt){
  const dx=(keys.right?1:0)-(keys.left?1:0), dy=(keys.down?1:0)-(keys.up?1:0);
  if(!P.wasSwim){ P.wasSwim=true; if(P.rolling>0){ P.dvx=P.face*640; P.dvy=120; } /* si entra rodando, el torpedo sigue hacia donde mira */ burst(P.x+P.w/2,L.waterY,18,'#DDF6FF',300,0.5,5,500); Sfx.play('land'); P.vy*=0.45; }
  P.swim=true; P.pound=false; P.crouch=false; P.onGround=false; P.anim+=dt; P.runPh=(P.runPh||0)+dt*(6+Math.hypot(P.vx,P.vy)*0.02);
  if(P.inv>0) P.inv-=dt; if(P.rollCd>0) P.rollCd-=dt; if(P.spinCd>0) P.spinCd-=dt; P.spinUsed=0; P.djUsed=false;
  const SPR = [86,98,110,120][upLv('spin')];
  if(P.spin>0){ P.spin-=dt; if(P.spin<=0) P.spinCd=0.25; for(const e of L.enemies) if(e.alive && !e.hidden && Math.hypot(e.x+e.w/2-(P.x+P.w/2),e.y+e.h/2-(P.y+P.h/2))<SPR) killEnemy(e); for(const c of L.crates) if(c.alive && Math.hypot(c.x+c.w/2-(P.x+P.w/2),c.y+c.h/2-(P.y+P.h/2))<SPR-6) breakCrate(c); }
  if(pressed.spin && !(P.spin>0) && (P.spinCd||0)<=0 && P.rolling<=0){ P.spin=[0.42,0.5,0.56,0.62][upLv('spin')]; Sfx.play('roll'); bubbles(P.x+P.w/2,P.y+P.h/2,8); }
  P.fireCd=(P.fireCd||0)-dt;
  if(pressed.fire && !save.up.fire) floatText(P.x+P.w/2,P.y-30,'Bajo el agua el fuego se apaga',C.cream);
  else if(pressed.fire && P.fireCd<=0){ P.fireCd=1; floatText(P.x+P.w/2,P.y-30,'¡Pssss! Bajo el agua se apaga',C.cream); bubbles(P.x+P.w/2+P.face*30,P.y+P.h/2,10); }
  if(pressed.roll && P.rolling<=0 && P.rollCd<=0){ P.rolling=0.42; const l=Math.hypot(dx,dy); P.dvx=(l?dx/l:P.face)*640; P.dvy=(l?dy/l:0)*640; Sfx.play('roll'); bubbles(P.x+P.w/2,P.y+P.h/2,10); }
  if(P.rolling>0){ if(!isFinite(P.dvx)||!isFinite(P.dvy)){ P.dvx=P.face*640; P.dvy=0; } P.rolling=Math.min(P.rolling,0.42)-dt; const k=0.45+0.55*Math.max(0,P.rolling/0.42); P.vx=P.dvx*k; P.vy=P.dvy*k; if(P.rolling<=0) P.rollCd=0.35; if(Math.random()<0.6) bubbles(P.x+P.w/2-P.face*20,P.y+P.h/2,1); }
  else { if(save.up.run){ for(const d of ['left','right','up','down']) if(pressed[d]){ if(P._tapD===d && gt-(P._tapT||0)<0.3){ if(!P.sprint){ P.sprint=true; Sfx.play('roll'); bubbles(P.x+P.w/2,P.y+P.h/2,8); } } P._tapD=d; P._tapT=gt; } if(keys.sprint && (dx||dy) && !P.sprint){ P.sprint=true; Sfx.play('roll'); bubbles(P.x+P.w/2,P.y+P.h/2,8); } if(!dx && !dy) P.sprint=false; } const sk=P.sprint?[1,1.2,1.35,1.5][upLv('run')]:1; P.vx=lerp(P.vx,dx*255*sk,dt*7); P.vy=lerp(P.vy,dy*235*sk+(dy||dx?0:38),dt*7); if(P.sprint && Math.random()<0.25) bubbles(P.x+P.w/2-P.face*24,P.y+P.h/2,1); if(dx && dx!==P.face){ P.face=dx; P.sx=0.55; }
    if(pressed.jump){ P.vy=Math.min(P.vy,-340); P.sx=0.8; P.sy=1.25; Sfx.play('jump'); bubbles(P.x+P.w/2,P.y+P.h,4); } else if(keys.jump) P.vy=Math.min(P.vy,-150); }
  // corrientes
  let cx=0, cy=0; const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  for(const z of L.zones){ if(z.kind==='current' && ov(pb,z)){ cx+=z.fx||0; cy+=z.fy||0; } }
  const k=P.rolling>0?0.35:1; pushX(P,cx*k*dt); pushY(P,cy*k*dt);
  moveBody(P,dt,{dropping:true, onWall:(s)=>{ if(P.rolling>0 && s.alive!==undefined) breakCrate(s); else if(P.rolling>0 && s.brk) hitBrk(s); }});
  // salir del agua con impulso
  if(P.y+P.h*0.5<=L.waterY){ P.wasSwim=false; if(keys.jump||keys.up){ P.vy=-640; Sfx.play('jump'); } burst(P.x+P.w/2,L.waterY,12,'#DDF6FF',260,0.45,4,500); }
  P.sx=lerp(P.sx,1,dt*12); P.sy=lerp(P.sy,1,dt*12);
  { const sp=Math.hypot(P.vx,P.vy); P.swPh=(P.swPh||0)+dt*(2.2+sp*0.022); P.swRot=lerp(P.swRot||0, clamp(Math.atan2(P.vy,Math.abs(P.vx)+260),-0.45,0.45), Math.min(1,dt*6)); }
  // aire
  let vent=false; for(const z of L.zones) if(z.kind==='air' && ov(pb,{x:z.x-10,y:z.y-260,w:z.w+20,h:z.h+260})) vent=true;
  if(vent){ if(P.air<AIRMAX-0.5 && (!P.ventS||gt-P.ventS>0.5)){ P.ventS=gt; Sfx.play('gem'); } P.air=Math.min(AIRMAX,P.air+dt*22); }
  else if(!(L.boss&&L.boss.dead)){ P.air-=dt*(pw('lung')?0.5:1)*(typeof chPerk==='function'&&chPerk('lago')?0.5:1); if(P.air<6 && Math.floor(P.air*2)!==Math.floor((P.air+dt)*2)) Sfx.play('select');
    if(P.air<=0){ P.air=AIRMAX*0.45; noteDeath('air'); P.hearts--; P.inv=1.4; Sfx.play('hurt'); addShake(8); flash=0.2; floatText(P.x+P.w/2,P.y-30,'¡Sin aire!',C.cream); if(P.hearts<=0) loseLife(); } }
  if(Math.random()<0.06) bubbles(P.x+P.w/2+P.face*14,P.y+10,1);
  let px=P.x+P.w/2-P.face*8, py=P.y+P.h/2+10; for(let i=0;i<P.scarf.length;i++){ const s=P.scarf[i]; s.x=lerp(s.x,px-P.face*7,0.5); s.y=lerp(s.y,py+2,0.5); px=s.x; py=s.y; }
}
function bubbles(x,y,n){ for(let i=0;i<n;i++) parts.push({x:x+rnd(-10,10),y:y+rnd(-10,10),vx:rnd(-30,30),vy:rnd(-90,-30),life:rnd(0.6,1.3),max:1.3,color:'#DDF6FFcc',size:rnd(3,7),grav:-60,bub:true}); }

// ---------------- peligros, zonas y extras por fotograma ----------------
HINTS.boss_lago=['Esquiva sus embestidas. Cuando se estrelle y se maree, nada hasta su farol y usa el torpedo (R) o el giro (X).','Quédate cerca de la pared donde va a chocar: así llegas al farol a tiempo.'];
HINTS.boss_volcan=['Espera a que Magmo se canse y salta sobre su cabeza.','Sus bolas de fuego avisan antes de caer: muévete y vuelve cuando resople.'];
HINTS.boss_cumbre=['Cuando Ventisco se maree, salta sobre su cabeza.','Sus bolas de nieve ruedan por el suelo: sáltalas.'];
HINTS.boss_gruta=['Don Topo solo es vulnerable cuando asoma: salta sobre él en ese momento.','Fíjate en la tierra que se mueve: por ahí va a salir.'];
HINTS.air=['Busca las conchas que sueltan burbujas: ahí recuperas todo el aire.','Si vas justo de aire, usa el torpedo (tecla R) para llegar antes a las burbujas.'];
HINTS.lava=['La lava te lanza hacia arriba: aprovecha el rebote para volver a una plataforma.','Espera a que el chorro de fuego se apague y pasa justo después.'];
HINTS.ice=['En el hielo se frena tarde: suelta la dirección antes del borde.','Los carámbanos tiemblan antes de caer. Pasa cuando ya hayan caído.'];
HINTS.dark=['Toca las luciérnagas: se encienden y ya no se apagan.','En la vagoneta: ESPACIO para saltar y ↓ para agacharte.'];
HINTS.crush=['Las prensas bajan a ritmo fijo: cuenta y pasa cuando suben.','Las plataformas fantasma parpadean antes de desaparecer.'];
function hazardHit(z,cause){ hurtPlayer(z.x+z.w/2,cause); }
function updateExtras(dt,pb,pc){
  P.gliding=false;
  if(P.onGround||P.swim) P.glideT=0;
  { const cl=upLv('cape'), sup=cl>0, cap=[170,155,142,130][cl], maxT=[0.8,1.1,1.4,1.7][cl];   /* planeo con aguante: no sirve para saltarse tramos enteros */ if(pw('glide') && !P.onGround && !P.swim && keys.jump && P.vy>=cap && !P.pound && L.id!=='hub' && (P.glideT||0)<maxT){ P.glideT=(P.glideT||0)+dt; P.vy=cap; P.vx=clamp(P.vx,-270,270); P.gliding=true; P.capeSup=sup; P.glideMax=maxT; if(P.glideT>=maxT) floatText(P.x+P.w/2,P.y-20,sup?'¡Fin del planeo!':'Planeo corto: la Supercapa de la forja dura más',C.cream); } }
  if(P.gliding && Math.random()<0.3) parts.push({x:P.x+P.w/2-P.face*18,y:P.y+14,vx:-P.face*40,vy:-30,life:0.35,max:0.35,color:'#8FD3FFcc',size:4,grav:0});
  if(!L.movers) return false;
  const pbx = P.crouch ? {x:P.x,y:P.y+26,w:P.w,h:P.h-26} : pb;
  for(const z of L.hazards){ z.t+=dt;
    if(z.kind==='lava'){ if(ov(pb,{x:z.x,y:z.y+10,w:z.w,h:z.h})){ if(P.inv<=0){ hurtPlayer(P.x+P.w/2+(P.vx>=0?40:-40),'lava'); } lavaRescue(-940); P.y=z.y-P.h; burst(P.x+P.w/2,z.y,16,'#FF9F43',320,0.5,5,600); }
      if(Math.random()<dt*z.w/260) parts.push({x:z.x+rnd(0,z.w),y:z.y+6,vx:rnd(-20,20),vy:rnd(-140,-50),life:0.7,max:0.7,color:['#FFD166','#FF9F43','#FF5A3C'][Math.floor(Math.random()*3)],size:rnd(3,6),grav:200}); }
    else if(z.kind==='jet'){ const c=(z.t+(z.ph||0))%(z.per||3); z.on=c<(z.dur||1.1); z.warn=c>(z.per||3)-0.7; if(z.on && ov(pbx,{x:z.x+8,y:z.y,w:z.w-16,h:z.h})) hazardHit(z,'lava'); }
    else if(z.kind==='drop'){ // carámbano / estalactita
      if(z.st===0||z.st===undefined){ z.st=0; if(Math.abs((P.x+P.w/2)-(z.x+z.w/2))<70 && P.y>z.y && P.y-z.y<(z.reach||520)){ z.st=1; z.t=0; } }
      else if(z.st===1){ if(z.t>0.45){ z.st=2; z.vy=0; } }
      else if(z.st===2){ z.vy+=1900*dt; z.y+=z.vy*dt; if(ov(pbx,{x:z.x+6,y:z.y,w:z.w-12,h:z.h})) hazardHit(z,L.ice?'ice':'dark'); let hitS=z.y>L.ground+200; for(const s of L.solids) if(ov({x:z.x,y:z.y+z.h-6,w:z.w,h:6},s) && s.y>z.y0+20) hitS=true; if(hitS){ z.st=3; z.t=0; burst(z.x+z.w/2,z.y+z.h,12,L.ice?'#DDF3FF':'#C9B8FF',260,0.4,5,600); Sfx.play('stone'); } }
      else if(z.st===3){ if(z.t>3.5){ z.st=0; z.y=z.y0; } } }
    else if(z.kind==='crusher'){ const per=z.per||2.6, c=(z.t+(z.ph||0))%per; const d=z.travel||160; let k; if(c<0.5) k=0; else if(c<0.72) k=(c-0.5)/0.22; else if(c<1.2) k=1; else k=Math.max(0,1-(c-1.2)/(per-1.2-0.1)); const ny=z.y0+d*k; if(k===1 && z.k<1 && Math.abs(z.x-P.x)<700){ addShake(6); Sfx.play('stone'); } z.falling=k>z.k; z.k=k; if(!z.top) z.top={x:z.x+8,y:z.y+6,w:z.w-16,h:18,dx:0,dy:0,noIce:true}; z.top.dy=ny-z.y; z.top.y=ny+6; z.y=ny; z.warn=c<0.5&&c>0.15;   /* la cabeza de la prensa es un apoyo: solo hace daño por debajo y por los lados */
      if(P.standOn!==z.top && ov(pbx,{x:z.x+6,y:z.y+34,w:z.w-12,h:z.h-34})){ if(z.falling||k===1) hazardHit(z,'crush'); else pushX(P,(P.x+P.w/2<z.x+z.w/2?-1:1)*4); } }
    else if(z.kind==='low'){ if(ov(pbx,z)) hazardHit(z,'dark'); }
    else if(z.kind==='spike'){ if(ov(pb,{x:z.x+5,y:z.y+5,w:z.w-10,h:z.h-10})) hazardHit(z,'thorns'); }
  }
  // viento
  for(const z of L.zones){ if(z.kind==='wind'){ const c=(gt+(z.ph||0))%(z.per||5); z.on=c<(z.dur||2.4); z.warn=c>(z.per||5)-0.8; if(z.on && ov(pb,z) && !(P.grace>0)){ pushX(P,z.fx*dt*(P.onGround?(P.crouch?0.12:0.5):0.6)*(typeof chPerk==='function'&&chPerk('cumbre')?0.5:1)); } z.k=lerp(z.k||0,z.on?1:0,dt*6); if(z.on && Math.random()<0.8) parts.push({x:z.x+rnd(-160,z.w+260),y:z.y+rnd(0,z.h),vx:z.fx*2.4,vy:rnd(-14,14),life:0.6,max:0.6,color:'#ffffffcc',size:rnd(2,6),grav:0}); if(z.on && ov(pb,z) && !z.snd){ z.snd=true; Sfx.play('roll'); floatText(P.x+P.w/2,P.y-34,P.onGround?'¡Viento! Agáchate (↓)':'¡El viento te frena!',C.cream); } if(!z.on) z.snd=false; } }
  for(const z of L.zones){ if(z.kind==='up' && ov(pb,z) && !P.pound){ const tgt=keys.jump?-z.f:150; P.vy=lerp(P.vy,tgt,dt*5)-PHYS.grav*dt; P.djUsed=false; P.spinUsed=0; if(!P.upS||gt-P.upS>0.45){ P.upS=gt; parts.push({x:P.x+P.w/2+rnd(-20,20),y:P.y+P.h,vx:0,vy:-260,life:0.5,max:0.5,color:'#ffffffcc',size:4,grav:0}); } } }
  // cristales de luz
  for(const l of L.lights){ l.t+=dt; if(!l.on && Math.hypot(l.x-pc.x,l.y-pc.y)<64){ l.on=true; Sfx.play('gem'); Sfx.play('check'); burst(l.x,l.y,18,'#C9B8FF',260,0.5,4,0); floatText(l.x,l.y-40,'¡Luz!',C.sun); } }
  if(L.cart) updateCart(dt);
  if(L.rise) L.rise.update(dt,pb);
  if(L.tick) L.tick(dt,pb,pc);
  return false;
}

// ---------------- dibujo común de los mundos ----------------
const BGFALL = {lago:['#0b4f7a','#0e86a8','#073a5c'],volcan:['#3a1420','#a8431f','#1c0a12'],cumbre:['#8fc5ee','#e6f4ff','#b9d9f2'],gruta:['#1a1433','#2c2152','#0d0a1c'],castillo:['#4b4e5c','#7b7f90','#2c2e38']};
function drawWorldBG(){
  const im=worldArt('bg'); const col=BGFALL[L.world];
  if(im){ g.fillStyle=col[2]; g.fillRect(0,0,W,H); const par=L.bgPar||0.12, off=cam.x*par, oy=Math.round(-cam.y*(L.bgParY||0.06))-(L.bgOy||10); const start=Math.floor(off/W);
    for(let i=start;i<=start+1;i++){ const x=Math.round(i*W-off); if(L.bgFilt) g.filter=L.bgFilt; if(i%2===0) g.drawImage(im,x-1,oy,W+2,H+(L.bgExtra||40)); else { g.save(); g.translate(x+W+1,oy); g.scale(-1,1); g.drawImage(im,0,0,W+2,H+(L.bgExtra||40)); g.restore(); } g.filter='none'; } }
  else { const sky=g.createLinearGradient(0,0,0,H); sky.addColorStop(0,col[0]); sky.addColorStop(0.6,col[1]); sky.addColorStop(1,col[2]); g.fillStyle=sky; g.fillRect(0,0,W,H);
    layerHills(0.15,420,col[2]+'aa',140,0.004,1); layerHills(0.3,500,col[2],110,0.006,2); }
  if(L.drawBG2) L.drawBG2();
}
function rockPath(s,x,y){ // silueta irregular y estable (depende de la posición en el mundo); la colisión sigue siendo el rectángulo
  const hs=(a,b)=>{ const v=Math.sin(a*12.9898+b*78.233)*43758.5453; return v-Math.floor(v); };
  const T0=Math.max(y,-200), B0=Math.min(y+s.h,H+200), freeT=y>-150, freeB=y+s.h<H+150, st=46, pts=[];
  const nx=Math.max(2,Math.round(s.w/st)), ny=Math.max(2,Math.round((B0-T0)/st));
  for(let i=0;i<=nx;i++){ const px=x+s.w*i/nx, e=(i===0||i===nx); pts.push([px+(e?(i===0?9:-9):0), T0+(freeT?(e?12:hs(s.x+i*7,s.y)*7):0)]); }
  for(let j=1;j<ny;j++){ const wy=T0+(B0-T0)*j/ny; pts.push([x+s.w-2-hs(s.x+s.w,Math.round(wy+cam.y-s.y))*9, wy]); }
  for(let i=nx;i>=0;i--){ const px=x+s.w*i/nx, e=(i===0||i===nx); pts.push([px+(e?(i===0?7:-7):0), B0-(freeB?(e?10:hs(s.x+i*5,s.y+s.h)*6):0)]); }
  for(let j=ny-1;j>=1;j--){ const wy=T0+(B0-T0)*j/ny; pts.push([x+2+hs(s.x,Math.round(wy+cam.y-s.y))*9, wy]); }
  g.beginPath(); const n=pts.length; g.moveTo((pts[0][0]+pts[n-1][0])/2,(pts[0][1]+pts[n-1][1])/2); for(let i=0;i<n;i++){ const p=pts[i], q=pts[(i+1)%n]; g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); } g.closePath(); return freeT; }
function drawBlock(s,x,y){ if(x>W||x+s.w<0||y>H||y+s.h<0) return; if(s.draw){ s.draw(s,x,y); return; }
  const cols=L.rock||['#3b5a66','#22343f','#5f8794'];
  const x0=Math.max(x,-20), x1=Math.min(x+s.w,W+20), y0=Math.max(y,-20), y1=Math.min(y+s.h,H+20);
  const tex=worldArt('block')||worldArt('deep');
  g.save(); const freeT=rockPath(s,x,y); g.clip();
  if(tex){ const tw=tex.naturalWidth, th=tex.naturalHeight; const sx=Math.floor((x0+cam.x)/tw)*tw-cam.x, sy=Math.floor((y0+cam.y)/th)*th-cam.y; for(let yy=sy;yy<y1;yy+=th-1) for(let xx=sx;xx<x1;xx+=tw-1) g.drawImage(tex,Math.round(xx),Math.round(yy)); }
  else { const gr=g.createLinearGradient(0,y0,0,y1); gr.addColorStop(0,cols[0]); gr.addColorStop(1,cols[1]); g.fillStyle=gr; g.fillRect(x0,y0,x1-x0,y1-y0);
    g.fillStyle='#00000022'; const sx=Math.floor((x0+cam.x)/90)*90; for(let wx=sx;wx<x1+cam.x;wx+=90) for(let wy=Math.floor((y0+cam.y)/70)*70;wy<y1+cam.y;wy+=70){ const hsh=Math.abs(Math.sin(wx*12.9898+wy*78.233)*43758.5453)%1; g.beginPath(); g.ellipse(wx-cam.x+hsh*60,wy-cam.y+hsh*40+10,14+hsh*16,8+hsh*8,hsh*3,0,7); g.fill(); } }
  // volumen: luz arriba, sombra en los lados
  const sd=g.createLinearGradient(x,0,x+s.w,0); sd.addColorStop(0,'rgba(0,0,0,0.28)'); sd.addColorStop(Math.min(0.45,26/s.w),'rgba(0,0,0,0)'); sd.addColorStop(Math.max(0.55,1-26/s.w),'rgba(0,0,0,0)'); sd.addColorStop(1,'rgba(0,0,0,0.34)'); g.fillStyle=sd; g.fillRect(x0,y0,x1-x0,y1-y0);
  if(freeT){ const tl=g.createLinearGradient(0,y,0,y+26); tl.addColorStop(0,cols[2]+'cc'); tl.addColorStop(1,cols[2]+'00'); g.fillStyle=tl; g.fillRect(x0,y,x1-x0,26); }
  g.restore();
  rockPath(s,x,y); g.strokeStyle=L.edge||'#16222b'; g.lineWidth=3; g.lineJoin='round'; g.stroke(); }
function drawPlatLike(p,kind){ const x=p.x-cam.x, y=p.y-cam.y; if(x>W||x+p.w<0) return;
  const im=worldArt(kind)||worldArt('plat'); let dx=0, a=1;
  if(kind==='crumble'){ if(p.st===1) dx=Math.sin(gt*70)*3; if(p.st===2) a=clamp(p.t-2.6,0,1); }
  if(kind==='blink'){ if(!p.vis) a=0.14; else if(p.warn) a=0.5+0.4*Math.sin(gt*40); }
  g.globalAlpha=a;
  if(im){ const w=p.w+24, h=im.naturalHeight*w/im.naturalWidth; g.drawImage(im,x-12+dx,y-h*(tileInfo().platTop||L.platTop||0.3)+6,w,h); }
  else { const c=kind==='mover'?['#C98A5B','#8B5A2B']:(kind==='crumble'?['#b9a58f','#7a6a5a']:['#b8a8ff','#6a5acd']); g.fillStyle=c[1]; rr(x+dx,y,p.w,p.h+4,9); g.fill(); g.fillStyle=c[0]; rr(x+3+dx,y+2,p.w-6,8,4); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; rr(x+dx,y,p.w,p.h+4,9); g.stroke(); if(kind==='crumble'){ g.strokeStyle='#3b2a2a'; g.lineWidth=2; g.beginPath(); g.moveTo(x+p.w*0.3,y+2); g.lineTo(x+p.w*0.4,y+12); g.lineTo(x+p.w*0.35,y+20); g.moveTo(x+p.w*0.7,y+2); g.lineTo(x+p.w*0.62,y+14); g.stroke(); } }
  g.globalAlpha=1; }
function flameShape(cx,base,w,h,t,k){ const hw=w*0.5*k, hh=h*k; g.beginPath(); g.moveTo(cx-hw,base);
  g.bezierCurveTo(cx-hw*1.25,base-hh*0.35, cx-hw*0.55+Math.sin(t*9)*w*0.08,base-hh*0.5, cx-hw*0.62+Math.sin(t*7+1)*w*0.1,base-hh*0.78);
  g.bezierCurveTo(cx-hw*0.3,base-hh*0.66, cx-hw*0.2,base-hh*0.86, cx+Math.sin(t*11)*w*0.12,base-hh);
  g.bezierCurveTo(cx+hw*0.25,base-hh*0.84, cx+hw*0.2,base-hh*0.62, cx+hw*0.66+Math.sin(t*8+2)*w*0.1,base-hh*0.72);
  g.bezierCurveTo(cx+hw*0.6,base-hh*0.48, cx+hw*1.25,base-hh*0.33, cx+hw,base); g.closePath(); }
function flame(x,y,w,h,t){ const cx=x+w/2, base=y+h, hh=h*(0.94+0.06*Math.sin(t*13)); g.save(); g.lineJoin='round';
  const gl=g.createRadialGradient(cx,base-hh*0.4,4,cx,base-hh*0.4,Math.max(w,hh*0.7)); gl.addColorStop(0,'#FFB34755'); gl.addColorStop(1,'#FF7A3C00'); g.fillStyle=gl; g.fillRect(cx-w*1.6,base-hh*1.2,w*3.2,hh*1.3);
  flameShape(cx,base,w*1.15,hh,t,1); g.fillStyle='#F2542D'; g.fill(); g.strokeStyle='#7A2410'; g.lineWidth=3.5; g.stroke();
  flameShape(cx,base,w*1.15,hh,t+0.7,0.74); g.fillStyle='#FF9F1C'; g.fill();
  flameShape(cx,base,w*1.15,hh,t+1.9,0.5); g.fillStyle='#FFD23F'; g.fill();
  flameShape(cx,base,w*1.15,hh,t+2.6,0.27); g.fillStyle='#FFF6C9'; g.fill();
  for(let i=0;i<4;i++){ const p=((t*0.9+i*0.27)%1), ex=cx+Math.sin(i*2.3+t*3)*w*0.6, ey=base-hh*(0.5+p*0.75); g.globalAlpha=1-p; g.fillStyle=i%2?'#FFD23F':'#FF9F1C'; g.beginPath(); g.arc(ex,ey,3.2*(1-p)+1,0,7); g.fill(); g.strokeStyle='#7A2410'; g.lineWidth=1.2; g.stroke(); } g.globalAlpha=1; g.restore(); }
function fissure(cx,base,w,hot){ g.save(); g.lineJoin='round'; g.lineCap='round'; const hw=w*0.5+22;
  if(hot>0){ const gl=g.createRadialGradient(cx,base,2,cx,base,hw*1.2); gl.addColorStop(0,`rgba(255,179,71,${0.55*hot})`); gl.addColorStop(1,'rgba(255,122,60,0)'); g.fillStyle=gl; g.beginPath(); g.ellipse(cx,base,hw*1.2,26,0,0,7); g.fill(); }
  const pts=[[-1,0],[-0.72,-5],[-0.45,-9],[-0.15,-6],[0.2,-10],[0.5,-7],[0.78,-4],[1,0],[0.74,6],[0.42,9],[0.1,6],[-0.2,10],[-0.55,7],[-0.8,5]];
  g.beginPath(); pts.forEach(([px,py],i)=>{ const X=cx+px*hw, Y=base+py; i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.closePath(); g.fillStyle='#1c0c12'; g.fill(); g.strokeStyle='#3a1a1a'; g.lineWidth=3; g.stroke();
  g.beginPath(); pts.forEach(([px,py],i)=>{ const X=cx+px*hw*0.72, Y=base+py*0.5; i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.closePath(); g.fillStyle=hot>0?'#FF9F1C':'#8a3a1c'; g.fill(); if(hot>0.5){ g.beginPath(); g.ellipse(cx,base,hw*0.42,2.5,0,0,7); g.fillStyle='#FFF6C9'; g.fill(); }
  g.strokeStyle=hot>0?'#FF9F1C':'#5a2a1a'; g.lineWidth=2.5; for(const [a,b2,c,d] of [[-1,0,-1.45,-3],[-1.45,-3,-1.7,2],[1,0,1.4,3],[1.4,3,1.75,-2],[-0.6,7,-0.8,14],[0.5,8,0.7,15]]){ g.beginPath(); g.moveTo(cx+a*hw,base+b2); g.lineTo(cx+c*hw,base+d); g.stroke(); }
  g.restore(); }
function drawHazard(z){ const x=z.x-cam.x, y=z.y-cam.y; if(x>W+60||x+z.w<-60) return;
  if(z.kind==='lava' && ok(IMG.volcan_lava)){ const im=IMG.volcan_lava, pw=im.width, ph=im.height, bob=Math.sin(gt*2.2+z.x*0.01)*3, dr=Math.sin(gt*0.6)*14;
    g.save(); g.beginPath(); g.rect(x,y-40,z.w,z.h+40); g.clip(); g.fillStyle='#4A1410'; g.fillRect(x,y+ph-60,z.w,Math.max(0,z.h-ph+60));
    const s0=Math.floor((cam.x-z.x-dr)/pw)*pw+z.x+dr-cam.x; for(let tx=s0; tx<x+z.w && tx<W; tx+=pw){ if(tx+pw<x) continue; g.drawImage(im,Math.round(tx),Math.round(y-22+bob),pw+1,ph); }
    const gl=g.createLinearGradient(0,y-30,0,y+40); gl.addColorStop(0,'#FFD16600'); gl.addColorStop(0.6,'#FFB84D'+(Math.round(40+Math.sin(gt*3)*18)).toString(16).padStart(2,'0')); gl.addColorStop(1,'#FFB84D00'); g.fillStyle=gl; g.fillRect(x,y-30,z.w,70); g.restore();
    /* Brasa: resplandor, lenguas de fuego y ascuas que suben desde la superficie */
    { const x0=Math.max(x,-60), x1=Math.min(x+z.w,W+60); if(x1>x0 && y<H+80 && y>-200){ g.save(); g.globalCompositeOperation='lighter';
        const hg=g.createLinearGradient(0,y-150,0,y+10); hg.addColorStop(0,'#FF5A1E00'); hg.addColorStop(0.7,'#FF6A1E3a'); hg.addColorStop(1,'#FFC24D88'); g.fillStyle=hg; g.fillRect(x0,y-150,x1-x0,160);
        const k0=Math.floor((x0+cam.x)/38), k1=Math.ceil((x1+cam.x)/38);
        for(let k=k0;k<=k1;k++){ const fx=k*38-cam.x+Math.sin(k*12.9)*9, r1=Math.abs(Math.sin(k*78.233)), fh=(20+r1*38)*(0.7+0.3*Math.sin(gt*(5+r1*4)+k*1.7))+bob, sw=Math.sin(gt*3.1+k)*9, fw=24+r1*14;
          const fg=g.createLinearGradient(0,y-fh,0,y+6); fg.addColorStop(0,'#FF3D0000'); fg.addColorStop(0.5,'#FF6A1E55'); fg.addColorStop(1,'#FFC85A88'); g.fillStyle=fg;
          g.beginPath(); g.moveTo(fx-fw,y+6); g.quadraticCurveTo(fx-fw*0.9+sw*0.3,y-fh*0.45,fx+sw,y-fh); g.quadraticCurveTo(fx+fw*0.9+sw*0.3,y-fh*0.45,fx+fw,y+6); g.closePath(); g.fill(); }
        for(let k=k0*2;k<=k1*2;k++){ const r1=Math.abs(Math.sin(k*91.7)), r2=Math.abs(Math.sin(k*37.3)), ph=(gt*(0.35+r1*0.4)+r2)%1, ex=k*19-cam.x+Math.sin(gt*2+k)*10*ph, ey=y-8-ph*(90+r2*90); g.globalAlpha=(1-ph)*0.9; g.fillStyle=r1>0.5?'#FFD24D':'#FF8A2E'; g.beginPath(); g.arc(ex,ey,1.6+r1*2.2*(1-ph),0,7); g.fill(); }
        g.restore(); } }
    return; }
  if(z.kind==='lava'){ const gr=g.createLinearGradient(0,y,0,y+Math.min(z.h,400)); gr.addColorStop(0,'#FFD166'); gr.addColorStop(0.12,'#FF9F43'); gr.addColorStop(0.5,'#E8452C'); gr.addColorStop(1,'#7a1420'); g.fillStyle=gr; g.beginPath(); g.moveTo(x,y+z.h); g.lineTo(x,y+8); for(let i=0;i<=z.w;i+=16) g.lineTo(x+i,y+8+Math.sin((z.x+i)*0.05+gt*3)*5+Math.sin((z.x+i)*0.021-gt*2)*4); g.lineTo(x+z.w,y+z.h); g.fill();
    g.fillStyle='#FFF6C9aa'; for(let i=0;i<z.w;i+=90){ const bx=x+i+((i*37)%50), by=y+26+((i*53)%60)+Math.sin(gt*2+i)*4; g.beginPath(); g.ellipse(bx,by,10+((i*7)%8),4,0,0,7); g.fill(); }
    const gl=g.createLinearGradient(0,y-90,0,y+10); gl.addColorStop(0,'#FF9F4300'); gl.addColorStop(1,'#FF9F4355'); g.fillStyle=gl; g.fillRect(x,y-90,z.w,100); }
  else if(z.kind==='jet'){ const base=y+z.h; const vim=worldArt('vent'); const c=(z.t+(z.ph||0))%(z.per||3), gk=z.on?Math.min(1,c/0.16)*Math.min(1,((z.dur||1.1)-c)/0.14+0.15):0; if(!vim) fissure(x+z.w/2,base+2,z.w,z.on?1:(z.warn?0.7:0)); if(z.on) flame(x,base-z.h*gk,z.w,z.h*gk,gt+z.x); else if(z.warn){ flame(x+z.w*0.25,base-30-Math.sin(gt*22)*6,z.w*0.5,30+Math.sin(gt*22)*6,gt+z.x); }
    if(vim){ const w=z.w+30,h=vim.naturalHeight*w/vim.naturalWidth; g.drawImage(vim,x-15,base-h*0.55,w,h); } }
  else if(z.kind==='drop'){ if(z.st===3) return; const dx=z.st===1?Math.sin(gt*80)*3:0; const im=worldArt('drop'); if(im){ const ex=L.world==='gruta'?46:16, w=z.w+ex,h=im.naturalHeight*w/im.naturalWidth; g.drawImage(im,x-ex/2+dx,y-6,w,h); } else { const ice=!!L.ice, X=x+dx, cw=z.w, ch=z.h, sd=(Math.round(z.x)%7)/7; const cols=ice?['#F4FCFF','#BFE9FF','#6FB6E8','#3d6f9e']:['#F1E8FF','#C9B2FF','#8E6FE0','#4a3a8a'];
      g.save(); g.lineJoin='round';
      const spike=(ox,w,h)=>{ const gr=g.createLinearGradient(X+ox,0,X+ox+w,0); gr.addColorStop(0,cols[1]); gr.addColorStop(0.45,cols[0]); gr.addColorStop(1,cols[2]); g.beginPath(); g.moveTo(X+ox-3,y-2); g.lineTo(X+ox+w+3,y-2); g.quadraticCurveTo(X+ox+w*0.78,y+h*0.45,X+ox+w*(0.5+sd*0.12),y+h); g.quadraticCurveTo(X+ox+w*0.2,y+h*0.5,X+ox-3,y-2); g.closePath(); g.fillStyle=gr; g.fill(); g.strokeStyle=cols[3]; g.lineWidth=3; g.stroke();
        g.fillStyle=cols[2]; g.globalAlpha=0.55; g.beginPath(); g.moveTo(X+ox+w*0.62,y+2); g.lineTo(X+ox+w+1,y+2); g.quadraticCurveTo(X+ox+w*0.76,y+h*0.45,X+ox+w*(0.5+sd*0.12),y+h-4); g.closePath(); g.fill(); g.globalAlpha=1;
        g.strokeStyle='#ffffffdd'; g.lineWidth=2.5; g.lineCap='round'; g.beginPath(); g.moveTo(X+ox+w*0.26,y+6); g.quadraticCurveTo(X+ox+w*0.3,y+h*0.4,X+ox+w*0.44,y+h*0.7); g.stroke(); };
      spike(-cw*0.42,cw*0.5,ch*0.5); spike(cw*0.86,cw*0.46,ch*0.42); spike(0,cw,ch);
      g.fillStyle=ice?'#FFFFFF':cols[0]; g.strokeStyle=cols[3]; g.lineWidth=3; g.beginPath(); g.moveTo(X-cw*0.6,y+3); g.quadraticCurveTo(X-cw*0.5,y-9,X-cw*0.1,y-7); g.quadraticCurveTo(X+cw*0.5,y-13,X+cw*1.05,y-7); g.quadraticCurveTo(X+cw*1.5,y-8,X+cw*1.5,y+3); g.quadraticCurveTo(X+cw*0.5,y+8,X-cw*0.6,y+3); g.fill(); g.stroke();
      const tw=0.5+0.5*Math.sin(gt*3+z.x); g.fillStyle='#fff'; g.globalAlpha=tw; g.beginPath(); const sx2=X+cw*0.3, sy2=y+ch*0.22; g.moveTo(sx2,sy2-6); g.lineTo(sx2+2,sy2-2); g.lineTo(sx2+6,sy2); g.lineTo(sx2+2,sy2+2); g.lineTo(sx2,sy2+6); g.lineTo(sx2-2,sy2+2); g.lineTo(sx2-6,sy2); g.lineTo(sx2-2,sy2-2); g.fill(); g.globalAlpha=1;
      if(z.st===1){ const dp=(gt*3)%1; g.fillStyle=cols[1]; g.beginPath(); g.arc(X+cw/2,y+ch+dp*26,3,0,7); g.fill(); }
      g.restore(); } }
  else if(z.kind==='crusher'){ const im=worldArt('crusher'); g.fillStyle='#3a3c48'; g.fillRect(x+z.w/2-8,z.y0-cam.y-600,16,600+(z.y-z.y0)); if(im){ g.drawImage(im,x-6,y-6,z.w+12,z.h+12); } else { g.fillStyle='#8f93a3'; rr(x,y,z.w,z.h,10); g.fill(); g.strokeStyle=C.ink; g.lineWidth=4; rr(x,y,z.w,z.h,10); g.stroke(); g.fillStyle=C.ink; const ey=y+z.h*0.45; g.fillRect(x+z.w*0.2,ey,z.w*0.2,5); g.fillRect(x+z.w*0.6,ey,z.w*0.2,5); g.fillRect(x+z.w*0.35,ey+18,z.w*0.3,5); g.fillStyle='#55586a'; for(let i=6;i<z.w-6;i+=18){ g.beginPath(); g.moveTo(x+i,y+z.h); g.lineTo(x+i+9,y+z.h+14); g.lineTo(x+i+18,y+z.h); g.fill(); } } if(z.warn) hintBubble(x+z.w/2,y+z.h+30); }
  else if(z.kind==='low'){ const im=worldArt('drop'); if(im){ const h=z.h+10, w=im.naturalWidth*h/im.naturalHeight; for(let xx=x-4;xx<x+z.w;xx+=w*0.8) g.drawImage(im,xx,y-6,w,h); } else { g.fillStyle='#8d7bd6'; for(let i=0;i<z.w;i+=30){ g.beginPath(); g.moveTo(x+i,y); g.lineTo(x+i+30,y); g.lineTo(x+i+15,y+z.h); g.fill(); } } }
  else if(z.kind==='spike'){ const im=worldArt('spikes')||IMG.thorns; if(ok(im)){ g.save(); g.beginPath(); g.rect(x-4,y-8,z.w+8,z.h+16); g.clip(); if(z.rot){ g.translate(x+z.w/2,y+z.h/2); g.rotate(z.rot); g.translate(-(x+z.w/2),-(y+z.h/2)); } const hh=z.rot&&Math.abs(Math.sin(z.rot))>0.5?z.w+20:z.h+20, w=im.naturalWidth*hh/im.naturalHeight; const span=z.rot&&Math.abs(Math.sin(z.rot))>0.5?z.h:z.w; const ox=x+z.w/2-span/2, oyy=y+z.h/2-hh/2+4; if(im!==IMG.thorns){ const n=Math.max(1,Math.round(span/w)), dw=span/n; for(let i=0;i<n;i++) g.drawImage(im,ox+i*dw,oyy,dw,hh); } else for(let xx=ox-6;xx<ox+span+6;xx+=w*0.8) g.drawImage(im,xx,oyy,w,hh); g.restore(); } }
}
function drawExtrasBack(){ if(!L.movers) return;
  if(L.drawBack) L.drawBack();
  for(const z of L.zones){ const x=z.x-cam.x, y=z.y-cam.y; if(x>W+80||x+z.w<-80) continue;
    if(z.kind==='air'){ const im=worldArt('vent'); if(im){ const w=z.w+40,h=im.naturalHeight*w/im.naturalWidth; g.drawImage(im,x-20,y+z.h-h+8,w,h); } else { g.fillStyle='#f3c7a8'; g.beginPath(); g.ellipse(x+z.w/2,y+z.h-6,z.w/2+8,14,0,Math.PI,0); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; g.stroke(); }
      for(let i=0;i<7;i++){ const t=((gt*0.7+i/7)%1); const bx=x+z.w/2+Math.sin(i*2.3+gt*2)*14, by=y+z.h-20-t*250; g.globalAlpha=1-t; g.strokeStyle='#E8FBFF'; g.lineWidth=2; g.fillStyle='#BFEFFF55'; g.beginPath(); g.arc(bx,by,5+((i*3)%6),0,7); g.fill(); g.stroke(); } g.globalAlpha=1; }
    else if(z.kind==='current'){ g.strokeStyle='#ffffff55'; g.lineWidth=3; g.lineCap='round'; const n=Math.ceil(z.w*z.h/16000); const ang=Math.atan2(z.fy||0,z.fx||0); const sp=Math.hypot(z.fx||0,z.fy||0);
      for(let i=0;i<n;i++){ const hsh=(i*0.618)%1, h2=(i*0.377)%1; const t=((gt*sp/260+hsh*5)%1); const bx=x+((h2*z.w+ (z.fx||0)/sp*t*z.w)%z.w+z.w)%z.w, by=y+((hsh*z.h+(z.fy||0)/sp*t*z.h)%z.h+z.h)%z.h; g.globalAlpha=Math.sin(t*Math.PI)*0.8; g.beginPath(); g.moveTo(bx,by); g.lineTo(bx-Math.cos(ang)*34,by-Math.sin(ang)*34); g.stroke(); } g.globalAlpha=1; g.lineCap='butt'; }
    else if(z.kind==='wind'){ const k=z.k||0, dir=z.fx>0?1:-1;
      if(k>0.03){ g.save(); g.lineCap='round'; const n=34, span=z.w+520; for(let i=0;i<n;i++){ const hsh=(i*0.618)%1, h2=(i*0.377)%1, t=((gt*(0.9+h2*0.6)+hsh*3)%1); const lx=dir>0? x-260+t*span : x+z.w+260-t*span, ly=y+30+hsh*(z.h-60), len=90+h2*120, edge=Math.sin(t*Math.PI);
          g.globalAlpha=k*edge*0.9; g.strokeStyle='#ffffff'; g.lineWidth=3+h2*3; g.beginPath(); g.moveTo(lx,ly); g.bezierCurveTo(lx-dir*len*0.3,ly-10*Math.sin(gt*3+i), lx-dir*len*0.7,ly+12*Math.cos(gt*2+i), lx-dir*len,ly+Math.sin(i)*8); g.stroke();
          if(i%3===0){ g.lineWidth=2.5; g.beginPath(); g.arc(lx+dir*6,ly-12,12,dir>0?Math.PI*0.5:Math.PI*0.5,dir>0?Math.PI*1.9:-Math.PI*0.9,dir<0); g.stroke(); } }
        g.restore(); g.globalAlpha=1; }
      if(z.warn){ g.globalAlpha=0.5+0.4*Math.sin(gt*20); outlined(z.fx>0?'» » »':'« « «',x+z.w/2,y+z.h/2,36,'#fff','#4a7fb5','center',6); g.globalAlpha=1; } } }
  for(const m of L.movers) drawPlatLike(m,'mover'); for(const c of L.crumbles) drawPlatLike(c,'crumble'); for(const b of L.blinks) drawPlatLike(b,'blink');
  for(const z of L.hazards) if(z.kind!=='lava') drawHazard(z);
  /* luciérnagas: un grupito de lucecitas (la imagen pintada de Chispa, en pequeño y verdosa) que revolotea; dormidas van apagadas y lentas */
  for(const l of L.lights){ const x=l.x-cam.x, y=l.y-cam.y; if(x<-200||x>W+200) continue; const sp=l.on?1:0.35;
    if(l.on){ const gl=g.createRadialGradient(x,y,4,x,y,90); gl.addColorStop(0,'#F4FFC0bb'); gl.addColorStop(1,'#C8FF6A00'); g.fillStyle=gl; g.beginPath(); g.arc(x,y,90,0,7); g.fill(); }
    for(let k=0;k<5;k++){ const a=l.t*sp*(1.1+k*0.23)+k*1.9, rx=(k?24+k*7:8), ry=(k?16+k*4:6); const fx=x+Math.cos(a)*rx, fy=y+Math.sin(a*1.3+k)*ry, sc=(k?0.4:0.62)*(1+Math.sin(l.t*5+k)*0.08);
      g.save(); g.filter=l.on?'hue-rotate(38deg) saturate(1.2) brightness(1.1)':'hue-rotate(38deg) saturate(0.45) brightness(0.5)'; g.globalAlpha=l.on?1:0.85; drawChispa(fx,fy,sc); g.restore(); } }
}
function drawPlayerExtra(){ if(!L.movers) return; if(L.cart && P.cartOn) drawCart(P.x+P.w/2-cam.x,P.y+P.h-cam.y); }
function drawExtrasFront(){ if(!L.movers) return;
  for(const z of L.hazards) if(z.kind==='lava') drawHazard(z);
  if(L.rise) L.rise.draw();
  if(L.drawFront) L.drawFront();
}
// velos a pantalla completa (agua, oscuridad)
let darkCv=null;
function drawOverlay(){ if(!L||!L.movers) return;
  if(L.waterY!==undefined){ const sy=L.waterY-cam.y; if(sy<H){ const y0=Math.max(0,sy); const gr=g.createLinearGradient(0,y0,0,H); gr.addColorStop(0,'#2bb5d81c'); gr.addColorStop(1,'#06305a55'); g.fillStyle=gr; g.fillRect(0,y0,W,H-y0);
      g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<5;i++){ const bx=((i*310-cam.x*0.25+Math.sin(gt*0.4+i)*60)%1600+1600)%1600-160; const a=0.05+0.03*Math.sin(gt*0.8+i*2); g.fillStyle=`rgba(190,240,255,${a})`; g.beginPath(); g.moveTo(bx,y0); g.lineTo(bx+70,y0); g.lineTo(bx-120,H); g.lineTo(bx-300,H); g.fill(); } g.restore();
      if(sy>-10){ g.strokeStyle='#E8FBFFcc'; g.lineWidth=4; g.beginPath(); for(let x=0;x<=W;x+=16){ const yy=sy+Math.sin((x+cam.x)*0.03+gt*2.2)*4; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); } } }
  if(L.dark){ if(!darkCv){ darkCv=document.createElement('canvas'); darkCv.width=W/2; darkCv.height=H/2; } const d=darkCv.getContext('2d'); d.globalCompositeOperation='source-over'; d.clearRect(0,0,W/2,H/2); d.fillStyle=`rgba(4,3,12,${Math.min(0.985,L.dark+0.15*(L.fear||0))})`; d.fillRect(0,0,W/2,H/2); d.globalCompositeOperation='destination-out';
    const hole=(x,y,r)=>{ const gr=d.createRadialGradient(x/2,y/2,r*0.12,x/2,y/2,r/2); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); d.fillStyle=gr; d.beginPath(); d.arc(x/2,y/2,r/2,0,7); d.fill(); };
    hole(P.x+P.w/2-cam.x,P.y+P.h/2-cam.y,(L.lightR||230)*(pw('light')?1.5:1)*(1-0.58*(L.fear||0))+Math.sin(gt*5)*6); if(L.sw) for(const w of L.sw) hole(w.tx-cam.x,w.ty-cam.y,170);
    for(const l of L.lights) if(l.on) hole(l.x-cam.x,l.y-cam.y,l.r*2);
    if(L.fire) for(const f of L.fire) hole(f.x-cam.x,f.y-cam.y,160);
    if(L.boss && L.boss.state!=='sleep') hole(L.boss.lx!==undefined?L.boss.lx-cam.x:W/2,L.boss.ly!==undefined?L.boss.ly-cam.y:H/2,L.boss.lr||900);
    if(L.cart && P.cartOn) hole(P.x+160-cam.x,P.y-cam.y,420);
    g.drawImage(darkCv,0,0,W,H); }
  if(L.overlay) L.overlay();
}
function drawHudExtra(ox){ if(!L.movers) return;
  if(L.waterY!==undefined && (P.swim || P.air<AIRMAX-0.1)){ const x=40-25, y=86, w=3*54-8, k=clamp(P.air/AIRMAX,0,1); const low=P.air<6 && Math.floor(gt*6)%2;
    g.fillStyle='#0b2a45cc'; rr(x,y,w,20,10); g.fill(); g.fillStyle=low?'#FF7A7F':'#7FE3FF'; rr(x+3,y+3,Math.max(14,(w-6)*k),14,7); g.fill(); g.strokeStyle='#FFF6DE'; g.lineWidth=2.5; rr(x,y,w,20,10); g.stroke();
    g.fillStyle='#E8FBFF'; g.beginPath(); g.arc(x+12,y+10,4,0,7); g.arc(x+22,y+7,2.5,0,7); g.fill(); outlined('Aire',x+w+10,y+11,15,'#FFF6DE','#3B2416','left',4); }
  if(L.hud) L.hud(ox);
}

// ---------------- jefes (armazón común) ----------------
const BOSS = {};
function bossIcon(){ return IMG['b_'+L.boss.kind+'_atk']; }
function mkBoss(kind,x,y,aL,aR,ext){ return Object.assign({kind,x,y,x0:x,y0:y,arenaL:aL,arenaR:aR,hp:2,phase:1,state:'sleep',t:0,armor:true,stun:0,vine:null,seeds:[],shots:[],dead:false,hitT:0,face:-1,at:0}, ext); }
function updateBoss2(dt){
  const b=L.boss, K=BOSS[b.kind]; b.at+=dt;
  if(b.dead){ b.t+=dt; if(!b.outro && b.t>1.6 && scene==='play' && K.outro){ b.outro=true; dialog={i:0,lines:K.outro}; scene='dialog'; } return; }
  if(b.hitT>0) b.hitT-=dt;
  if(b.state==='sleep'){ if(P.x>b.arenaL+120){ b.state='intro'; b.t=2.4; letterbox=1; Sfx.music(L.bossMusic||'boss'); Sfx.play('boss'); addShake(18); L.cp={x:b.arenaL+90,y:(b.cpY===undefined?L.ground-60:b.cpY)};
      banner={title:b.name.toUpperCase(),sub:b.sub,t:2.4}; dialog={i:0,lines:K.intro,done:()=>{}}; scene='dialog'; } return; }
  b.t-=dt; const speed = b.phase===3?1.4:(b.phase===2?1.2:1);
  if(b.state==='intro'){ if(b.t<=0){ b.state='idle'; b.t=1; letterbox=0; bossFirstQ(b,b.q[0][0]); } return; }
  const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  // proyectiles del jefe
  for(let i=b.shots.length-1;i>=0;i--){ const s=b.shots[i]; s.t+=dt; s.vy+=(s.g||0)*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; let dead=s.t>(s.life||5);
    if(s.floor!==undefined && s.y>s.floor){ if(s.b>0){ s.y=s.floor; s.vy=-Math.abs(s.vy)*0.6; s.b--; } else dead=true; }
    if(s.land && s.y>=s.land){ dead=true; if(s.onLand) s.onLand(s); }
    if(!dead && Math.hypot(s.x-(P.x+P.w/2),s.y-(P.y+P.h/2))<(s.r||16)+16){ if(P.rolling>0 || P.spin>0){ burst(s.x,s.y,8,C.cream,200); } else hurtPlayer(s.x,'boss'); dead=true; }
    if(L.fire) for(const f of L.fire) if(Math.hypot(f.x-s.x,f.y-s.y)<30){ dead=true; f.t=9; }
    if(dead){ burst(s.x,s.y,6,s.col||'#9C4DCC',140); b.shots.splice(i,1); } }
  if(b.state==='stun'){ if(K.stun) K.stun(b,dt); if(b.t<=0){ b.phase++; b.hp=2; b.armor=true; b.state='idle'; b.t=1.2; openQuestion(b.q[b.phase-2],{type:'boss'}); } return; }
  K.think(b,dt,speed,pb);
  if(b.dead||b.state==='stun') return;
  const wk=K.weak(b);
  if(wk && b.hitT<=0 && ov(pb,wk)){ const stomp=P.vy>0 && P.y+P.h<wk.y+wk.h*0.75, dash=P.rolling>0||P.spin>0||P.pound;
    if((K.hit!=='dash' && stomp) || dash){ if(stomp||P.pound){ P.vy=-760; P.pound=false; } else if(P.swim){ P.rolling=0; P.vx=-P.vx*0.6; P.vy=-P.vy*0.6; }
      b.hitT=0.7; b.hp--; Sfx.play('stomp'); addShake(12); burst(wk.x+wk.w/2,wk.y+wk.h/2,30,'#FF7BD5',320); floatText(wk.x+wk.w/2,wk.y-30,b.armor?'¡Golpe!':'¡Golpe de idea!',C.sun); if(K.onHit) K.onHit(b);
      if(b.hp<=0){ b.shots=[]; if(K.clear) K.clear(b); bossPhaseEnd(); return; } } }
  const body=K.body?K.body(b):null; if(body && b.hitT<=0 && ov(pb,body)) hurtPlayer(body.x+body.w/2,'boss');
}
function drawBossBar(b){ if(b.state==='sleep'||b.dead) return; const K=BOSS[b.kind]; bossBar(b,b.name,K.barCol||'#B04ACB', (b.asked? (b.armor?'Armadura agrietada: faltan 2 golpes. ':'¡Sin armadura! Un golpe basta. ') : '')+K.tip, IMG['b_'+b.kind+'_atk']||IMG['b_'+b.kind]); }
function bossSprite(b,mood,x,y,h,flip,sx=1,sy=1,rot=0){ if(!mood && !b.dead && b.kind!=='castillo') mood='atk'; const im=IMG['b_'+b.kind+(mood?'_'+mood:'')]; g.save(); if(b.hitT>0.45) g.filter='brightness(1.8)'; else if(mood!=='happy' && b.gray!==false && !ok(IMG['b_'+b.kind+'_happy'])) {} const r=spr(ok(im)?im:IMG['b_'+b.kind],x,y,h,flip,sx,sy,rot); g.restore(); return r; }
function drawBoss2(){ const b=L.boss, K=BOSS[b.kind]; const x=b.x-cam.x, y=b.y-cam.y; if(x<-700||x>W+700) return;
  if(b.dead){ if(b.t>7) return; if(b.t>6) g.globalAlpha=clamp(7-b.t,0,1); }
  K.draw(b,x,y); g.globalAlpha=1;
  for(const s of b.shots){ const sx=s.x-cam.x, sy=s.y-cam.y; if(K.drawShot) K.drawShot(s,sx,sy); else { g.fillStyle=s.col||'#9C4DCC'; g.beginPath(); g.arc(sx,sy,s.r||14,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.5; g.stroke(); } }
  if(b.state==='stun'){ const hx=K.head?K.head(b):{x:b.x,y:b.y-200}; for(let i=0;i<3;i++){ const a2=gt*4+i*2.1; drawStar(hx.x-cam.x+Math.cos(a2)*70,hx.y-cam.y+Math.sin(a2)*16,9); } }
  g.save(); g.setTransform(RS,0,0,RS,0,0); drawBossBar(b); g.restore();
}

// ---------------- historia: entrada a cada mundo ----------------
const WORLD_INTRO = {
  bosque:[{who:'chispa',t:'Bosque Brote. Aquí escondió el Sr. Aburrido el Orbe de la Curiosidad. ¡A por él!'}],
  lago:[{who:'chispa',t:'El Lago Espejo. El Orbe de la Imaginación está en lo más hondo, con Farolón, el pez linterna.'},{who:'chispa',t:'Bajo el agua nadas con las flechas. ESPACIO te impulsa y la tecla R es tu torpedo. ¡Y vigila el aire!'}],
  volcan:[{who:'chispa',t:'El Volcán de Brasa. Magmo guarda el Orbe del Valor en el cráter.'},{who:'chispa',t:'La lava quema, pero también te lanza hacia arriba. Y ojo con las rocas que se deshacen.'}],
  cumbre:[{who:'chispa',t:'La Cumbre Helada. Arriba del todo, Ventisco el yeti duerme abrazado al Orbe de la Constancia.'},{who:'chispa',t:'El hielo resbala y el viento empuja. Agáchate con ↓ cuando sople fuerte.'}],
  gruta:[{who:'chispa',t:'La Gruta de Cristal. Don Topo ha apagado todas las luces para esconder el Orbe del Ingenio.'},{who:'chispa',t:'Yo te alumbro un poco. Toca las luciérnagas dormidas para despertarlas.'}],
  castillo:[{who:'chispa',t:'El Castillo Gris. Aquí vive el Sr. Aburrido. Lleva tantos años sin jugar que ya no recuerda cómo se hace.'},{who:'chispa',t:'Llevas contigo los cinco orbes. Vamos a devolverle la risa.'}],
};
function worldIntro(id){ const key='intro_'+id; if(save[key]||id==='bosque'&&save.orbs.bosque) return; const lines=WORLD_INTRO[id]; if(!lines) return; save[key]=true; persist(); dialog={i:0,lines,done:()=>{}}; scene='dialog'; }

// ---------------- plaza: puerta del Castillo Gris ----------------
const GATE = {x:927, w:90};
function castleOpen(){ if(window.NILO_PRUEBA) return true; return ['bosque','lago','volcan','cumbre','gruta'].every(k=>save.orbs[k]); }
function hubExtra(dt){ const near=false; L.gateNear=false;
  if(scene==='play' && (pressed.story || hit(STORYBTN.x,STORYBTN.y,STORYBTN.w,STORYBTN.h))){ Sfx.play('select'); openStory('play'); return true; }
  if(castleOpen() && !save.seenGate && scene==='play'){ save.seenGate=true; persist(); dialog={i:0,lines:[{who:'vera',t:'¡Los cinco orbes! Llévalos a la Sala de los Orbes: cada guardián de piedra espera el suyo.'},{who:'vera',t:'El Sr. Aburrido no es malo. Solo ha olvidado jugar. Enséñale tú.'}],done:()=>{}}; scene='dialog'; return true; }
  if(typeof startMercado==='function' && P.x+P.w>=W-10 && keys.right && scene==='play'){ Sfx.play('select'); startMercado(); return true; }
  if(near) for(const p of L.portals) p.near=false;
  return false; }
function drawHubExtra(){ const x=GATE.x-cam.x, open=castleOpen(), by=L.ground-cam.y, cx=1000-cam.x, cy=by-352+Math.sin(gt*1.2)*4;
  // entrada a la Sala de los Orbes: puerta de piedra al fondo y poste con flecha al Castillo Gris
  if(typeof merPost==='function'){ g.save(); g.translate(1178-cam.x,by-56); g.scale(0.86,0.86); g.fillStyle='rgba(20,14,10,0.3)'; g.beginPath(); g.ellipse(0,2,30,7,0,0,7); g.fill(); merPost(0,0,'Mercado',1); g.restore(); if(P.x>980) L._hint=[1140,by-214,'Sigue hacia la derecha  ▶']; }
  if(L._hint){ hint(L._hint[0],L._hint[1],L._hint[2]); L._hint=null; }
  if(L.gateNear) hint(x,by+32,'↑ o tecla E: Sala de los Orbes'); }
function cloudShape(x,y,s){ g.beginPath(); g.arc(x-40*s,y,30*s,0,7); g.arc(x,y-16*s,40*s,0,7); g.arc(x+42*s,y,30*s,0,7); g.arc(x,y+8*s,34*s,0,7); g.fill(); }

// ---------------- final ----------------
let ending=null;
function startEnding(){ save.ended=true; persist(); ending={t:0,i:0}; scene='ending'; Sfx.music('win'); }
const ENDING=[
  {who:'aburrido',t:'Ja... ja, ja... ¿Qué es esto que me hace cosquillas en la tripa? ¡Si me estoy riendo!'},
  {who:'aburrido',t:'Se me había olvidado. Jugar no es perder el tiempo: es la mejor manera de aprender.'},
  {who:'chispa',t:'Curiosidad, Imaginación, Valor, Constancia e Ingenio. Con los cinco orbes juntos nace el sexto: la Alegría.'},
  {who:'vera',t:'El color ha vuelto a la plaza, Nilo. Y el Sr. Aburrido quiere cambiarse el nombre: ahora es el Sr. Divertido.'},
  {who:'chispa',t:'Gracias por jugar. Recuerda: cuando una clase se vuelva gris, ya sabes qué orbes hay que ir a buscar.'},
];
function updateEnding(dt){ ending.t+=dt; if(ending.t>0.5 && (pressed.act||pressed.jump||click)){ Sfx.play('select'); ending.i++; ending.t=0; if(ending.i>ENDING.length){ ending=null; scene='results'; startFinale(); } } }
function drawEnding(){ const k=clamp((ending.i+ending.t)/2,0,1);
  if(ok(IMG.plaza)){ g.filter=`grayscale(${(1-k).toFixed(2)})`; g.drawImage(IMG.plaza,0,0,W,H); g.filter='none'; } else { g.fillStyle='#1F1B5C'; g.fillRect(0,0,W,H); }
  for(let i=0;i<50;i++){ g.fillStyle=['#FFC93C','#5BD6A0','#FF5A5F','#3DA9FC','#B48CFF'][i%5]; g.globalAlpha=k; g.fillRect((i*137+gt*60)%W,(i*71+gt*(80+i*3))%H,8,14); } g.globalAlpha=1;
  const G=ending.i<ENDING.length?456:600;   /* mientras hablan, todos quedan por encima del cuadro de diálogo */
  spr((ok(IMG.nilo_win)?IMG.nilo_win:IMG.nilo_idle),520,G+Math.abs(Math.sin(gt*5))*-26,140); drawVera(380,G-Math.abs(Math.sin(gt*5+1))*14,150,'happy'); drawBombo(900,G-Math.abs(Math.sin(gt*5+2))*14,165,'happy');
  if(k>0.5 && ok(IMG.b_castillo_happy)) spr(IMG.b_castillo_happy,720,G-30+Math.abs(Math.sin(gt*6))*-18,210); else { g.save(); if(k>0.5) g.filter=`hue-rotate(${Math.round(gt*40)%360}deg) saturate(${1+k})`; drawAburrido(720,G-150,0.9); g.restore(); }
  const ORB=['#7BD88F','#3DA9FC','#FF9F43','#DDF3FF','#B48CFF']; for(let i=0;i<5;i++){ const a=gt*1.2+i*Math.PI*2/5; const ox=640+Math.cos(a)*170, oy=210+Math.sin(a)*60; const gl=g.createRadialGradient(ox,oy,3,ox,oy,40); gl.addColorStop(0,'#fff'); gl.addColorStop(0.4,ORB[i]); gl.addColorStop(1,ORB[i]+'00'); g.fillStyle=gl; g.beginPath(); g.arc(ox,oy,40,0,7); g.fill(); }
  /* la fiesta completa: Chispa, los vecinos y todas las chispitas liberadas */
  if(ok(IMG.chispa)) spr(IMG.chispa,610+Math.cos(gt*1.7)*40,G-190+Math.sin(gt*2.6)*16,84);
  if(ok(IMG.raton_happy)) spr(IMG.raton_happy,250,G-Math.abs(Math.sin(gt*5+3))*14,120); if(ok(IMG.ardilla_happy)) spr(IMG.ardilla_happy,1040,G-Math.abs(Math.sin(gt*5+4))*14,108,true);
  { let n=0; if(typeof cagesOf==='function' && typeof WORLD_ORDER!=='undefined') for(const w of WORLD_ORDER) n+=cagesCount(w); n=Math.min(n,18);
    for(let i=0;i<n;i++){ const im=IMG['chispita'+(i%3)]; if(!ok(im)) continue; const a=gt*(0.9+(i%4)*0.18)+i*2.1, cx=120+((i*211)%1040), cy=150+((i*97)%190); g.globalAlpha=k; spr(im,cx+Math.cos(a)*46,cy+Math.sin(a*1.4)*30,46+(i%3)*6,Math.cos(a)<0); } g.globalAlpha=1;
    if(n>0 && ending.i<ENDING.length) outlined(n+' chispitas libres celebran contigo',W/2,44,20,'#FFF6DE',C.ink,'center',5); }
  if(ending.i<ENDING.length) drawDialogBox(ENDING[ending.i]);
  else { g.fillStyle='#120f33cc'; g.fillRect(0,0,W,H); outlined('FIN',W/2,200,120,C.sun,C.ink,'center',16); outlined('Nilo y los Cinco Portales',W/2,300,44,'#FFF6DE',C.ink,'center',9);
    text('Has devuelto el juego y el color al reino.',W/2,370,24,C.cream,'center',FONT_T); text(`Cartas del álbum: ${Object.keys(save.cards).length} de ${QUESTIONS.length}`,W/2,420,22,C.sun,'center',FONT_T);
    text('Creado por @NimoLearn · Una idea de Jero García',W/2,480,18,'#ffffffcc','center'); text('ENTER para seguir',W/2,560,20,C.cream,'center',FONT_T); } }

// ---------------- álbum por mundos ----------------
let albumPage=0, albumFlip=null;
function albumArrow(cx,cy,dir,hot){ g.save(); g.translate(cx,cy); const r=30*(hot?1.08:1); const gr=g.createRadialGradient(-8,-10,4,0,0,r); gr.addColorStop(0,'#D9A066'); gr.addColorStop(1,'#7A4E28'); g.fillStyle='#3B2416'; g.beginPath(); g.arc(0,3,r+3,0,7); g.fill(); g.fillStyle=gr; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.strokeStyle='#3B2416'; g.lineWidth=4; g.stroke(); g.strokeStyle='#F3D9A6aa'; g.lineWidth=2.5; g.beginPath(); g.arc(0,0,r-6,3.4,5.2); g.stroke();
  g.fillStyle='#4E9A3A'; g.strokeStyle='#2c5a22'; g.lineWidth=2; g.beginPath(); g.ellipse(-dir*18,-24,11,5,dir*0.7,0,7); g.fill(); g.stroke();
  g.lineJoin='round'; g.beginPath(); g.moveTo(dir*13,0); g.lineTo(-dir*8,-13); g.lineTo(-dir*8,13); g.closePath(); g.fillStyle='#FFF3CF'; g.fill(); g.strokeStyle='#3B2416'; g.lineWidth=3.5; g.stroke(); g.restore(); }
function albumTurn(d){ albumPage=(albumPage+(d>0?1:5))%6; albumFlip={t:0,dir:d}; Sfx.play('open'); }
function drawAlbumFlip(){ if(!albumFlip) return; albumFlip.t+=1/60/0.38; const k=albumFlip.t; if(k>=1){ albumFlip=null; return; } const sp=BK.x+0.5*BK.w, pw2=0.365*BK.w, y0=BK.y+0.105*BK.h, y1=BK.y+0.865*BK.h; const d=albumFlip.dir; const c=Math.cos(k*Math.PI); // 1 → -1
  const side=d>0?1:-1, ex=sp+side*c*pw2, lift=Math.sin(k*Math.PI)*34; g.save();
  g.fillStyle='rgba(40,25,10,'+(0.28*Math.sin(k*Math.PI))+')'; g.beginPath(); g.moveTo(sp,y0); g.lineTo(sp+side*c*pw2*1.06,y0-lift*0.3); g.lineTo(sp+side*c*pw2*1.06,y1+10); g.lineTo(sp,y1+6); g.fill();
  const gr=g.createLinearGradient(sp,0,ex,0); gr.addColorStop(0,'#d8c49a'); gr.addColorStop(0.5,'#FBF1D8'); gr.addColorStop(1,'#efe0bb'); g.fillStyle=gr; g.beginPath(); g.moveTo(sp,y0); g.quadraticCurveTo((sp+ex)/2,y0-lift,ex,y0-lift*0.55); g.lineTo(ex,y1-lift*0.55); g.quadraticCurveTo((sp+ex)/2,y1-lift*0.2,sp,y1); g.closePath(); g.fill(); g.strokeStyle='#8b6a43'; g.lineWidth=2.5; g.stroke();
  g.strokeStyle='#c9a46a88'; g.lineWidth=2; for(let i=1;i<5;i++){ const yy=y0+(y1-y0)*i/5-lift*0.4; g.beginPath(); g.moveTo(sp+(ex-sp)*0.18,yy); g.lineTo(sp+(ex-sp)*0.82,yy); g.stroke(); } g.restore(); }
function albumList(){ const k=WORLD_ORDER[albumPage]; return QUESTIONS.filter(q=>q.mundo===k); }
updateAlbum = function(){
  if(pressed.album||pressed.pause||pressed.spin||(click&&hit(1100,10,160,50))){ scene='play'; Sfx.play('select'); return; }
  const list=albumList(), n=list.length; let s0=albumSel, p0=albumPage;
  if(albumFlip) return; if(pressed.n1||(click&&hit(BK.x-16,BK.y+BK.h/2-45,90,90))) albumTurn(-1); if(pressed.n2||pressed.n3||(click&&hit(BK.x+BK.w-74,BK.y+BK.h/2-45,90,90))) albumTurn(1);
  if(pressed.right){ if(albumSel%2===0&&albumSel+1<n) albumSel++; else { albumTurn(1); albumSel=Math.max(0,albumSel-1); } }
  if(pressed.left){ if(albumSel%2) albumSel--; else { albumTurn(-1); albumSel=Math.min(7,albumSel+1); } }
  if(pressed.down) albumSel=Math.min(n-1,albumSel+2); if(pressed.up) albumSel=Math.max(0,albumSel-2);
  if(click) for(let i=0;i<n;i++){ const t=albumTile(i); if(hit(t.x,t.y,t.w,t.h)) albumSel=i; }
  albumSel=clamp(albumSel,0,Math.max(0,albumList().length-1));
  if(albumSel!==s0&&albumPage===p0) Sfx.play('select');
};
drawAlbum = function(){
  g.fillStyle='#120f33ee'; g.fillRect(0,0,W,H);
  if(ok(IMG.ui_book)) g.drawImage(IMG.ui_book,BK.x,BK.y,BK.w,BK.h);
  const wk=WORLD_ORDER[albumPage], WD=WORLDS[wk]; const list=albumList();
  outlined(`Álbum · ${WD.n}. ${WD.name}`,W/2,30,34,C.sun,C.ink,'center',7);
  g.fillStyle=C.ink; rr(1100,10,160,50,20); g.fill(); g.strokeStyle=C.cream; g.lineWidth=3; rr(1100,10,160,50,20); g.stroke(); text('Cerrar  ✕',1180,35,19,C.cream,'center',FONT_T);
  { const hl=ptr&&Math.abs(ptr.y-(BK.y+BK.h/2))<45; albumArrow(BK.x+30,BK.y+BK.h/2,-1,hl&&Math.abs(ptr.x-(BK.x+30))<45); albumArrow(BK.x+BK.w-30,BK.y+BK.h/2,1,hl&&Math.abs(ptr.x-(BK.x+BK.w-30))<45); }
  if(albumFlip && albumFlip.t<0.5){ drawAlbumFlip(); text(`${QUESTIONS.filter(q=>save.cards[q.id]).length} de ${QUESTIONS.length} cartas  ·  ◀ ▶ cambian de mundo  ·  Q para cerrar`,W/2,H-12,15,'#ffffffcc','center'); return; }
  const COLS=['',C.leaf,'#B48CFF',C.sun,C.sky]; const got=QUESTIONS.filter(q=>save.cards[q.id]).length;
  list.forEach((q,i)=>{ const t=albumTile(i); const has=save.cards[q.id]; const sel=i===albumSel;
    g.fillStyle=has?'#FFFDF5':'#e9dcc0'; rr(t.x,t.y,t.w,t.h,10); g.fill(); g.strokeStyle=sel?'#D9A21B':(has?'#8b6a43':'#c4b08a'); g.lineWidth=sel?5:2; rr(t.x,t.y,t.w,t.h,10); g.stroke();
    if(has){ g.fillStyle=COLS[q.tema]||C.leaf; rr(t.x+6,t.y+6,t.w-12,24,8); g.fill(); text(q.cat,t.x+t.w/2,t.y+18,12,C.ink,'center',FONT_T);
      const tl=wrapText(q.card,t.w-14,`800 15px ${FONT_T}`); tl.slice(0,3).forEach((l,k)=>text(l,t.x+t.w/2,t.y+48+k*18+(3-Math.min(3,tl.length))*9,15,'#3B2414','center',FONT_T)); }
    else { text('?',t.x+t.w/2,t.y+t.h/2-4,40,'#b39d74','center',FONT_T); text('Sin descubrir',t.x+t.w/2,t.y+t.h-14,11,'#9c8762','center'); } });
  const q=list[albumSel]; if(!q){ drawAlbumFlip(); return; } const has=save.cards[q.id], rx=ABR.x+ABR.w/2;
  if(has){ g.fillStyle=COLS[q.tema]||C.leaf; rr(ABR.x+10,ABR.y+26,ABR.w-20,32,14); g.fill(); text(q.cat,rx,ABR.y+42,16,C.ink,'center',FONT_T);
    const tl=wrapText(q.card,ABR.w-20,`800 26px ${FONT_T}`); tl.forEach((l,k)=>text(l,rx,ABR.y+86+k*30,26,'#3B2414','center',FONT_T));
    let y=ABR.y+86+tl.length*30+10; g.strokeStyle='#c9a46a'; g.lineWidth=2; g.beginPath(); g.moveTo(ABR.x+30,y); g.lineTo(ABR.x+ABR.w-30,y); g.stroke();
    const el=wrapText(q.exp,ABR.w-24,`700 17px ${FONT_B}`); el.slice(0,13).forEach((l,k)=>text(l,rx,y+24+k*23,17,'#4a3424','center',FONT_B,700)); }
  else { text('?',rx,ABR.y+ABR.h/2-40,110,'#c4b08a','center',FONT_T); const hl=wrapText(`Esta carta sigue escondida. Búscala en los cofres de ${WD.name}.`,ABR.w-30,`700 17px ${FONT_B}`); hl.forEach((l,k)=>text(l,rx,ABR.y+ABR.h/2+50+k*23,17,'#8b6a43','center',FONT_B,700)); }
  drawAlbumFlip();
  text(`${got} de ${QUESTIONS.length} cartas  ·  ◀ ▶ cambian de mundo  ·  Q para cerrar`,W/2,H-12,15,'#ffffffcc','center');
};

// ============================================================
//  MUNDO 2 — LAGO ESPEJO (bajo el agua, nadando)
// ============================================================
addQuestions('lago',[
 {id:'l1',ej:"Te perdiste el directo de ayer, pero hoy puedes verlo entero desde el sofá.",tema:2,cat:'Streaming',card:'El VOD',q:'En streaming, ¿qué es un VOD?',ok:'La grabación de un directo para verla cuando quieras',ko:['Un insulto que borra el moderador','El botón para donar dinero'],exp:'VOD significa "vídeo bajo demanda". Es el directo ya guardado, para quien no pudo verlo en su momento.'},
 {id:'l2',ej:"Quieres emitir tu partida con tu cámara en una esquina y sin pagar nada.",tema:2,cat:'Streaming',card:'OBS Studio',q:'¿Qué es OBS Studio?',ok:'Un programa gratuito y de código abierto para grabar y emitir en directo',ko:['Una consola portátil de Sony','La red social de los streamers'],exp:'OBS mezcla tus fuentes (pantalla, cámara, micro) en escenas y las envía a Twitch, YouTube u otras plataformas.'},
 {id:'l3',ej:"En el chat todo el mundo manda la misma carita divertida cuando pasa algo épico.",tema:2,cat:'Streaming',card:'Los emotes',q:'En un chat de directo, ¿qué es un emote?',ok:'Un emoticono propio de la plataforma o del canal',ko:['Un espectador que no escribe nunca','Un tipo de anuncio de vídeo'],exp:'Los emotes son el idioma del chat: una imagen pequeña que expresa risa, sorpresa o apoyo sin escribir una frase.'},
 {id:'l4',ej:"Alguien empieza a insultar en el chat y una persona con una espada verde lo frena.",tema:2,cat:'Streaming',card:'El moderador',q:'¿Cuál es el trabajo de un moderador en el chat de un directo?',ok:'Cuidar el chat y hacer que se cumplan las normas',ko:['Editar los vídeos del canal','Jugar en lugar del streamer'],exp:'Los "mods" son personas de confianza: avisan, borran mensajes ofensivos y mantienen un buen ambiente.'},
 {id:'l5',ej:"Tu amigo grita \"¡gol!\" por teléfono y tú lo ves en tu pantalla unos segundos después.",tema:2,cat:'Streaming',card:'La latencia',q:'En un directo, ¿qué es la latencia?',ok:'El retraso entre lo que pasa y lo que ve el espectador',ko:['El número de personas conectadas','La calidad de la imagen'],exp:'Por eso el streamer tarda unos segundos en responder al chat. Cuanta menos latencia, más natural es la conversación.'},
 {id:'l6',ej:"Ha pasado algo graciosísimo en el directo y quieres enseñárselo a tu clase en 30 segundos.",tema:2,cat:'Streaming',card:'Los clips',q:'En Twitch, ¿qué es un clip?',ok:'Un fragmento corto de un directo que se puede guardar y compartir',ko:['Un directo de más de 24 horas','Una suscripción de pago'],exp:'Cualquier espectador puede recortar un momento divertido o épico. Los clips ayudan a que un canal se dé a conocer.'},
 {id:'l7',ej:"La web de vídeos más famosa del mundo cambió de dueño cuando tenía solo un año.",tema:2,cat:'Streaming',card:'YouTube',q:'¿Qué empresa compró YouTube en 2006?',ok:'Google',ko:['Amazon','Microsoft'],exp:'Google pagó 1.650 millones de dólares cuando YouTube tenía poco más de un año de vida. Amazon compró Twitch en 2014.'},
 {id:'l8',ej:"Levantas la mano en mitad de la explicación y te contestan al momento.",tema:2,cat:'Streaming',card:'Clase en directo',q:'¿Qué aporta una clase en directo frente a un vídeo grabado?',ok:'Interacción en tiempo real: preguntas y respuestas al momento',ko:['Que nunca falla la conexión','Que se puede ver sin conexión'],exp:'El directo permite preguntar, votar y reaccionar al instante. El vídeo grabado gana en flexibilidad: cada uno a su ritmo.'},
]);
loadImgs(['lago_bg','lago_orilla'],'jpg');
loadImgs(['lago_ground','lago_block','lago_spikes','lago_vent','lago_gate','lago_alga','puffer','puffer_atk','puffer_ko','jelly','jelly_atk','jelly_ko','crab','crab_atk','crab_ko','b_lago','b_lago_atk','b_lago_hurt','b_lago_dizzy','b_lago_happy','tragon','tragon_atk','tragon_ko','nilo_swim0','nilo_swim1','nilo_swim2','nilo_swim3']);
Sfx.addFile('lago','assets/music_lago.mp3'); Sfx.addFile('boss_final','assets/music_jefe2.mp3'); Sfx.addFile('dance','assets/music_baile.mp3'); Sfx.addFile('puzzle','assets/music_puzle.mp3');
SPEAKERS.lago=['Farolón','#7FE3FF'];
EDEF.puffer={ai:'puffer',w:44,h:40,dh:64,col:'#B48CFF',guard:e=>e.mode==='puff'?2:0,angry:e=>e.mode!=='tired',pose:e=>({sc:e.mode==='puff'?1.5:(e.mode==='warn'?1.05+Math.sin(e.t*40)*0.05:(e.mode==='tired'?0.92:0.82))}),foot:10,wob:5};
EDEF.jelly={ai:'jelly',w:44,h:44,dh:82,col:'#FF8FC8',guard:e=>e.mode==='zap'?2:0,angry:e=>e.mode==='zap',glow:e=>e.mode==='zap',glowCol:'#FFF27Aaa',noflip:true,foot:26,wob:4};
EDEF.crab={ai:'bud',w:50,h:36,vx:-60,dh:58,col:'#E8452C',guard:e=>(e.mode==='alert'||e.mode==='charge')?1:0,foot:4};

function makeLago(){
  const lv=baseLevel('lago',8700), b=LB(lv), G=600, S=-420;
  lv.waterY=S; lv.camTop=-800; lv.music='lago'; lv.bossMusic='boss'; lv.dirt=['#3d6a70','#123040']; lv.rock=['#3f6f78','#1f3d4a','#6fb0b8']; lv.edge='#143040'; lv.gfilt='hue-rotate(120deg) saturate(0.7)'; lv.bgPar=0.1; lv.bgParY=0.05; lv.bgExtra=80; lv.bgOy=40;
  // orilla, repisa y fondo
  b.gnd(-400,760,S-50); b.gnd(360,940,100); b.gnd(1300,7500,G); b.block(8440,-700,400,1400);
  b.sign(200,'¡Al agua! Flechas: nadar · ESPACIO: impulso · R: torpedo',S-50);
  b.gemRow(390,S-110,5,52,46); b.gemCol(660,S+90,6,62);
    b.sign(640,'Las conchas con burbujas te devuelven el aire',100); b.zone('air',900,70,60,30);
  b.enemy('puffer',1040,-140,{range:90}); b.chest(1190,100,'l1'); b.gemRow(960,-40,4,50,30);
  // el fondo: columnas de roca
  b.sign(1085,'A los peces: torpedo (R) o giro (X). Al pez globo hinchado, ¡ni tocarlo!',100);
  b.gemCol(1400,160,8,50);
  b.block(1650,260,130,340); b.thorn(1650,130,260);
  b.block(1980,-700,130,930); b.haz('spike',1980,230,130,26,{rot:Math.PI});
  b.gemRow(1560,200,6,50,60); b.gemRow(1900,420,6,50,-50);
  b.enemy('jelly',1850,420,{amp:220}); b.enemy('crab',2180,G-36); b.zone('air',2260,G-30,60,30);
  b.crate(2360,G-46,2); b.crate(2360,G-92,1); b.crate(2406,G-46,0);
  // la cueva
  b.block(2500,-700,900,800);
  b.block(3400,-700,600,500); b.block(3400,-80,440,180);
  b.check(2590); b.zone('air',2690,G-30,60,30); b.enemy('crab',2760,G-36);
  b.block(2860,330,110,270); b.thorn(2860,110,330);
  b.block(3120,100,110,260); b.haz('spike',3120,360,110,26,{rot:Math.PI});
  b.block(3400,340,110,260);
  b.gemRow(2800,250,5,46,50); b.gemRow(3060,480,6,44,-40); b.gemRow(3330,250,5,46,50);
  b.enemy('puffer',3010,230,{range:50}); b.enemy('jelly',3290,540,{amp:330});
  b.chest(3580,G,'l2'); b.crate(3670,G-46,2); b.crate(3716,G-46,1); b.zone('air',3780,G-30,60,30);
  // cámara secreta sobre la cueva
  b.gemCol(3920,60,4,-62); b.gemRow(3480,-130,7,50); b.chest(3440,-80,'l3',true); lv.secretZones.push({x:3400,y:-200,w:440,h:120,id:'camara'});
  b.block(3840,-200,60,120,{brk:'ember',draw:drawBrk}); // el secreto de la cámara ahora pide la Embestida de brasa
  // la compuerta
  lv.gate=b.block(4500,380,140,220,{draw:(s,x,y)=>{ const im=IMG.lago_gate; if(ok(im)) g.drawImage(im,x-10,y-6,s.w+20,s.h+12); else { g.fillStyle='#55707a'; g.fillRect(x,y,s.w,s.h); g.strokeStyle='#1b2f38'; g.lineWidth=6; for(let i=14;i<s.w;i+=28){ g.beginPath(); g.moveTo(x+i,y); g.lineTo(x+i,y+s.h); g.stroke(); } g.strokeRect(x,y,s.w,s.h); } }});
  b.block(4500,-150,140,530);
  lv.cross={x:4150,y:G-120,w:70,h:120,qid:'l4',state:'closed',bridge:false,label:'La compuerta: acierta y se abre el atajo del fondo',
    onAnswer:(okA)=>{ if(okA){ const k=lv.solids.indexOf(lv.gate); if(k>=0) lv.solids.splice(k,1); burst(4570,490,40,'#7FE3FF',320); addShake(10); Sfx.play('check'); floatText(4185,G-150,'¡Compuerta abierta!',C.sun); } else floatText(4185,G-150,'Toca rodear por arriba',C.cream); }};
  b.sign(4020,'La compuerta: acierta y se abre el atajo');
  b.zone('current',4380,S+10,400,250,{fx:-150});
  b.enemy('jelly',4420,-120,{amp:150}); b.enemy('puffer',4760,-290,{range:70}); b.enemy('jelly',4880,200,{amp:330});
  b.gemRow(4360,-260,8,50,40); b.gemRow(4680,G-60,7,50); b.enemy('crab',4950,G-36);
  // descanso antes del túnel
  b.chest(5080,G,'l5'); b.sign(5160,'Algo muy grande se mueve ahí delante...'); b.check(5250); b.zone('air',5340,G-30,60,30);
  // el túnel de Tragón
  b.block(5400,-700,1500,950);
  lv.chase={start:5520,end:6560,x:0,active:false,done:false,speed:205,v0:205,vmax:243,accel:7,gap:500,custom:drawTragon,title:'¡NADA!',sub:'Tragón, el pez glotón, te persigue',again:'¡VUELVE TRAGÓN!',againSub:'Nada sin parar'};
  b.block(5760,470,90,130); b.block(5960,250,90,140); b.block(6160,450,90,150); b.block(6360,250,90,150);
  b.gemRow(5600,430,3,50); b.gemRow(5740,390,4,44,30); b.gemRow(5940,500,4,44,-30); b.gemRow(6140,370,4,44,30); b.gemRow(6340,510,4,44,-30);
  b.crate(6500,G-46,1); b.crate(6500,G-92,1); b.crate(6500,G-138,0);
  b.block(6620,250,120,190); b.block(6620,540,120,60); b.gemRow(6560,490,5,44);
  // antesala y sala del jefe
  b.block(6900,-700,1800,740);
  b.chest(6800,G,'l6'); b.check(6980); b.zone('air',7070,G-30,60,30); b.sign(7130,'Respira hondo. Farolón espera en la sala grande');
  b.zone('air',7330,G-30,60,30); b.zone('air',8270,G-30,60,30);
  lv.boss=mkBoss('lago',8120,320,7240,8400,{name:'Farolón',sub:'Guardián del Lago Espejo',q:['l7','l8'],camY:-60,reset:(bb)=>{ bb.x=bb.x0; bb.y=bb.y0; bb.shots=[]; },orbAt:()=>({x:7820,y:330})});
  // algas de adorno
  lv.weeds=[]; for(let x=420;x<8380;x+=74){ const h=Math.abs(Math.sin(x*12.9898)*43758.5453)%1; if(h<0.42) continue; let fy=null; for(const s of lv.solids){ if(!s.kind && x>s.x+20 && x<s.x+s.w-20 && (fy===null||s.y<fy)) fy=s.y; } let blocked=false; for(const s of lv.solids) if(s.kind && x>s.x-10 && x<s.x+s.w+10 && s.y+s.h>=fy-4 && s.y<fy) blocked=true; if(fy!==null && !blocked && fy>S) lv.weeds.push({x,y:fy,h:50+h*90,k:Math.floor(h*97)%3}); }
  lv.drawBG2=()=>{ const sy=S-cam.y; if(sy>0){ g.save(); g.beginPath(); g.rect(0,0,W,sy); g.clip(); const im=IMG.lago_orilla; if(ok(im)){ const off=(cam.x*0.1)%W; g.drawImage(im,-off,sy-H*0.72,W,H*0.76); g.save(); g.translate(2*W-off,sy-H*0.72); g.scale(-1,1); g.drawImage(im,0,0,W,H*0.76); g.restore(); } else { const sk=g.createLinearGradient(0,0,0,sy); sk.addColorStop(0,'#7FD3FF'); sk.addColorStop(1,'#E8FBFF'); g.fillStyle=sk; g.fillRect(0,0,W,sy); for(let i=0;i<5;i++) cloud(((i*420-cam.x*0.08+gt*8)%1800+1800)%1800-200,sy-260+(i%3)*60,0.8); } g.restore(); } };
  lv.drawBack=()=>{ const im=IMG.lago_alga; for(const w of lv.weeds){ const x=w.x-cam.x, y=w.y-cam.y; if(x<-60||x>W+60) continue; if(ok(im)){ g.save(); g.translate(x,y+4); g.transform(1,0,Math.sin(gt*1.5+w.x)*0.12,1,0,0); const h=w.h*1.1, ww=im.naturalWidth*h/im.naturalHeight; g.drawImage(im,-ww/2,-h,ww,h); g.restore(); continue; }
      const cols=[['#1f7a5c','#3fbf8a'],['#226b7a','#4fc4c9'],['#7a3f6b','#e58ac0']][w.k]; g.lineCap='round'; for(let j=0;j<3;j++){ const hh=w.h*(0.6+j*0.2), bx=x+(j-1)*10; g.strokeStyle=cols[0]; g.lineWidth=9; g.beginPath(); g.moveTo(bx,y+2); const sw=Math.sin(gt*1.6+w.x*0.1+j)*14; g.bezierCurveTo(bx+sw*0.3,y-hh*0.4,bx-sw*0.6,y-hh*0.7,bx+sw,y-hh); g.stroke(); g.strokeStyle=cols[1]; g.lineWidth=3; g.stroke(); } g.lineCap='butt'; } };
  return b.finish(80,S-50-60);
}
function drawTragon(ch){ const cy=L.ground-175-cam.y;
  if(ch.active||ch.roll){ const x=ch.x-cam.x-70, bob=Math.sin(gt*7)*8; if(!spr(IMG.tragon_atk&&IMG.tragon_atk.naturalWidth?IMG.tragon_atk:IMG.tragon,x,cy+170+bob,340,false,1+Math.sin(gt*9)*0.03,1)){ g.fillStyle='#2f6f8a'; g.beginPath(); g.ellipse(x,cy+bob,190,160,0,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke(); g.fillStyle='#7a1430'; g.beginPath(); g.ellipse(x+110,cy+20+bob,70,90+Math.sin(gt*9)*20,0,0,7); g.fill(); g.fillStyle='#fff'; for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(x+70+i*20,cy-60+bob); g.lineTo(x+80+i*20,cy-30+bob); g.lineTo(x+90+i*20,cy-60+bob); g.fill(); } g.beginPath(); g.arc(x+40,cy-80+bob,26,0,7); g.fill(); g.fillStyle=C.ink; g.beginPath(); g.arc(x+50,cy-78+bob,11,0,7); g.fill(); }
    if(Math.random()<0.5) bubbles(ch.x+rnd(-100,60),L.ground-rnd(40,320),1); }
  if(ch.fall){ const x=ch.end-70-cam.x; if(!spr(IMG.tragon_ko,x,cy+170,330,true,1,1,Math.sin(gt*2)*0.04)){ g.fillStyle='#2f6f8a'; g.beginPath(); g.ellipse(x,cy,190,160,0,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke(); } for(let i=0;i<3;i++){ const a=gt*4+i*2.1; drawStar(x+60+Math.cos(a)*70,cy-170+Math.sin(a)*16,10); } }
}
BOSS.lago={ hit:'dash', barCol:'#2bb5d8', tip:'Esquiva la embestida y dale en el farol con el torpedo (tecla R) o el giro (X).',
  intro:[{who:'chispa',t:'¡Es Farolón! El Sr. Aburrido le ha apagado la imaginación y ahora solo sabe embestir.'},{who:'chispa',t:'Apártate de su carril cuando cargue. Cuando se estrelle y se maree, ¡torpedo a su farol!'}],
  outro:[{who:'lago',t:'¡Glub! ¿Qué hacía yo persiguiendo zorros? Se me había apagado el farol... y las ideas.'},{who:'lago',t:'Toma, pequeño: el Orbe de la Imaginación. Con él, este lago vuelve a ser un espejo de mil colores.'}],
  think(b,dt,speed){ const aL=b.arenaL+170, aR=b.arenaR-170, top=140, bot=L.ground-130, py=clamp(P.y+P.h/2,top,bot);
    if(b.state==='idle'){ b.y=lerp(b.y,py,dt*1.4); b.face=P.x+P.w/2<b.x?-1:1;
      if(b.t<=0){ if(b.lastAtk!=='ink' && Math.random()<0.42){ b.state='ink'; b.t=0.6/speed; b.lastAtk='ink'; } else { b.state='aim'; b.t=1.3/speed; b.n=b.phase; b.lastAtk='charge'; b.dir=b.x>(b.arenaL+b.arenaR)/2?-1:1; b.face=b.dir; } } }
    else if(b.state==='ink'){ if(b.t<=0){ const n=2+b.phase; for(let i=0;i<n;i++){ const a=Math.atan2(P.y+P.h/2-b.y,P.x+P.w/2-(b.x+b.face*120))+(i-(n-1)/2)*0.3; b.shots.push({x:b.x+b.face*120,y:b.y,vx:Math.cos(a)*220*speed,vy:Math.sin(a)*220*speed,t:0,r:17,life:5,col:'#3a2a5c'}); } Sfx.play('toss'); b.state='idle'; b.t=1.6/speed; } }
    else if(b.state==='aim'){ if(b.t>0.65) b.y=lerp(b.y,py,dt*3.5);   /* fija el carril 0,65 s antes: da tiempo a salirse */ if(b.t<=0){ b.state='charge'; Sfx.play('slam'); } }
    else if(b.state==='charge'){ b.x+=b.dir*700*speed*dt; if(Math.random()<0.8) bubbles(b.x-b.dir*150,b.y+rnd(-60,60),1);
      if((b.dir>0&&b.x>=aR)||(b.dir<0&&b.x<=aL)){ b.x=clamp(b.x,aL,aR); addShake(16); Sfx.play('slam'); burst(b.x+b.dir*150,b.y,24,'#DDF6FF',340,0.5,5,0); b.n--; if(b.n>0){ b.state='aim'; b.t=1.05/speed; b.dir=-b.dir; b.face=b.dir; } else { b.state='crash'; b.t=4.2; b.face=b.dir; } } }
    else if(b.state==='crash'){ b.y=lerp(b.y,bot-30,dt*0.5); if(b.t<=0){ b.state='idle'; b.t=0.7/speed; } } },
  weak(b){ return b.state==='crash' ? {x:b.x+b.face*150-80,y:b.y-190,w:160,h:160} : null; },
  body(b){ return b.state==='crash'?null:(b.state==='charge'?{x:b.x-150,y:b.y-80,w:300,h:160}:{x:b.x-115,y:b.y-65,w:230,h:130}); },
  head(b){ return {x:b.x,y:b.y-170}; },
  draw(b,x,y){ const mood=b.dead?'happy':(b.hitT>0?'hurt':(b.state==='crash'||b.state==='stun'?'dizzy':(b.state==='charge'||b.state==='aim'||b.state==='ink'||b.state==='intro'?'atk':'')));
    if(b.state==='aim'){ const a=0.18+0.14*Math.abs(Math.sin(gt*14)); g.fillStyle=`rgba(224,36,94,${a})`; g.fillRect(b.arenaL-cam.x,y-80,b.arenaR-b.arenaL,160); outlined(b.dir>0?'» » »':'« « «',W/2,y,40,'#fff',C.danger,'center',6); }
    const bob=Math.sin(gt*2)*6, sh=b.state==='aim'?Math.sin(gt*60)*3:0;
    if(!bossSprite(b,mood,x+sh,y+150+bob,300,b.face>0,1,1,b.state==='crash'?Math.sin(gt*3)*0.06:0)){ g.save(); g.translate(x+sh,y+bob); g.scale(b.face>0?-1:1,1); g.fillStyle=b.hitT>0.45?'#fff':(b.dead?'#3aa7c9':'#3b5f7d'); g.beginPath(); g.ellipse(0,0,150,105,0,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke(); g.beginPath(); g.moveTo(140,0); g.lineTo(215,-60); g.lineTo(215,60); g.closePath(); g.fill(); g.stroke();
      g.fillStyle='#fff'; g.beginPath(); g.arc(-70,-30,26,0,7); g.fill(); g.fillStyle=C.ink; g.beginPath(); g.arc(-76,-28,11,0,7); g.fill(); g.fillStyle='#7a1430'; g.beginPath(); g.ellipse(-95,36,48,mood==='atk'?34:16,0,0,7); g.fill(); g.fillStyle='#fff'; for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(-135+i*18,22); g.lineTo(-127+i*18,40); g.lineTo(-119+i*18,22); g.fill(); }
      g.strokeStyle=C.ink; g.lineWidth=5; g.beginPath(); g.moveTo(-60,-95); g.quadraticCurveTo(-120,-170,-150,-110); g.stroke(); g.fillStyle='#FFE066'; g.beginPath(); g.arc(-150,-110,20,0,7); g.fill(); g.stroke(); g.restore(); }
    if(b.state==='crash'){ const wk=this.weak(b), wx=wk.x+wk.w/2-cam.x, wy=wk.y+wk.h/2-cam.y; g.strokeStyle='#FFE066'; g.lineWidth=5; g.globalAlpha=0.5+0.5*Math.sin(gt*10); g.beginPath(); g.arc(wx,wy,58+Math.sin(gt*8)*6,0,7); g.stroke(); g.globalAlpha=1; hint(wx,wy-84,'¡Ahora! Torpedo al farol'); } },
  drawShot(s,sx,sy){ const gl=g.createRadialGradient(sx,sy,2,sx,sy,22); gl.addColorStop(0,'#6a4fa8'); gl.addColorStop(1,'#2a1a4a'); g.fillStyle=gl; g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?13:21, a=i/10*Math.PI*2+s.t*4; g.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.5; g.stroke(); },
};

// ============================================================
//  MUNDO 3 — VOLCÁN DE BRASA (escalada huyendo de la lava)
// ============================================================
addQuestions('volcan',[
 {id:'v1',ej:"En clase de Lengua hay misiones, un mapa del tesoro y puntos por cada reto superado.",tema:3,cat:'Gamificación',card:'Gamificar',q:'¿Qué es gamificar una clase?',ok:'Usar elementos de los juegos (retos, puntos, narrativa) para motivar el aprendizaje',ko:['Dejar que el alumnado juegue a la consola en clase','Cambiar los exámenes por partidas de cartas'],exp:'Gamificar no es jugar por jugar: es tomar lo que hace atractivos a los juegos y ponerlo al servicio de lo que se quiere aprender.'},
 {id:'v2',ej:"Son los tres ingredientes más usados al gamificar. Los has visto en mil aplicaciones.",tema:3,cat:'Gamificación',card:'PBL',q:'En gamificación, ¿qué significan las siglas PBL?',ok:'Puntos, insignias y clasificaciones',ko:['Premios, bromas y libros','Partidas, bonus y logros secretos'],exp:'Del inglés Points, Badges and Leaderboards. Son los elementos más conocidos, pero una buena gamificación va mucho más allá.'},
 {id:'v3',ej:"Terminas tu primer proyecto y aparece una medalla en tu perfil que todos pueden ver.",tema:3,cat:'Gamificación',card:'La insignia',q:'¿Para qué sirve una insignia?',ok:'Para reconocer un logro concreto de forma visible',ko:['Para castigar a quien no participa','Para sustituir a la nota final'],exp:'Una insignia cuenta qué has conseguido. Funciona mejor cuando reconoce esfuerzo y progreso, no solo quién llega primero.'},
 {id:'v4',ej:"Un día jugáis a un juego de mesa entero para aprender historia. Otro día la clase normal tiene puntos y niveles.",tema:3,cat:'Gamificación',card:'El ABJ',q:'¿En qué se diferencia el Aprendizaje Basado en Juegos de la gamificación?',ok:'El ABJ usa juegos completos para aprender; la gamificación solo toma sus elementos',ko:['No hay ninguna diferencia','El ABJ solo vale para Educación Física'],exp:'Jugar a un juego de mesa para practicar fracciones es ABJ. Convertir el trimestre en una aventura con misiones es gamificación.'},
 {id:'v5',ej:"No es lo mismo \"haz 10 sumas\" que \"abre el cofre del dragón resolviendo 10 enigmas\".",tema:3,cat:'Gamificación',card:'La narrativa',q:'¿Qué aporta la narrativa a una gamificación?',ok:'Da sentido a los retos y engancha con una historia',ko:['Hace que las tareas duren menos','Evita tener que evaluar'],exp:'Salvar un reino, resolver un misterio, viajar por portales... La historia convierte una lista de tareas en una aventura.'},
 {id:'v6',ej:"En tu equipo hay quien quiere ganar, quien lo explora todo, quien prefiere charlar y quien quiere competir.",tema:3,cat:'Gamificación',card:'Los jugadores de Bartle',q:'¿Qué cuatro tipos de jugadores describió Richard Bartle?',ok:'Triunfadores, exploradores, socializadores y competidores',ko:['Rápidos, lentos, altos y bajos','Novatos, expertos, tramposos y jefes'],exp:'No todos disfrutamos igual: unos quieren logros, otros descubrir, otros relacionarse y otros competir. Una buena propuesta tiene algo para cada uno.'},
 {id:'v7',ej:"Saltas, fallas y el juego te lo enseña al instante. No hay que esperar una semana a la nota.",tema:3,cat:'Gamificación',card:'El feedback',q:'¿Por qué es tan importante el feedback inmediato en un juego?',ok:'Porque sabes al momento si vas bien y puedes corregir',ko:['Porque así el juego dura más','Porque sustituye a las reglas'],exp:'En un juego fallas, lo ves y lo vuelves a intentar. Ese ciclo rápido de intento y respuesta es oro para aprender.'},
 {id:'v8',ej:"Hay quien juega por el premio y quien juega porque le encanta mejorar.",tema:3,cat:'Gamificación',card:'Motivación',q:'¿Qué motivación conviene cuidar más al gamificar?',ok:'La intrínseca: las ganas de aprender y superarse',ko:['Solo la de ganar premios','La de quedar por encima de los demás'],exp:'Los premios funcionan un rato. Lo que dura es la curiosidad, sentir que progresas y poder elegir tu camino.'},
]);
loadImgs(['volcan_bg'],'jpg');
loadImgs(['ember','ember_ko','sala','sala_atk','sala_ko','fbat','fbat_atk','fbat_ko','b_volcan','b_volcan_atk','b_volcan_hurt','b_volcan_dizzy','b_volcan_happy']);
Sfx.addFile('volcan','assets/music_volcan.mp3');
SPEAKERS.volcan=['Magmo','#FF9F43'];
EDEF.ember={ai:'hop',w:38,h:38,dh:58,col:'#FF9F43',col2:'#FFD166',guard:()=>2,cause:'lava',noflip:true,glow:()=>true,glowCol:'#FFB34799'};
EDEF.sala={ai:'bud',w:52,h:34,vx:-60,dh:54,col:'#E8452C',guard:e=>(e.mode==='alert'||e.mode==='charge')?1:0,foot:4};
EDEF.fbat={ai:'wasp',w:44,h:36,dh:62,col:'#7a3b4f',angry:e=>e.mode==='aim'||e.mode==='dive',foot:12};

// Salto de rescate al tocar lava: sale despedido recto hacia arriba y recupera el salto en el aire para poder escapar.
function lavaRescue(vy){ P.vy=vy; P.vx*=0.25; P.djUsed=false; P.coyote=0.3; P.pound=false; P.mega=false; P.rolling=0; P.gliding=false; P.rescue=0.9; }
function mkRise(lv,o){ // lava que sube
  const r=lv.riseObj={y:o.y0,y0:o.y0,active:false,top:o.top,speed:o.speed||58,
    reset(){ r.y=Math.max(r.top,Math.min(r.y0,L.cp.y+470)); },
    back(){ r.y=Math.min(r.y0,r.y+160); },
    update(dt){ if(!r.active){ if(o.start()) { r.active=true; banner={title:'¡SUBE!',sub:'El volcán despierta: la lava no espera',t:2}; addShake(16); Sfx.play('slam'); Sfx.music('chase'); } return; }
      if(r.done) return;
      r.y-=r.speed*dt; r.y=Math.min(r.y,P.y+500); if(r.y<=r.top){ r.y=r.top; }
      if(o.end()){ r.done=true; Sfx.music(L.music); floatText(P.x,P.y-60,'¡Uf! A salvo',C.cream); addShake(10); return; }
      addShake(0.6);
      if(P.x>o.x0 && P.x<o.x1 && P.y+P.h>r.y+12){ if(P.inv<=0) hurtPlayer(P.x+P.w/2+(P.vx>=0?40:-40),'lava'); lavaRescue(-1080); P.y=Math.min(P.y,r.y-P.h); r.y=Math.min(r.y0,r.y+70); /* la lava cede un poco para dar tiempo a reaccionar */ burst(P.x+P.w/2,r.y,18,'#FF9F43',340,0.5,5,600); }
      if(Math.random()<0.5) parts.push({x:rnd(o.x0,o.x1),y:r.y+4,vx:rnd(-20,20),vy:rnd(-200,-60),life:0.7,max:0.7,color:['#FFD166','#FF9F43','#FF5A3C'][Math.floor(Math.random()*3)],size:rnd(3,7),grav:260}); },
    draw(){ if(!r.active) return; drawHazard({kind:'lava',x:o.x0,y:r.y,w:o.x1-o.x0,h:Math.max(200,cam.y+H-r.y+40)}); } };
  lv.rise=r; return r; }

function makeVolcan(){
  const lv=baseLevel('volcan',5300), b=LB(lv), G=600, T=-2400;
  lv.camTop=-3100; lv.music='volcan'; lv.bossMusic='boss'; lv.dirt=['#6b3a2e','#2a1418']; lv.rock=['#5a3434','#2b1620','#a0584a']; lv.edge='#1c0c12'; lv.gfilt='hue-rotate(-85deg) saturate(0.9) brightness(0.8)'; lv.bgPar=0.08; lv.bgParY=0.04; lv.bgExtra=160; lv.bgOy=120;
  stash(b,lv,G,false);
  // falda del volcán
  b.gnd(-400,1000); b.gnd(820,500); b.gnd(1700,1700); b.block(-460,-600,80,1300);
  b.haz('lava',600,G+26,220,420); b.haz('lava',1320,G+26,380,420);
  b.sign(180,'La lava quema, pero también te lanza hacia arriba');
  b.gemRow(260,G-60,5,46); b.enemy('sala',470,G-34); b.crumble(672,560,80); b.enemy('ember',690,G+10,{amp:280,per:2.6}); b.gemRow(620,440,4,50,40);
  b.haz('jet',870,G-170,54,170,{per:2.8,dur:1.1}); b.haz('jet',1000,G-170,54,170,{per:2.8,dur:1.1,ph:1.4}); b.gemRow(930,G-70,4,44);   /* la segunda llama ya no sale bajo el arco */
  b.chest(520,G,'v1');   /* antes estaba pegado al arco de la pregunta: dos preguntas seguidas */ b.enemy('fbat',1130,300);
  lv.bridge={x:1320,y:G,w:380,h:40,kind:'block'};
  lv.cross={x:1240,y:G-120,w:70,h:120,qid:'v4',state:'closed',bridge:false,label:'El puente de roca: acierta y se enfría la lava',
    onAnswer:(okA)=>{ if(okA){ lv.solids.push(lv.bridge); burst(1510,G,40,'#FFD166',320); addShake(10); Sfx.play('check'); floatText(1275,G-150,'¡Puente de roca!',C.sun); } else floatText(1275,G-150,'Toca saltar por las rocas que se deshacen',C.cream); }};
  b.crumble(1400,540,90); b.crumble(1560,520,90); b.enemy('ember',1470,G+10,{amp:300,per:2.4}); b.enemy('ember',1640,G+10,{amp:260,per:3.1,ph:1}); b.gemRow(1360,410,7,50,50);
  b.check(1770); b.enemy('sala',1900,G-34); b.haz('jet',2010,G-170,54,170,{per:3.2,dur:1.2}); b.chest(2110,G,'v2'); b.enemy('fbat',2000,280);
  b.sign(2190,'Dentro, sube sin parar. ESPACIO salta a través de las repisas');
  // la chimenea
  b.block(2240,-2800,80,3270);
  const pl=[[2480,490,160,'p'],[2740,380,160,'p'],[3000,270,130,'c'],[2760,160,150,'p'],[2500,50,150,'p'],[2720,-60,130,'m',130],[3040,-170,180,'p'],[2820,-280,120,'c'],[2560,-390,160,'p'],[2540,-500,140,'p'],
    [3120,-710,150,'p'],[2880,-820,120,'c'],[2600,-930,130,'m',140],[2380,-1040,150,'p'],[2640,-1150,130,'p'],[2900,-1260,120,'c'],[3130,-1370,150,'p'],[2860,-1480,130,'m',110],[2560,-1590,160,'p'],[2340,-1700,120,'c'],
    [2960,-1920,150,'p'],[3160,-2030,120,'c'],[2850,-2140,130,'m',150],[2560,-2250,150,'p'],[2860,-2340,150,'p'],[3100,-2380,160,'p']];
  for(const [x,y,w,k,a] of pl){ if(k==='p') b.plat(x,y,w); else if(k==='c') b.crumble(x,y,w); else b.mover(x,y,w,a,0,3.1,(x%7)/7); if(k!=='m') b.gemRow(x+w/2-44,y-46,3,44); }
  b.block(2700,-600,400,40); b.check(2790,-600); b.chest(2990,-600,'v3');
  b.block(2500,-1810,360,40); b.check(2580,-1810); b.chest(2770,-1810,'v5');
  b.haz('jet',3105,-320,50,150,{per:3,dur:1}); b.haz('jet',2430,-1190,50,150,{per:3,dur:1,ph:1.5}); b.haz('jet',2610,-2400,50,150,{per:2.6,dur:1});   /* centradas en su repisa: antes se salían por un lado */
  b.enemy('fbat',2900,-420); b.enemy('fbat',2700,-1420); b.enemy('fbat',3000,-2180);
  mkRise(lv,{y0:760,top:T+70,speed:58,x0:2320,x1:3320,start:()=>P.x>2340&&P.y<430,end:()=>P.y+P.h<=T+2&&P.x>3330&&P.onGround});
  // el cráter
  b.gnd(3320,2100,T); b.block(5140,T-900,200,900);
  b.check(3460,T); b.chest(3640,T,'v6'); b.sign(3760,'El cráter. Magmo no ve bien: salta cuando él salte',T); b.gemRow(3500,T-60,6,46);
  lv.boss=mkBoss('volcan',4860,T,3900,5120,{name:'Magmo',sub:'Guardián del Volcán de Brasa',q:['v7','v8'],camY:-3000,cpY:T-60,gy:T,reset:(bb)=>{ bb.x=bb.x0; bb.y=bb.y0; bb.shots=[]; bb.marks=null; },orbAt:()=>({x:4500,y:T-150})});
  lv.drawBack=()=>{ const x=2240-cam.x; if(x<W+100&&x>-1200){ g.fillStyle='#1c0a12cc'; g.fillRect(2320-cam.x,T-cam.y,1000,3000); for(const s of L.solids) if(s.kind==='block' && !s.nodraw && s.x>=2300 && s.x+s.w<=3340) drawBlock(s,s.x-cam.x,s.y-cam.y); } };   /* las repisas de dentro se pintan otra vez por delante del velo oscuro: antes quedaban negras */
  return b.finish(60,G-60);
}
BOSS.volcan={ barCol:'#FF7A3C', tip:'Salta sus ondas. Cuando se enfríe y se quede negro, ¡písale la cabeza!',
  intro:[{who:'chispa',t:'¡Magmo! Sin el Orbe del Valor arde de miedo, y por eso lo quema todo.'},{who:'chispa',t:'Cuando salta, mira dónde va a caer y salta sus ondas. Luego se enfría un momento: ¡ese es el tuyo!'}],
  outro:[{who:'volcan',t:'Brrr... ¿ya no quemo? Tenía tanto miedo de apagarme que no dejaba acercarse a nadie.'},{who:'volcan',t:'El valor no es no tener miedo, zorrito. Es saltar aunque tiemblen las patas. Toma el Orbe del Valor.'}],
  think(b,dt,speed){ const gy=b.gy, px=P.x+P.w/2;
    if(b.state==='idle'){ b.face=px<b.x?-1:1; if(b.t<=0){ if(b.lastAtk!=='throw'){ b.state='throw'; b.t=0.6/speed; b.lastAtk='throw'; } else { b.state='crouch'; b.t=0.55/speed; b.n=b.phase>=2?2:1; b.lastAtk='leap'; } } }
    else if(b.state==='throw'){ if(b.t<=0){ const n=1+b.phase; for(let i=0;i<n;i++){ const tt=0.95+i*0.28, tx=px+(i-(n-1)/2)*150; b.shots.push({x:b.x+b.face*50,y:b.y-170,vx:(tx-b.x)/tt,vy:-760,g:1600,t:0,r:18,land:gy-10,col:'#FF7A3C',onLand:s=>{ burst(s.x,gy,10,'#FFD166',220,0.4,4,500); }}); } Sfx.play('toss'); b.state='idle'; b.t=1.5/speed; } }
    else if(b.state==='crouch'){ if(b.t<=0){ b.state='leap'; b.jt=0; b.jx=b.x; b.tx=clamp(px,b.arenaL+110,b.arenaR-110); b.jd=0.95/speed; Sfx.play('fwoomp'); } }
    else if(b.state==='leap'){ b.jt+=dt; const k=Math.min(1,b.jt/b.jd); b.x=lerp(b.jx,b.tx,k); b.y=gy-Math.sin(k*Math.PI)*400;
      if(k>=1){ b.y=gy; addShake(18); Sfx.play('slam'); burst(b.x,gy,26,'#FF9F43',360,0.5,6,600); for(const d of [-1,1]) b.shots.push({x:b.x+d*70,y:gy-18,vx:d*390*speed,vy:0,t:0,r:20,life:1.5,col:'#FFD166',wave:true}); b.n--; if(b.n>0){ b.state='crouch'; b.t=0.5/speed; } else { b.state='tired'; b.t=3.0; } } }
    else if(b.state==='tired'){ if(b.t<=0){ b.state='idle'; b.t=0.6/speed; } } },
  weak(b){ return b.state==='tired' ? {x:b.x-82,y:b.y-206,w:164,h:92} : null; },
  body(b){ return b.state==='tired' ? null : {x:b.x-66,y:b.y-150,w:132,h:150}; },
  head(b){ return {x:b.x,y:b.y-220}; },
  draw(b,x,y){ const cold=b.state==='tired'||b.state==='stun'; const mood=b.dead?'happy':(b.hitT>0?'hurt':(cold?'dizzy':(b.state==='idle'?'':'atk')));
    if(b.state==='leap'){ const sx=b.tx-cam.x; g.fillStyle='#00000055'; g.beginPath(); g.ellipse(sx,b.gy-cam.y+4,80,14,0,0,7); g.fill(); hintBubble(sx,b.gy-cam.y-40); }
    const sq=b.state==='crouch'?0.82:1, bob=b.state==='idle'?Math.sin(gt*3)*4:0;
    if(!bossSprite(b,mood,x,y+8,240*sq+bob,b.face>0,1/sq,1)){ g.save(); g.translate(x,y); g.scale(1/sq,sq);
      const c1=b.hitT>0.45?'#fff':(cold?'#4a3a44':(b.dead?'#c96a3a':'#E8452C')), c2=cold?'#2a1c28':'#7a1420';
      g.fillStyle=c1; g.beginPath(); g.moveTo(-80,0); g.quadraticCurveTo(-95,-120,-50,-180); g.quadraticCurveTo(0,-215,50,-180); g.quadraticCurveTo(95,-120,80,0); g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke();
      g.fillStyle=c2; for(const [rx,ry,rw] of [[-52,-60,26],[30,-40,30],[-8,-110,22],[46,-120,18]]){ g.beginPath(); g.ellipse(rx,ry,rw,rw*0.6,0.3,0,7); g.fill(); }
      if(!cold && !b.dead){ g.fillStyle='#FFD166'; g.beginPath(); g.moveTo(-40,-185); g.quadraticCurveTo(-20,-250+Math.sin(gt*12)*10,0,-200); g.quadraticCurveTo(20,-260+Math.cos(gt*10)*10,40,-185); g.fill(); }
      const f=b.face; g.fillStyle=cold?'#bbb':'#FFF6C9'; g.beginPath(); g.arc(-24+f*10,-140,15,0,7); g.arc(26+f*10,-140,15,0,7); g.fill(); g.fillStyle=C.ink; if(cold&&!b.dead){ g.lineWidth=4; for(const ex of [-24+f*10,26+f*10]){ g.beginPath(); g.arc(ex,-140,8,0,5); g.stroke(); } } else { g.beginPath(); g.arc(-22+f*15,-138,6,0,7); g.arc(28+f*15,-138,6,0,7); g.fill(); }
      g.strokeStyle=C.ink; g.lineWidth=5; g.beginPath(); if(b.dead) g.arc(f*10,-112,22,0.2,Math.PI-0.2); else if(mood==='atk') { g.fillStyle='#3a0a12'; g.ellipse(f*10,-100,24,16,0,0,7); g.fill(); } else g.arc(f*10,-92,20,Math.PI+0.3,-0.3); g.stroke(); g.restore(); }
    if(b.state==='tired'){ const wk=this.weak(b); hint(wk.x+wk.w/2-cam.x,wk.y-cam.y-40,'¡Ahora! Salta sobre su cabeza'); } },
  drawShot(s,sx,sy){ if(s.wave){ flame(sx-24,sy-46,48,64,gt+s.x*0.01); return; } const gl=g.createRadialGradient(sx,sy,2,sx,sy,30); gl.addColorStop(0,'#FFF6C9'); gl.addColorStop(0.5,'#FF9F43'); gl.addColorStop(1,'#FF5A3C00'); g.fillStyle=gl; g.beginPath(); g.arc(sx,sy,30,0,7); g.fill(); g.fillStyle='#5a2a2a'; g.beginPath(); g.arc(sx,sy,14,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.5; g.stroke(); },
};

// ============================================================
//  MUNDO 4 — CUMBRE HELADA (hielo, viento y corrientes de aire)
// ============================================================
addQuestions('cumbre',[
 {id:'c1',ej:"Los mismos bloques de siempre, pero con herramientas para dar clase dentro del mundo.",tema:4,cat:'Minecraft Education',card:'Minecraft Education',q:'¿Qué es Minecraft Education?',ok:'Una versión de Minecraft pensada para aprender en clase',ko:['Un canal de vídeos sobre Minecraft','Un mod para jugar más rápido'],exp:'Tiene lecciones, mundos preparados y herramientas para docentes: cámara, portafolio, pizarras y programación.'},
 {id:'c2',ej:"Le escribes \"avanza 5 y coloca un bloque\" y lo hace él solito.",tema:4,cat:'Minecraft Education',card:'El Agente',q:'En Minecraft Education, ¿quién es el Agente?',ok:'Un robot que programas para que construya y se mueva por ti',ko:['El profesor que vigila el mundo','Un enemigo que roba bloques'],exp:'Con el Agente se aprende a programar: le das órdenes con bloques o con Python y él las ejecuta paso a paso.'},
 {id:'c3',ej:"Pulsas una tecla y se abre una ventana para arrastrar bloques de código sin salir del juego.",tema:4,cat:'Minecraft Education',card:'Code Builder',q:'¿Para qué sirve el Code Builder (tecla C)?',ok:'Para programar dentro del juego con bloques o Python',ko:['Para cambiar de aspecto al personaje','Para chatear con otros centros'],exp:'Abre MakeCode o Python sin salir del mundo. Lo que programas ocurre al momento delante de ti.'},
 {id:'c4',ej:"Has construido un volcán increíble y quieres enseñárselo a tu profe con fotos y un texto.",tema:4,cat:'Minecraft Education',card:'Cámara y portafolio',q:'¿Para qué sirven la cámara y el portafolio?',ok:'Para hacer fotos de lo construido y documentar el trabajo',ko:['Para grabar vídeos en directo','Para vigilar a otros jugadores'],exp:'El alumnado fotografía sus construcciones, añade un pie de foto y exporta el portafolio como evidencia de aprendizaje.'},
 {id:'c5',ej:"Al entrar al mundo ves un cartel enorme que dice: \"Misión de hoy: construid un puente\".",tema:4,cat:'Minecraft Education',card:'Las pizarras',q:'¿Qué son las pizarras de Minecraft Education?',ok:'Bloques donde el docente escribe instrucciones dentro del mundo',ko:['Tablas de puntuación de la clase','Portales para cambiar de mundo'],exp:'Hay tres tamaños: pizarra, póster y tablero. Sirven para dejar retos y pistas justo donde hacen falta.'},
 {id:'c6',ej:"Hablas con un aldeano y te abre una web con información o te teletransporta.",tema:4,cat:'Minecraft Education',card:'El PNJ',q:'¿Qué puede hacer un PNJ (personaje no jugador) en un mundo educativo?',ok:'Dar información, enlaces o ejecutar comandos al hablar con él',ko:['Jugar la partida por el alumno','Borrar las construcciones malas'],exp:'Los PNJ son guías dentro del mundo: explican la misión, abren una web o te teletransportan a la siguiente zona.'},
 {id:'c7',ej:"Toda la clase está en el mismo mundo y nadie puede escaparse de la zona de trabajo.",tema:4,cat:'Minecraft Education',card:'Bloques de borde',q:'¿Para qué sirven los bloques de borde?',ok:'Para marcar una zona de la que el alumnado no puede salir',ko:['Para decorar los tejados','Para hacer que llueva'],exp:'Crean un muro invisible hacia arriba y hacia abajo. Así la clase se queda en la zona de trabajo.'},
 {id:'c8',ej:"Tu profe os da cuatro dibujitos en la pizarra y, al ponerlos, entráis todos en su mundo.",tema:4,cat:'Minecraft Education',card:'Modo multijugador',q:'¿Qué hace falta para que una clase juegue junta en el mismo mundo?',ok:'Que un jugador aloje el mundo y comparta el código de acceso',ko:['Que todos usen el mismo ordenador','Comprar un servidor para cada alumno'],exp:'Quien aloja genera un código de cuatro imágenes. El resto lo introduce y entra, siempre que sean del mismo centro.'},
]);
loadImgs(['cumbre_bg'],'jpg');
loadImgs(['pingu','pingu_atk','pingu_ko','bolin','bolin_atk','bolin_ko','sbat','sbat_atk','sbat_ko','b_cumbre','b_cumbre_atk','b_cumbre_hurt','b_cumbre_dizzy','b_cumbre_happy','b_cumbre_ball','cumbre_alud']);
Sfx.addFile('cumbre','assets/music_cumbre.mp3');
SPEAKERS.cumbre=['Ventisco','#DDF3FF'];
EDEF.pingu={ai:'slide',w:44,h:48,dh:66,col:'#3d4a6b',angry:e=>e.mode==='warn'||e.mode==='slide',pose:e=>e.mode==='slide'?{rot:(e.vx>0?1:-1)*1.2,oy:-8}:{},foot:4};
EDEF.bolin={ai:'bud',w:46,h:40,vx:-60,dh:58,col:'#e9f6ff',col2:'#9fd0ff',guard:e=>(e.mode==='alert'||e.mode==='charge')?1:0,foot:4};
EDEF.sbat={ai:'hang',w:46,h:44,dh:86,col:'#8fb8e6',angry:e=>e.mode!=='calm',foot:8,range:600,pose:e=>e.mode==='back'?{sc:0.9}:{}};   // halcón de hielo: vigila posado y se lanza en picado

function drawAvalanche(ch){ const base=L.ground-cam.y, im=IMG.cumbre_alud;
  if(ch.active||ch.roll){ const x=ch.x-cam.x;
    if(ok(im)){ const hh=560+Math.sin(gt*7)*10, ww=hh*im.naturalWidth/im.naturalHeight, bx=x+190+Math.sin(gt*11)*5, by=base+44; const lx=bx-ww;
      if(lx>-20){ const sg=g.createLinearGradient(0,by-hh*0.8,0,by); sg.addColorStop(0,'#F3FAFD'); sg.addColorStop(1,'#CFE3EE'); g.fillStyle=sg; g.fillRect(-20,by-hh*0.79,lx+26,hh*0.79+30); }
      g.drawImage(im,lx,by-hh,ww,hh); }
    else { g.fillStyle='#F4FBFF'; g.beginPath(); g.moveTo(x-900,base+60); g.lineTo(x-900,base-420); for(let i=0;i<=10;i++){ const k=i/10; g.lineTo(x-520+k*640, base-420+k*k*380+Math.sin(gt*9+i*1.7)*22); } g.lineTo(x+150,base+60); g.fill(); }
    if(Math.random()<0.7) parts.push({x:ch.x+rnd(40,190),y:L.ground-rnd(0,160),vx:rnd(80,260),vy:rnd(-220,-40),life:0.5,max:0.5,color:'#fff',size:rnd(3,8),grav:500}); }
  if(ch.fall){ const x=ch.end+60-cam.x; if(ok(im)){ const hh=230, ww=hh*im.naturalWidth/im.naturalHeight; g.save(); g.beginPath(); g.rect(x-ww-40,base-hh,ww+80,hh+2); g.clip(); g.drawImage(im,x-ww+30,base-hh*0.62,ww,hh); g.restore(); } else { g.fillStyle='#F4FBFF'; g.beginPath(); g.ellipse(x-260,base+10,300,70,0,Math.PI,0); g.fill(); } } }

function makeCumbre(){
  const lv=baseLevel('cumbre',9200), b=LB(lv), G=600;
  lv.ice=true; lv.camTop=-700; lv.music='cumbre'; lv.bossMusic='boss'; lv.dirt=['#bfe0f5','#5f8fb8']; lv.rock=['#a9d3ee','#5a8fba','#e9f7ff']; lv.edge='#2c4f73'; lv.gfilt='hue-rotate(165deg) saturate(0.55) brightness(1.5)'; lv.bgPar=0.08; lv.bgParY=0.05; lv.bgExtra=80; lv.bgOy=40;
  b.block(-460,-600,80,1300);
  stash(b,lv,G,true);
  // la ladera
  b.gnd(-400,1300); b.gnd(1080,900); b.gnd(2800,1200); b.gnd(5000,4200);
  b.sign(180,'El hielo resbala: suelta la dirección antes del borde');
  b.gemRow(280,G-60,6,46); b.enemy('bolin',560,G-40); b.crate(760,G-46,2); b.gemRow(900,G-150,4,50,50);
  b.block(1280,150,520,60); b.haz('drop',1340,210,40,76); b.haz('drop',1500,210,40,76); b.haz('drop',1680,210,40,76);
  b.sign(1160,'Los carámbanos tiemblan antes de caer'); b.gemRow(1320,G-60,9,50); b.enemy('pingu',1860,G-48); b.chest(1920,G,'c1');
  // el paso del viento
  b.sign(1940,'Cuando sople el viento, agáchate con ↓ o espera');
  b.plat(2080,540,150); b.plat(2310,500,150); b.plat(2540,540,150);
  b.zone('wind',1980,60,820,560,{fx:-210,per:5.5,dur:1.8,ph:1}); b.gemRow(2100,480,3,44); b.gemRow(2330,440,3,44); b.gemRow(2560,480,3,44);
  b.enemy('sbat',2350,106); b.block(2250,150,260,50);
  b.check(2880); b.enemy('pingu',3120,G-48); b.block(3300,480,180,120); b.gemRow(3320,420,3,50); b.enemy('bolin',3560,G-40); b.crate(3700,G-46,2); b.crate(3700,G-92,1);
  b.block(3490,360,120,50); b.block(3640,240,100,50);   // escalones de hielo para llegar a la jaula de arriba
  b.block(3760,120,180,60); b.haz('drop',3800,180,40,76); b.haz('drop',3880,180,40,76); b.chest(3930,G,'c2');
  // las corrientes de aire
  b.sign(3840,'Salta a la corriente y mantén ESPACIO para subir');
  b.zone('up',4070,-420,170,1300,{f:430}); b.zone('up',4400,-420,170,1300,{f:430}); b.zone('up',4730,-420,170,1300,{f:430});
  b.plat(4262,430,110); b.plat(4592,390,110); b.plat(4900,440,100);
  b.gemCol(4155,-100,8,66); b.gemCol(4485,-200,9,66); b.gemCol(4815,-100,8,66);
  b.block(4250,-260,130,30); b.chest(4285,-260,'c3',true); lv.secretZones.push({x:4250,y:-420,w:130,h:160,id:'nido'});
  // la avalancha: ya no se corre a pie, se baja a lomos de Témpano (extras.js)
  b.check(5080); b.chest(5200,G,'c5'); b.sign(5300,'Ese ruido... ¡Témpano, el jabalí de hielo, te espera!');
  b.gemRow(7300,G-170,4,46,60);
  // la cima
  b.check(7580); b.chest(7700,G,'c6'); b.sign(7800,'La cima. A Ventisco se le pisa cuando se marea'); b.gemRow(7600,G-60,5,46);
  b.block(9060,-500,200,1100);
  lv.boss=mkBoss('cumbre',8880,G,7960,9060,{name:'Ventisco',sub:'Guardián de la Cumbre Helada',q:['c7','c8'],gy:G,reset:(bb)=>{ bb.x=bb.x0; bb.y=bb.y0; bb.shots=[]; },orbAt:()=>({x:8500,y:G-150})});
  lv.drawBack=()=>{ for(const z of lv.zones){ if(z.kind!=='up') continue; const x=z.x-cam.x, y=z.y-cam.y; if(x>W+60||x+z.w<-60) continue; const gr=g.createLinearGradient(x,0,x+z.w,0); gr.addColorStop(0,'#ffffff00'); gr.addColorStop(0.5,'#ffffff30'); gr.addColorStop(1,'#ffffff00'); g.fillStyle=gr; g.fillRect(x,y,z.w,z.h);
      g.strokeStyle='#ffffffaa'; g.lineWidth=3; g.lineCap='round'; for(let i=0;i<9;i++){ const t=((gt*0.6+i/9)%1), lx=x+20+((i*53)%(z.w-40)), ly=y+z.h-t*z.h; g.globalAlpha=Math.sin(t*Math.PI)*0.9; g.beginPath(); g.moveTo(lx,ly); g.quadraticCurveTo(lx+Math.sin(gt*3+i)*10,ly-30,lx,ly-60); g.stroke(); } g.globalAlpha=1; g.lineCap='butt'; } };
  lv.tick=()=>{ if(Math.random()<0.5) parts.push({x:cam.x+rnd(0,W+200),y:cam.y-10,vx:rnd(-90,-30),vy:rnd(80,160),life:5,max:5,color:'#ffffffcc',size:rnd(2,4),grav:0});
    if(!lv.rideDone && P.x>5420 && P.x<7400 && scene==='play' && typeof startRide==='function') startRide(); };
  b.finish(60,G-60); lv.totalGems += (typeof RIDE_GEMS!=='undefined'?RIDE_GEMS:0); return lv;
}
BOSS.cumbre={ barCol:'#7FC8FF', tip:'Salta por encima cuando ruede. Cuando choque y se maree, ¡písale la cabeza!',
  intro:[{who:'chispa',t:'¡Ventisco! Sin el Orbe de la Constancia lo deja todo a medias... menos enfadarse.'},{who:'chispa',t:'Cuando se haga una bola, salta por encima. Al chocar con la pared se marea: ¡ahí!'}],
  outro:[{who:'cumbre',t:'¡Achís! Perdona el frío, pequeño. Empezaba mil muñecos de nieve y no terminaba ninguno.'},{who:'cumbre',t:'La constancia es dar un paso más aunque resbales. Llévate el Orbe: te lo has ganado paso a paso.'}],
  think(b,dt,speed){ const gy=b.gy, px=P.x+P.w/2, aL=b.arenaL+90, aR=b.arenaR-90;
    if(b.state==='idle'){ b.face=px<b.x?-1:1; if(b.t<=0){ if(b.lastAtk!=='snow'){ b.state='snow'; b.t=0.6/speed; b.n=b.phase+1; b.lastAtk='snow'; } else { b.state='curl'; b.t=0.75/speed; b.n=b.phase>=2?2:1; b.dir=b.x>(b.arenaL+b.arenaR)/2?-1:1; b.face=b.dir; b.lastAtk='roll'; } } }
    else if(b.state==='snow'){ if(b.t<=0){ const tt=0.9; b.shots.push({x:b.x+b.face*50,y:b.y-150,vx:(px-b.x)/tt,vy:-700,g:1600,t:0,r:17,land:gy-8,col:'#EAF6FF',onLand:s=>burst(s.x,gy,10,'#fff',200,0.4,4,500)}); Sfx.play('toss'); b.n--; if(b.n>0) b.t=0.5/speed; else { b.state='idle'; b.t=1.2/speed; } } }
    else if(b.state==='curl'){ if(b.t<=0){ b.state='roll'; Sfx.play('roll'); } }
    else if(b.state==='roll'){ b.x+=b.dir*(470+b.phase*40)*speed*dt; b.rot=(b.rot||0)+b.dir*dt*12; if(Math.random()<0.6) parts.push({x:b.x-b.dir*40,y:gy-6,vx:-b.dir*80,vy:-80,life:0.35,max:0.35,color:'#fff',size:5,grav:300});
      if((b.dir>0&&b.x>=aR)||(b.dir<0&&b.x<=aL)){ b.x=clamp(b.x,aL,aR); addShake(16); Sfx.play('slam'); burst(b.x+b.dir*60,gy-60,24,'#fff',320,0.5,6,500); b.n--; if(b.n>0){ b.dir=-b.dir; b.state='curl'; b.t=0.55/speed; } else { b.state='dizzy'; b.t=3.0; b.face=-b.dir; } } }
    else if(b.state==='dizzy'){ if(b.t<=0){ b.state='idle'; b.t=0.6/speed; } } },
  weak(b){ return b.state==='dizzy' ? {x:b.x-80,y:b.y-210,w:160,h:92} : null; },
  body(b){ return b.state==='dizzy' ? null : (b.state==='roll'?{x:b.x-56,y:b.y-108,w:112,h:108}:{x:b.x-62,y:b.y-150,w:124,h:150}); },
  head(b){ return {x:b.x,y:b.y-225}; },
  draw(b,x,y){ const ball=b.state==='roll'||b.state==='curl'; const mood=b.dead?'happy':(b.hitT>0?'hurt':(b.state==='dizzy'||b.state==='stun'?'dizzy':(b.state==='idle'?'':'atk')));
    if(ball){ const sh=b.state==='curl'?Math.sin(gt*60)*3:0; if(b.state==='curl') outlined(b.dir>0?'» » »':'« « «',W/2,y-200,40,'#fff','#4a7fb5','center',6);
      if(!spr(IMG.b_cumbre_ball,x+sh,y+4,120,false,1,1,b.rot||0)){ g.save(); g.translate(x+sh,y-56); g.rotate(b.rot||0); g.fillStyle='#F4FBFF'; g.beginPath(); g.arc(0,0,58,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke(); g.strokeStyle='#9fd0ff'; g.lineWidth=6; g.beginPath(); g.arc(0,0,34,0.4,2.6); g.stroke(); g.beginPath(); g.arc(0,0,44,3.4,5.2); g.stroke(); g.restore(); } return; }
    const bob=b.state==='idle'?Math.sin(gt*3)*4:0;
    if(!bossSprite(b,mood,x,y+8,250+bob,b.face>0)){ g.save(); g.translate(x,y);
      g.fillStyle=b.hitT>0.45?'#cfe9ff':'#F4FBFF'; g.beginPath(); g.moveTo(-78,0); g.quadraticCurveTo(-100,-130,-56,-190); g.quadraticCurveTo(0,-235,56,-190); g.quadraticCurveTo(100,-130,78,0); g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke();
      g.fillStyle='#9fd0ff'; g.beginPath(); g.ellipse(0,-150,46,36,0,0,7); g.fill(); const f=b.face;
      g.fillStyle='#fff'; g.beginPath(); g.arc(-18+f*8,-158,12,0,7); g.arc(20+f*8,-158,12,0,7); g.fill(); g.fillStyle=C.ink; if(mood==='dizzy'){ g.lineWidth=3; for(const ex of [-18+f*8,20+f*8]){ g.beginPath(); g.arc(ex,-158,7,0,5); g.stroke(); } } else { g.beginPath(); g.arc(-16+f*12,-156,5,0,7); g.arc(22+f*12,-156,5,0,7); g.fill(); }
      g.strokeStyle=C.ink; g.lineWidth=4; g.beginPath(); if(b.dead) g.arc(f*8,-140,16,0.2,Math.PI-0.2); else g.arc(f*8,-124,14,Math.PI+0.3,-0.3); g.stroke();
      g.fillStyle='#5a8fba'; g.beginPath(); g.moveTo(-40,-205); g.lineTo(-52,-246); g.lineTo(-22,-216); g.fill(); g.beginPath(); g.moveTo(40,-205); g.lineTo(52,-246); g.lineTo(22,-216); g.fill(); g.restore(); }
    if(b.state==='dizzy'){ const wk=this.weak(b); hint(wk.x+wk.w/2-cam.x,wk.y-cam.y-40,'¡Ahora! Salta sobre su cabeza'); } },
  drawShot(s,sx,sy){ g.fillStyle='#F4FBFF'; g.beginPath(); g.arc(sx,sy,17,0,7); g.fill(); g.strokeStyle='#5a8fba'; g.lineWidth=3; g.stroke(); g.fillStyle='#cfe9ff'; g.beginPath(); g.arc(sx-5,sy-5,6,0,7); g.fill(); },
};

// ============================================================
//  MUNDO 5 — GRUTA DE CRISTAL (oscuridad, cristales y vagoneta)
// ============================================================
addQuestions('gruta',[
 {id:'g1',ej:"Fue el primer juego que llenó los salones recreativos de gente con monedas en la mano.",tema:1,cat:'Videojuegos',card:'El primer éxito',q:'¿Cuál fue el primer videojuego que triunfó en los salones recreativos, en 1972?',ok:'Pong',ko:['Fortnite','Minecraft'],exp:'Pong, de Atari, era un tenis de mesa con dos barras y un cuadradito. Tan sencillo que cualquiera podía jugar al momento.'},
 {id:'g2',ej:"Justo lo que estás haciendo ahora con Nilo.",tema:1,cat:'Videojuegos',card:'Los géneros',q:'¿Qué es un juego de plataformas?',ok:'Uno en el que avanzas saltando entre plataformas y esquivando obstáculos',ko:['Uno que solo se juega en el móvil','Uno de preguntas y respuestas'],exp:'Como este mismo: correr, saltar y medir bien cada salto. Es uno de los géneros más antiguos y queridos.'},
 {id:'g3',ej:"En la caja de un juego ves un número grande, como un 7 o un 12, y unos dibujitos.",tema:1,cat:'Videojuegos',card:'El código PEGI',q:'¿Qué indica el código PEGI de la caja de un videojuego?',ok:'La edad recomendada y el tipo de contenido',ko:['El precio máximo del juego','Las horas que dura la historia'],exp:'PEGI 3, 7, 12, 16 y 18. Va acompañado de iconos que avisan de violencia, miedo, compras o juego en línea.'},
 {id:'g4',ej:"El tendero que te vende pociones o el aldeano que te da una misión.",tema:1,cat:'Videojuegos',card:'El PNJ',q:'En un videojuego, ¿qué es un PNJ?',ok:'Un personaje que no controla ningún jugador',ko:['El jugador con más puntos','Una partida guardada'],exp:'Personaje No Jugador (NPC en inglés): tenderos, aldeanos o guías que controla el propio juego.'},
 {id:'g5',ej:"Los pilotos practican en un simulador antes de subirse a un avión de verdad.",tema:1,cat:'Videojuegos',card:'Serious games',q:'¿Qué es un "serious game"?',ok:'Un juego creado para aprender o entrenar, no solo para entretener',ko:['Un juego sin colores ni música','Un juego solo para adultos'],exp:'Simuladores de vuelo, juegos para aprender idiomas o para entrenar a personal sanitario: jugar en serio.'},
 {id:'g6',ej:"Estadios llenos, equipos con camiseta y miles de personas viendo una final... de un videojuego.",tema:1,cat:'Videojuegos',card:'Los eSports',q:'¿Qué son los eSports?',ok:'Competiciones organizadas de videojuegos',ko:['Deportes que se practican con casco','Videojuegos solo de fútbol'],exp:'Equipos profesionales, ligas, entrenadores y público. Trabajan estrategia, comunicación y trabajo en equipo.'},
 {id:'g7',ej:"Si acercas mucho la cara a la pantalla ves cuadraditos diminutos de color.",tema:1,cat:'Videojuegos',card:'Los píxeles',q:'¿Qué es un píxel?',ok:'El punto más pequeño de una imagen en pantalla',ko:['Un enemigo muy pequeño','Un tipo de mando antiguo'],exp:'Las imágenes digitales son mosaicos de puntos de color. El "pixel art" los deja a la vista a propósito.'},
 {id:'g8',ej:"Tienes que mover tres cajas en el orden correcto para abrir la puerta.",tema:1,cat:'Videojuegos',card:'Jugar y aprender',q:'¿Qué habilidad se entrena al resolver puzles en un videojuego?',ok:'El pensamiento lógico y la resolución de problemas',ko:['Solo la rapidez de los dedos','Ninguna: solo se pasa el rato'],exp:'Probar, fallar, cambiar de plan y volver a intentar. Eso es justo lo que hace quien investiga o programa.'},
]);
loadImgs(['gruta_bg'],'jpg');
loadImgs(['topo','topo_atk','topo_ko','gbat','gbat_atk','gbat_ko','babosa','babosa_atk','babosa_ko','gruta_cart','gruta_crystal','b_gruta','b_gruta_atk','b_gruta_hurt','b_gruta_dizzy','b_gruta_happy']);
Sfx.addFile('gruta','assets/music_gruta.mp3');
SPEAKERS.gruta=['Don Topo','#C9B8FF'];
EDEF.topo={ai:'mole',w:44,h:44,dh:62,col:'#8b6a4a',angry:e=>e.mode==='up'||e.mode==='out',foot:6};
EDEF.gbat={ai:'hang',w:42,h:36,dh:58,col:'#6a5acd',angry:e=>e.mode==='warn'||e.mode==='dive',foot:12};
EDEF.babosa={ai:'bud',w:50,h:32,vx:-40,dh:50,col:'#7BE0C3',guard:e=>(e.mode==='alert'||e.mode==='charge')?1:0,glow:()=>true,glowCol:'#7BE0C355',foot:4};

function updateCart(dt){ const c=L.cart; if(!c) return;
  if(!P.cartOn && P.x>c.x0 && P.x<c.x1 && P.onGround){ P.cartOn=true; P.rolling=0; if(!c.told){ c.told=true; banner={title:'¡VAGONETA!',sub:'ESPACIO salta · ↓ agacha · F dispara a las dianas',t:2.4}; } Sfx.play('slam'); addShake(8); }
  if(P.cartOn){ if(P.x>=c.x1){ P.cartOn=false; P.vx=260; P.vy=-520; floatText(P.x,P.y-40,'¡Fin del trayecto!',C.cream); Sfx.play('crate'); burst(P.x,P.y+P.h,14,'#C98A5B',260,0.5,5,600); }
    else { for(const m of c.cps) if(P.x>m.x && L.cp.x<m.x){ L.cp={x:m.x,y:m.y}; floatText(P.x,P.y-50,'¡Punto de control!',C.mint); Sfx.play('check'); }
      if(P.onGround && Math.random()<0.5) parts.push({x:P.x+rnd(0,10),y:P.y+P.h,vx:rnd(-160,-60),vy:rnd(-120,-20),life:0.3,max:0.3,color:'#FFD166',size:3,grav:400}); } } }
function drawCart(x,y){ if(ok(IMG.gruta_ncart)) return; if(spr(IMG.gruta_cart,x,y+10,62)) return; g.fillStyle='#8B5A2B'; g.beginPath(); g.moveTo(x-38,y-30); g.lineTo(x+38,y-30); g.lineTo(x+30,y-2); g.lineTo(x-30,y-2); g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3.5; g.stroke(); g.strokeStyle='#C98A5B'; g.beginPath(); g.moveTo(x-34,y-18); g.lineTo(x+34,y-18); g.stroke();
  for(const wx of [-20,20]){ g.fillStyle='#555a6a'; g.beginPath(); g.arc(x+wx,y+2,10,0,7); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; g.stroke(); g.beginPath(); g.moveTo(x+wx,y+2); g.lineTo(x+wx+Math.cos(gt*14)*9,y+2+Math.sin(gt*14)*9); g.stroke(); } }

function makeGruta(){
  const lv=baseLevel('gruta',8300), b=LB(lv), G=600;
  lv.dark=0.84; lv.lightR=270; lv.camTop=-500; lv.music='gruta'; lv.bossMusic='boss'; lv.dirt=['#4a3d6b','#1c1530']; lv.rock=['#4b3f78','#231a45','#8d7bd6']; lv.edge='#120c26'; lv.gfilt='hue-rotate(40deg) saturate(0.6) brightness(0.75)'; lv.bgPar=0.08; lv.bgParY=0.05; lv.bgExtra=80; lv.bgOy=40;
  b.block(-460,-600,80,1300); b.block(-400,-700,8700,720); // techo de la gruta (y=20)
  b.gnd(-400,1500); b.gnd(1280,1000); b.gnd(2460,1140); b.gnd(3760,640); b.gnd(4580,500); b.gnd(5240,400); b.gnd(5800,2500);
  stash(b,lv,G,false);
  b.sign(170,'Toca las luciérnagas: se encienden y ya no se apagan');
  b.light(330,470); b.light(1010,470); b.gemRow(380,G-60,6,46); b.enemy('babosa',620,G-32);
  b.block(480,20,320,150); b.haz('drop',540,170,40,76); b.haz('drop',700,170,40,76);
  b.gemRow(1120,440,3,50,30); b.enemy('topo',1500,G-44);
  b.block(1620,500,180,100); b.block(1800,410,200,190); b.light(1900,290); b.gemRow(1640,440,3,50); b.gemRow(1820,350,3,56); b.chest(2040,G,'g1');
  b.block(1880,20,330,120); b.enemy('gbat',2100,140); b.enemy('topo',2180,G-44); b.gemRow(2300,440,3,50,30);
  b.check(2540); b.light(2640,460); b.chest(2760,G,'g2'); b.enemy('gbat',2860,20); b.enemy('babosa',2920,G-32); b.sign(3020,'Vagoneta: ESPACIO salta, ↓ agacha y F dispara a las dianas');
  // la vagoneta
  lv.cart={x0:3110,x1:5880,cps:[{x:3790,y:G-60},{x:4620,y:G-60},{x:5270,y:G-60}]};
  const low=(x,w=120)=>{ b.haz('low',x,G-150,w,114); b.gemRow(x+10,G-22,3,44); };
  b.gemRow(3200,G-60,6,54); b.gemRow(3560,G-150,5,56,60); low(4000); b.gemRow(4160,G-60,4,54); b.gemRow(4380,G-150,5,56,60);
  low(4790); b.gemRow(5060,G-150,5,56,60); low(5400,100); b.gemRow(5620,G-150,5,56,60);
  for(const x of [3160,3900,4700,5320,5850]) b.light(x,400,170);   /* luciérnagas espaciadas: la oscuridad solo llega si te entretienes */
  // después del trayecto
  b.check(6000); b.light(6100,460); b.chest(6200,G,'g3'); b.enemy('topo',6380,G-44); b.chest(6520,G,'g5'); b.sign(6620,'Don Topo asoma por cinco agujeros. Písale antes de que se esconda');
  // secreto: repisa alta a oscuras
  b.block(6260,250,200,30); b.chest(6330,250,'g6',true); b.plat(6090,380,110); lv.secretZones.push({x:6260,y:120,w:200,h:130,id:'repisa'});
  b.block(8040,-500,260,1100);
  lv.holes=[6900,7120,7340,7560,7780];
  lv.boss=mkBoss('gruta',7340,G,6740,8040,{name:'Don Topo',sub:'Guardián de la Gruta de Cristal',q:['g7','g8'],gy:G,hole:2,lx:7340,ly:380,lr:1500,reset:(bb)=>{ bb.shots=[]; bb.state='hide'; bb.t=1; },orbAt:()=>({x:7340,y:G-150})});
  lv.drawBack=()=>{ for(const hx of lv.holes){ const x=hx-cam.x; if(x<-100||x>W+100) continue; g.fillStyle='#120c26'; g.beginPath(); g.ellipse(x,G-cam.y+2,56,14,0,0,7); g.fill(); g.strokeStyle='#6b5a8a'; g.lineWidth=4; g.beginPath(); g.ellipse(x,G-cam.y+2,56,14,0,Math.PI,0); g.stroke(); }
    const c=lv.cart; g.strokeStyle='#6b5a8a'; g.lineWidth=4; const y=G-cam.y-3; for(const s of lv.solids){ if(s.kind||s.x>c.x1||s.x+s.w<c.x0) continue; const x0=Math.max(s.x,c.x0)-cam.x, x1=Math.min(s.x+s.w,c.x1)-cam.x; if(x1<0||x0>W) continue; const ri=IMG.gruta_rail; if(ok(ri)){ const rh=30, rw=rh*ri.naturalWidth/ri.naturalHeight*0.9; g.save(); g.beginPath(); g.rect(x0,y-40,x1-x0,60); g.clip(); for(let xx=Math.floor((Math.max(s.x,c.x0))/rw)*rw-cam.x; xx<x1; xx+=rw) g.drawImage(ri,xx-2,y-rh+12,rw+4,rh); g.restore(); } else { g.beginPath(); g.moveTo(x0,y); g.lineTo(x1,y); g.stroke(); } } };
  return b.finish(60,G-60);
}
BOSS.gruta={ barCol:'#B48CFF', tip:'Mira dónde tiembla la tierra y písale la cabeza en cuanto asome.',
  intro:[{who:'chispa',t:'¡Don Topo! Sin el Orbe del Ingenio ya no inventa nada: solo esconde cosas en agujeros.'},{who:'chispa',t:'Fíjate en qué agujero tiembla la tierra. Asoma, tira una piedra y se esconde. ¡Sé más rápido!'}],
  outro:[{who:'gruta',t:'¡Ay, mi cabeza! Y qué bien pensado lo tuyo, zorrito: mirar, esperar y ¡zas!'},{who:'gruta',t:'Eso es ingenio. Yo lo había enterrado tan hondo que ni yo lo encontraba. Toma el Orbe y enciende la gruta.'}],
  think(b,dt,speed){ const gy=b.gy, H2=L.holes, px=P.x+P.w/2;
    if(b.state==='idle'){ b.state='hide'; b.t=0.8; }
    if(b.state==='hide'){ if(b.t<=0){ let h; do{ h=Math.floor(Math.random()*5); }while(h===b.hole); b.hole=h; b.x=H2[h]; b.decoy=b.phase>=2?((h+2+Math.floor(Math.random()*2))%5):-1; b.state='peek'; b.t=0.75/speed; Sfx.play('roll'); } }
    else if(b.state==='peek'){ for(const hx of [H2[b.hole]].concat(b.decoy>=0?[H2[b.decoy]]:[])) if(Math.random()<0.6) parts.push({x:hx+rnd(-40,40),y:gy-2,vx:rnd(-60,60),vy:rnd(-220,-80),life:0.4,max:0.4,color:'#8b6a4a',size:rnd(3,6),grav:700}); if(b.t<=0){ b.state='up'; b.t=(2.0-b.phase*0.2); b.thrown=false; b.face=px<b.x?-1:1; Sfx.play('slam'); } }
    else if(b.state==='up'){ b.face=px<b.x?-1:1; if(!b.thrown && b.t<(1.2-b.phase*0.2)){ b.thrown=true; const n=b.phase>=3?2:1; for(let i=0;i<n;i++){ const tt=0.85+i*0.3; b.shots.push({x:b.x,y:gy-120,vx:(px-b.x)/tt,vy:-720,g:1700,t:0,r:15,land:gy-8,col:'#8b7a6a',onLand:s=>burst(s.x,gy,8,'#8b7a6a',200,0.4,4,500)}); } Sfx.play('toss'); } if(b.t<=0){ b.state='hide'; b.t=0.7/speed; } } },
  weak(b){ return b.state==='up' ? {x:b.x-70,y:b.y-138,w:140,h:86} : null; },
  body(){ return null; },
  head(b){ return {x:b.x,y:b.y-170}; },
  onHit(b){ b.state='hide'; b.t=0.9; },
  draw(b,x,y){ const out=b.state==='up'||b.state==='stun'||b.dead; if(b.state==='peek'){ for(const h of [b.hole,b.decoy]) if(h>=0) hintBubble(L.holes[h]-cam.x,y-40+Math.sin(gt*30)*2); return; } if(!out) return;
    const mood=b.dead?'happy':(b.hitT>0?'hurt':(b.state==='stun'?'dizzy':(b.thrown?'':'atk'))); const rise=b.state==='up'?Math.min(1,(1.55-b.phase*0.2-b.t)/0.12):1;
    g.save(); g.beginPath(); g.rect(x-140,y-400,280,402); g.clip(); const oy=(1-rise)*130;
    if(!bossSprite(b,mood,x,y+60+oy,210,b.face>0)){ g.translate(x,y+oy); g.fillStyle=b.hitT>0.45?'#fff':'#8b6a4a'; g.beginPath(); g.moveTo(-58,10); g.quadraticCurveTo(-66,-90,-30,-122); g.quadraticCurveTo(0,-140,30,-122); g.quadraticCurveTo(66,-90,58,10); g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=5; g.stroke();
      const f=b.face; g.fillStyle='#f3c7a8'; g.beginPath(); g.ellipse(f*22,-70,22,15,0,0,7); g.fill(); g.stroke(); g.fillStyle='#ff8fa3'; g.beginPath(); g.arc(f*40,-72,7,0,7); g.fill();
      g.fillStyle='#FFD166'; rr(-34,-132,68,22,8); g.fill(); g.stroke(); g.fillStyle='#fff'; g.beginPath(); g.arc(0,-136,8,0,7); g.fill(); g.stroke();
      g.fillStyle=C.ink; if(mood==='dizzy'){ g.lineWidth=3; for(const ex of [-14+f*6,14+f*6]){ g.beginPath(); g.arc(ex,-94,6,0,5); g.stroke(); } } else { g.beginPath(); g.arc(-12+f*8,-94,4.5,0,7); g.arc(14+f*8,-94,4.5,0,7); g.fill(); } }
    g.restore();
    if(b.state==='up' && !b.dead){ const wk=this.weak(b); g.strokeStyle='#FFE066'; g.lineWidth=4; g.globalAlpha=0.5+0.5*Math.sin(gt*12); g.beginPath(); g.arc(wk.x+wk.w/2-cam.x,wk.y+wk.h/2-cam.y,56,0,7); g.stroke(); g.globalAlpha=1; } },
  drawShot(s,sx,sy){ g.fillStyle='#8b7a6a'; g.beginPath(); for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+s.t*5, r=i%2?12:16; g.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.5; g.stroke(); },
};

// ============================================================
//  MUNDO 6 — CASTILLO GRIS (prensas, plataformas fantasma y el Sr. Aburrido)
// ============================================================
addQuestions('castillo',[
 {id:'k1',ej:"Un nivel demasiado fácil aburre. Uno imposible desespera.",tema:3,cat:'Gamificación',card:'El reto justo',q:'¿Cuándo engancha más un reto?',ok:'Cuando es difícil pero alcanzable',ko:['Cuando es imposible','Cuando no cuesta nada'],exp:'Es el estado de "flujo": si es muy fácil aburre, y si es demasiado difícil frustra. El punto medio atrapa.'},
 {id:'k2',ej:"Te caes al vacío por décima vez... y en la undécima lo consigues.",tema:1,cat:'Videojuegos',card:'Equivocarse',q:'En un videojuego, ¿qué pasa cuando fallas?',ok:'Lo vuelves a intentar y aprendes del error',ko:['Se acaba todo para siempre','Te bajan la nota'],exp:'El error es parte del juego. Por eso jugar enseña a perseverar: cada intento te deja un poco más cerca.'},
 {id:'k3',ej:"Un directo donde solo habla una persona una hora, sin preguntar nada, se hace eterno.",tema:2,cat:'Streaming',card:'Enseñar en directo',q:'¿Qué necesita un buen directo educativo?',ok:'Un objetivo claro e interacción con quien lo ve',ko:['Durar muchas horas','Tener muchos efectos de sonido'],exp:'Saber qué se quiere enseñar y dejar que la audiencia pregunte y participe. Lo demás es adorno.'},
 {id:'k4',ej:"Cuatro compañeros tenéis que levantar un castillo entre todos antes de que acabe la clase.",tema:4,cat:'Minecraft Education',card:'Aprender construyendo',q:'¿Qué se trabaja al construir en equipo en Minecraft Education?',ok:'Colaboración, planificación y creatividad',ko:['Solo la velocidad con el ratón','Memorizar bloques'],exp:'Repartir tareas, ponerse de acuerdo y resolver problemas juntos: competencias que valen dentro y fuera del juego.'},
 {id:'k5',ej:"Puedes ir por el camino del bosque o por el del lago. Tú decides.",tema:3,cat:'Gamificación',card:'Elegir camino',q:'¿Por qué es bueno que el jugador pueda elegir?',ok:'Porque sentir que decides aumenta la motivación',ko:['Porque así no hay reglas','Porque nadie se equivoca'],exp:'La autonomía es uno de los grandes motores de la motivación: elegir misión, orden o manera de resolver.'},
 {id:'k6',ej:"Llevas tres horas jugando sin moverte y aún no has merendado.",tema:1,cat:'Videojuegos',card:'Jugar con cabeza',q:'¿Qué es jugar de forma saludable?',ok:'Combinar el juego con descanso, deporte y otras actividades',ko:['Jugar sin parar hasta terminar','No jugar nunca a nada'],exp:'El juego es estupendo dentro de un día variado: dormir bien, moverse, estar con gente y también jugar.'},
 {id:'k7',ej:"Al acabar el curso los puntos se olvidan. ¿Qué es lo que se queda?",tema:3,cat:'Gamificación',card:'Lo importante',q:'En una clase gamificada, ¿qué es lo más importante?',ok:'Lo que se aprende por el camino',ko:['Quién queda primero','Cuántas insignias hay'],exp:'Los puntos y las medallas son el medio. El fin es aprender y pasarlo bien aprendiendo.'},
 {id:'k8',ej:"Acabas de jugar a esto y, sin darte cuenta, has aprendido un montón de cosas.",tema:3,cat:'Gamificación',card:'El sexto orbe',q:'¿Qué pasa cuando aprender se parece a jugar?',ok:'Que apetece seguir aprendiendo',ko:['Que se aprende menos','Que ya no hace falta esforzarse'],exp:'Curiosidad, imaginación, valor, constancia e ingenio. Con los cinco juntos aparece el sexto: la alegría de aprender.'},
]);
loadImgs(['castillo_bg'],'jpg');
loadImgs(['ficha','ficha_ko','reloj','reloj_atk','reloj_ko','castillo_crusher','b_castillo','b_castillo_atk','b_castillo_hurt','b_castillo_dizzy','b_castillo_happy']);
Sfx.addFile('castillo','assets/music_castillo.mp3');
SPEAKERS.castillo=['Sr. Aburrido','#b9bccb'];
EDEF.ficha={ai:'flutter',w:40,h:44,dh:58,col:'#d9dbe6',col2:'#9aa0b5',pose:e=>({rot:Math.sin(e.t*4)*0.25}),foot:6,sp:60};
EDEF.reloj={ai:'bud',w:46,h:44,vx:-70,dh:62,col:'#9aa0b5',col2:'#E0245E',guard:e=>(e.mode==='alert'||e.mode==='charge')?1:0,foot:4};

const CAST_D=8300;   // tramo nuevo del castillo (castillo2.js), entre la galería y la antesala
function makeCastillo(){
  const lv=baseLevel('castillo',7900+CAST_D), b=LB(lv), G=600;
  lv.camTop=-500; lv.music='castillo'; lv.bossMusic='boss_final'; lv.dirt=['#7d8091','#34363f']; lv.rock=['#7b7f90','#3f4250','#b9bccb']; lv.edge='#23252e'; lv.gfilt='grayscale(1) brightness(0.9)'; lv.bgPar=0.08; lv.bgParY=0.05; lv.bgExtra=80; lv.bgOy=40; lv.platTop=0.3;
  b.block(-460,-600,80,1300);
  const cr=(x,gy=G,ph=0,per=2.6)=>b.haz('crusher',x,gy-340,110,150,{travel:190,per,ph,k:0});
  b.gnd(-400,1200); b.gnd(1000,900); b.gnd(2700,1100); b.gnd(5900+CAST_D,2000); if(typeof castilloExtra==='function') castilloExtra(lv,b,G);
  stash(b,lv,G,false);
  b.sign(170,'Las prensas bajan a ritmo fijo: pasa cuando suben');
  b.gemRow(280,G-60,4,46); cr(520); b.gemRow(650,G-60,3,46); b.enemy('reloj',700,G-44);
  b.blink(850,560,110,3.2,0,0.62); b.gemRow(862,500,2,50);
  b.check(1080); cr(1260,G,0); cr(1480,G,1.3); b.gemRow(1280,G-40,2,40); b.gemRow(1500,G-40,2,40); b.enemy('ficha',1400,260); b.chest(1700,G,'k1'); b.enemy('reloj',1800,G-44);
  // puente fantasma
  b.sign(1830,'Las plataformas fantasma parpadean antes de irse');
  b.blink(1960,540,120,3.4,0,0.6); b.blink(2140,500,120,3.4,0.5,0.6); b.blink(2320,540,120,3.4,0,0.6); b.blink(2500,500,120,3.4,0.5,0.6);
  b.gemRow(1980,480,2,50); b.gemRow(2160,440,2,50); b.gemRow(2340,480,2,50); b.gemRow(2520,440,2,50); b.enemy('ficha',2250,240);
  b.check(2780); b.chest(2900,G,'k2'); cr(3060,G,0,2.2); cr(3280,G,0.8,2.2); cr(3500,G,1.6,2.2); b.gemRow(3180,G-60,2,40); b.gemRow(3400,G-60,2,40); b.enemy('reloj',3660,G-44);
  // la escalinata y la galería alta
  b.block(3800,480,200,120); b.block(4000,360,200,240); b.block(4200,240,200,360); b.block(4400,240,800,110);
  b.gemRow(3840,420,3,50); b.gemRow(4040,300,3,50); b.gemRow(4240,180,3,50);
  b.check(4470,240); cr(4640,240,0); b.enemy('reloj',4800,240-44); cr(4960,240,1.2); b.chest(5100,240,'k3'); b.enemy('ficha',4800,-80);
  b.mover(5270,300,120,0,110,3.2,0); b.mover(5480,440,120,90,0,3,0.3); b.mover(5700,520,120,0,-70,3,0.6); b.gemRow(5290,160,2,50); b.gemRow(5500,380,2,50); b.gemRow(5720,400,2,50);
  // secreto: bajo la galería
  b.gnd(4400,720); b.chest(4900,G,'k5',true); b.gemRow(4560,G-60,6,50); lv.secretZones.push({x:4480,y:400,w:640,h:200,id:'sotano'}); b.blink(5160,560,90,3,0,0.6);
  // antesala y salón del trono
  b.check(5980+CAST_D); b.chest(6100+CAST_D,G,'k6'); b.sign(6220+CAST_D,'El salón del trono. Esquiva sus deberes y espera a que le entre el sueño'); b.gemRow(6000+CAST_D,G-60,5,46);
  b.block(7660+CAST_D,-500,240,1100);
  lv.boss=mkBoss("castillo",7300+CAST_D,G-300,6460+CAST_D,7660+CAST_D,{name:'Sr. Aburrido',sub:'El que olvidó cómo se juega',q:['k7','k8'],gy:G,reset:(bb)=>{ bb.x=bb.x0; bb.y=bb.y0; bb.shots=[]; bb.marks=[]; },marks:[],orbAt:(bb)=>({x:(bb.arenaL+bb.arenaR)/2,y:bb.gy-150}),onDead:()=>{}}); if(typeof torreBuild==='function') torreBuild(lv,b,G);
  return b.finish(60,G-60);
}
BOSS.castillo={ barCol:'#9aa0b5', tip:'Esquiva los deberes y salta sus bostezos. Cuando se duerma, ¡písale la chistera!',
  intro:[{who:'aburrido2',t:'¿Tú otra vez? Aquí no se juega. Aquí se copia, se calla y se bosteza. Aaaaah...'},{who:'chispa',t:'¡Ánimo, Nilo! Esquiva sus deberes. Tanto aburrir da sueño: cuando se duerma, salta sobre su chistera.'}],
  outro:[{who:'aburrido2',t:'Ji... ji, ji. ¡Para, que me haces cosquillas! Hacía cien años que nadie jugaba conmigo.'},{who:'chispa',t:'¡Mira! El sexto orbe. Nace cuando se juntan los otros cinco: es el Orbe de la Alegría.'}],
  think(b,dt,speed){ const gy=b.gy, px=P.x+P.w/2, top=gy-300;
    for(let i=b.marks.length-1;i>=0;i--){ const m=b.marks[i]; m.t-=dt; if(m.t<=0){ b.shots.push({x:m.x,y:gy-700,vx:0,vy:520*speed,t:0,r:17,land:gy-10,col:'#d9dbe6',paper:true,onLand:s=>burst(s.x,gy,8,'#d9dbe6',200,0.4,4,500)}); b.marks.splice(i,1); } }
    if(b.state==='idle'){ b.y=lerp(b.y,top+Math.sin(b.at*2)*14,dt*3); b.x=clamp(lerp(b.x,px,dt*0.7),b.arenaL+120,b.arenaR-120); b.face=px<b.x?-1:1;
      if(b.t<=0){ b.k=(b.k||0)+1; if(b.k%(b.phase>=3?3:2)!==0){ b.state='rain'; b.t=1.5/speed; const n=3+b.phase; for(let i=0;i<n;i++) b.marks.push({x:clamp(px+(i-(n-1)/2)*150+rnd(-30,30),b.arenaL+40,b.arenaR-40),t:0.75+i*0.16}); Sfx.play('ko'); } else { b.state='down'; b.t=0.9; } } }
    else if(b.state==='rain'){ b.y=lerp(b.y,top,dt*3); if(b.t<=0){ b.state='idle'; b.t=0.7/speed; } }
    else if(b.state==='down'){ b.y=lerp(b.y,gy-150,dt*4); if(b.t<=0){ b.state='yawn'; b.t=0.7/speed; Sfx.play('boss'); } }
    else if(b.state==='yawn'){ if(b.t<=0){ for(const d of [-1,1]) b.shots.push({x:b.x+d*80,y:gy-20,vx:d*360*speed,vy:0,t:0,r:20,life:2.2,col:'#b9bccb',wave:true}); if(b.phase>=2) for(const d of [-1,1]) b.shots.push({x:b.x+d*80,y:gy-20,vx:d*230*speed,vy:0,t:0,r:20,life:2.6,col:'#b9bccb',wave:true}); addShake(10); Sfx.play('slam'); b.state='sleep2'; b.t=3.2; } }
    else if(b.state==='sleep2'){ b.y=lerp(b.y,gy-112,dt*3); if(b.t<=0){ b.state='idle'; b.t=0.8/speed; } } },
  weak(b){ return b.state==='sleep2' ? {x:b.x-76,y:b.y-128,w:152,h:86} : null; },
  body(b){ return (b.state==='down'||b.state==='yawn') ? {x:b.x-80,y:b.y-50,w:160,h:110} : null; },
  head(b){ return {x:b.x,y:b.y-150}; },
  draw(b,x,y){ for(const m of b.marks){ const mx=m.x-cam.x; g.fillStyle=`rgba(224,36,94,${0.12+0.1*Math.sin(gt*20)})`; g.fillRect(mx-22,0,44,b.gy-cam.y); hintBubble(mx,b.gy-cam.y-30); }
    const mood=b.dead?'happy':(b.hitT>0?'hurt':(b.state==='sleep2'||b.state==='stun'?'dizzy':(b.state==='idle'?'':'atk')));
    g.save(); if(b.dead && !ok(IMG.b_castillo_happy)) g.filter=`hue-rotate(${Math.round(gt*60)%360}deg) saturate(2.2) brightness(1.15)`; else if(b.hitT>0.45) g.filter='brightness(1.8)';
    const sq=b.state==='yawn'?1+Math.sin(gt*30)*0.04:1;
    if(!spr(IMG['b_castillo'+(mood?'_'+mood:'')],x,y+70,230*sq,b.face>0) && !spr(IMG.b_castillo,x,y+70,230*sq,b.face>0)) drawAburrido(x,y-30,1.15*sq);
    g.restore();
    if(b.state==='sleep2'){ for(let i=0;i<3;i++){ const t=((gt*0.6+i/3)%1); outlined('z',x+50+t*50,y-110-t*70,18+t*16,'#fff','#555a6a','center',4); } const wk=this.weak(b); hint(wk.x+wk.w/2-cam.x,wk.y-cam.y-50,'¡Ahora! Salta sobre su chistera'); }
    if(b.state==='yawn') outlined('AAAAH...',x,y-150,30,'#fff','#555a6a','center',6); },
  drawShot(s,sx,sy){ if(s.wave){ g.strokeStyle='#e9ebf5'; g.lineWidth=5; g.globalAlpha=0.85; for(let i=0;i<3;i++){ g.beginPath(); g.arc(sx-Math.sign(s.vx)*i*12,sy+4,20+i*7,Math.PI*1.1,Math.PI*1.9); g.stroke(); } g.globalAlpha=1; outlined('z',sx,sy-34,20,'#fff','#555a6a','center',4); return; }
    g.save(); g.translate(sx,sy); g.rotate(Math.sin(s.t*6)*0.4); g.fillStyle='#f4f4f8'; g.fillRect(-15,-19,30,38); g.strokeStyle=C.ink; g.lineWidth=2.5; g.strokeRect(-15,-19,30,38); g.strokeStyle='#9aa0b5'; g.lineWidth=2; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(-9,-11+i*8); g.lineTo(9,-11+i*8); g.stroke(); } g.fillStyle=C.danger; g.font='800 12px sans-serif'; g.textAlign='center'; g.fillText('0',7,-8); g.restore(); },
};


window.__BOSS=BOSS;
requestAnimationFrame(frame);
