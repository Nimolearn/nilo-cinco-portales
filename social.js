// Nilo y los Cinco Portales: ficha de jugador, repaso jugable al acabar cada mundo, reflexión y clasificación.
// Comparte el ámbito global con index.html y mundos.js.

// Dirección del guardado común (Apps Script de la hoja de Google). Vacía = solo en este dispositivo.
const NET_URL = window.NILO_PRUEBA ? '' : 'https://script.google.com/macros/s/AKfycbwAf2q2Co0CuaqWHS-VDolMuWKASS82-jxiTInop-pShUhUXhczpFFuNDQgwlvDhUvfjA/exec';

const COUNTRIES = [
  ['España','h',['#AA151B','#F1BF00','#F1BF00','#AA151B']], ['México','v',['#006847','#FFFFFF','#CE1126']], ['Argentina','h',['#74ACDF','#FFFFFF','#74ACDF']],
  ['Colombia','h',['#FCD116','#FCD116','#003893','#CE1126']], ['Chile','h',['#FFFFFF','#D52B1E']], ['Perú','v',['#D91023','#FFFFFF','#D91023']],
  ['Venezuela','h',['#FFCC00','#00247D','#CF142B']], ['Ecuador','h',['#FFD100','#FFD100','#0072CE','#EF3340']], ['Bolivia','h',['#D52B1E','#F9E300','#007934']],
  ['Uruguay','h',['#FFFFFF','#0038A8','#FFFFFF','#0038A8','#FFFFFF']], ['Paraguay','h',['#D52B1E','#FFFFFF','#0038A8']], ['Costa Rica','h',['#002B7F','#FFFFFF','#CE1126','#CE1126','#FFFFFF','#002B7F']],
  ['Guatemala','v',['#4997D0','#FFFFFF','#4997D0']], ['Portugal','v',['#006600','#FF0000','#FF0000']], ['Francia','v',['#0055A4','#FFFFFF','#EF4135']],
  ['Italia','v',['#009246','#FFFFFF','#CE2B37']], ['Alemania','h',['#000000','#DD0000','#FFCE00']], ['Otro país','h',['#7A4DFF','#3DA9FC','#5BD6A0']],
  ['EE. UU.','h',['#B22234','#FFFFFF','#B22234','#FFFFFF','#B22234','#FFFFFF','#B22234']], ['Inglaterra','h',['#FFFFFF','#FFFFFF','#CE1124','#FFFFFF','#FFFFFF']],
];
const OTRO=COUNTRIES.findIndex(c=>c[0]==='Otro país'), C_ORDER=COUNTRIES.map((c,i)=>i).filter(i=>i!==OTRO).concat([OTRO]);
function cleanCountry(t){ return String(t||'').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]/g,'').replace(/\s+/g,' ').trim().slice(0,20); }
function countryName(p){ return (p && p.country===OTRO && p.cname) ? p.cname : (COUNTRIES[p&&p.country]||COUNTRIES[OTRO])[0]; }
// avatares: [imagen, zoom, desplazamiento x, desplazamiento y] para encuadrar la cara dentro del círculo
const BADGES = [['nilo_win2',1.4,-0.12,0.06],['chispa',1.12,0,0.02],['vera_happy',1.65,0,0.08],['bombo_happy',1.8,-0.12,0.08],['b_castillo_happy',1.05,-0.02,0.04],['boss_happy',1.08,0,0.0],['b_lago_happy',1.12,0.04,0.0],['b_volcan_happy',1.2,0,0.06],['b_cumbre_happy',1.5,0,0.06],['b_gruta_happy',1.5,0,0.06],['pingu',1.45,0,0.08],['bud',1.08,0,0.0],['raton_happy',1.75,0.05,0.04],['ardilla_happy',1.7,0.25,0.06],['sbat',1.15,0,0.0],['knight_on',1.5,0,0.04],['tragon',1.15,0,0.0],['puffer',1.1,0,0.0]];
const REVIEW = {
  bosque:{t:'¡Dale al topo!',how:'Golpea con el martillo al topo que lleva la respuesta buena.',bg:'bg',ask:'¿Qué dato de este mundo te ha sorprendido más?'},
  lago:{t:'¡Explota la burbuja!',how:'Pincha la burbuja que guarda la respuesta buena.',bg:'lago_bg',ask:'¿Qué le contarías a un amigo de lo que has visto aquí?'},
  volcan:{t:'¡Salta a la piedra buena!',how:'Solo una piedra aguanta: la de la respuesta buena.',bg:'volcan_bg',ask:'¿Para qué te puede servir lo que has aprendido?'},
  cumbre:{t:'¡Bola de nieve!',how:'Lanza la bola al pingüino que lleva la respuesta buena.',bg:'cumbre_bg',ask:'¿Qué te ha costado más y cómo lo has resuelto?'},
  gruta:{t:'Enciende el cristal',how:'Toca el cristal de la respuesta buena para encenderlo.',bg:'gruta_bg',ask:'¿Qué idea de este mundo usarías en clase o con tus amigos?'},
  castillo:{t:'Abre la puerta',how:'Detrás de la respuesta buena está la salida.',bg:'castillo_bg',ask:'Después de todo el viaje, ¿con qué idea te quedas?'},
};
const RV_N = 5, COLX = [250,640,1030], RV_BASE = 452;

save.stats = save.stats || {plays:0,falls:0,time:0}; save.review = save.review || {}; save.refl = save.refl || {};

// ---------------- cálculo de la ficha ----------------
function socRecord(){
  const p = save.profile || {}; let gems=0, rvOk=0, rvTot=0; const w = {};
  WORLD_ORDER.forEach(k=>{ const b=save.best[k], r=save.review[k]; if(b) gems+=b.gems||0; if(r){ rvOk+=r.ok; rvTot+=r.total; }
    w[k] = [save.orbs[k]?1:0, b?b.gems||0:0, r?r.ok:-1, save.refl[k]?1:0]; });
  const orbs = Object.keys(save.orbs).length, cards = Object.keys(save.cards).length, refl = Object.keys(save.refl).length;
  const points = gems + orbs*100 + cards*25 + rvOk*15 + refl*10;
  return {id:p.id||'', name:p.name||'Sin nombre', country:p.country||0, cname:p.cname||'', badge:p.badge||0, points, level:1+Math.floor(points/250), orbs, gems, cards, rvOk, rvTot, refl, w,
    falls:save.stats.falls||0, time:Math.round(save.stats.time||0), plays:save.stats.plays||0};
}
function socOnFinish(res){ save.stats.plays=(save.stats.plays||0)+1; save.stats.falls=(save.stats.falls||0)+(res.falls||0); save.stats.time=(save.stats.time||0)+(res.time||0); persist(); netPush(); }

// ---------------- red ----------------
let rankData = [], rankState = NET_URL ? 'idle' : 'local', netTimer = null;
function netRecord(prof){ const keep = save.profile; if(prof) save.profile = prof; const rec = socRecord(); rec.reflText = Object.assign({}, save.refl); rec.v = 2; rec.key = save.profile.key||'';
  const copy = JSON.parse(JSON.stringify(save)); if(copy.profile) delete copy.profile.key; rec.save = copy; save.profile = keep; return rec; }
function netPush(extra){ if(!NET_URL || !save.profile) return; clearTimeout(netTimer);
  netTimer = setTimeout(()=>{ try{ fetch(NET_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(netRecord())}).catch(()=>{}); }catch(e){} }, 2500); }
function netTop(){ if(!NET_URL){ rankState='local'; return; } rankState='loading';
  try{ fetch(NET_URL+'?top=200').then(r=>r.json()).then(d=>{ rankData = Array.isArray(d.players)?d.players:[]; rankState='ok'; }).catch(()=>{ rankState='error'; }); }catch(e){ rankState='error'; } }
function rankRows(){ const me = save.profile ? socRecord() : null; const rows = rankData.filter(r=>!me || r.id!==me.id).slice(); if(me){ me.me=true; rows.push(me); }
  rows.sort((a,b)=>b.points-a.points || a.time-b.time); return rows; }

// ---------------- campos de texto sobre el lienzo ----------------
const socEl = {};
function socInput(id, tag, max){ if(socEl[id]) return socEl[id]; const el = document.createElement(tag); el.maxLength = max; el.autocomplete = 'off'; el.spellcheck = false;
  el.style.cssText = 'position:fixed;display:none;box-sizing:border-box;border:4px solid #2B1B4A;border-radius:16px;background:#FFF8E7;color:#2B1B4A;font-family:"Baloo 2","Nunito",system-ui,sans-serif;font-weight:800;padding:4px 14px;outline:none;resize:none;z-index:5;';
  document.body.appendChild(el); socEl[id] = el; return el; }
function socPlace(el, x, y, w, h, fs){ const r = cv.getBoundingClientRect(), k = r.width/W; el.style.display='block';
  el.style.left=(r.left+x*k)+'px'; el.style.top=(r.top+y*k)+'px'; el.style.width=(w*k)+'px'; el.style.height=(h*k)+'px'; el.style.fontSize=(fs*k)+'px'; el.style.borderWidth=Math.max(2,4*k)+'px'; }
function socHide(){ for(const k in socEl){ socEl[k].style.display='none'; socEl[k].blur(); } }

// ---------------- piezas comunes ----------------
function socBG(){ g.fillStyle='#1F1B5C'; g.fillRect(0,0,W,H); const gr=g.createRadialGradient(W/2,200,60,W/2,300,900); gr.addColorStop(0,'#3A33A0'); gr.addColorStop(1,'#1F1B5C00'); g.fillStyle=gr; g.fillRect(0,0,W,H); }
function socBtn(x,y,w,h,t,sel,primary=true){ g.fillStyle = primary ? C.sun : '#3A3596'; rr(x,y,w,h,h*0.34); g.fill(); g.strokeStyle = sel ? '#FFFFFF' : C.ink; g.lineWidth = sel?5:4; rr(x,y,w,h,h*0.34); g.stroke();
  text(t,x+w/2,y+h/2,Math.min(24,h*0.4),primary?C.ink:C.cream,'center',FONT_T); }
function drawFlag(ci,x,y,w,h){ const c = COUNTRIES[ci]||COUNTRIES[COUNTRIES.length-1]; g.save(); rr(x,y,w,h,5); g.clip(); const n=c[2].length;
  c[2].forEach((col,i)=>{ g.fillStyle=col; if(c[1]==='h') g.fillRect(x,y+i*h/n,w,h/n+1); else g.fillRect(x+i*w/n,y,w/n+1,h); }); g.restore(); g.strokeStyle='#00000055'; g.lineWidth=1.5; rr(x,y,w,h,5); g.stroke(); }
function drawBadge(bi,x,y,r,sel){ g.fillStyle = sel ? C.sun : '#2B2680'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.strokeStyle = sel ? '#FFFFFF' : '#5B55C8'; g.lineWidth = sel?4:3; g.stroke();
  const b = BADGES[bi]||BADGES[0], im = IMG[b[0]]; if(ok(im)){ const w=2*r*b[1]*Math.min(1,im.naturalWidth/im.naturalHeight), h=w*im.naturalHeight/im.naturalWidth; g.save(); g.beginPath(); g.arc(x,y,r-2.5,0,7); g.clip(); g.drawImage(im,x-w/2+b[2]*r,y-r*0.92+b[3]*r,w,h); g.restore(); } }

// ---------------- ficha de jugador y cuenta (apodo + clave) ----------------
// La clave nunca sale del dispositivo: se guarda y se envía solo su huella (SHA-256 con el apodo).
let pf = null;
async function socKey(name, pass){ const txt = name.toLowerCase()+'|'+pass+'|nilo-portales';
  try{ const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
  catch(e){ let h1=0x811c9dc5, h2=0x1b873593; for(let i=0;i<txt.length;i++){ const c=txt.charCodeAt(i); h1=Math.imul(h1^c,16777619); h2=Math.imul(h2+c,2246822519)^(h2>>>13); } return 'f'+(h1>>>0).toString(16)+(h2>>>0).toString(16); } }
function netCall(body){ if(!NET_URL) return Promise.resolve(null);
  return fetch(NET_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(r=>r.json()).catch(()=>null); }
function openProfile(from){ const p = save.profile || {name:'',country:0,badge:0}; pf = {from, name:p.name, country:p.country, badge:p.badge, err:'', login:false, busy:false}; socInput('cname','input',20).value=p.cname||''; socEl.cname.placeholder='Escribe tu país'; scene='profile'; Sfx.play('select');
  const el = socInput('name','input',14); el.placeholder='Tu apodo'; el.value = p.name; const pw = socInput('pass','input',16); pw.type='password'; pw.value=''; pw.placeholder = p.key ? 'Sin cambios' : 'Tu clave';
  el.onkeydown = e=>{ if(e.key==='Enter'){ e.preventDefault(); pw.focus(); } e.stopPropagation(); }; pw.onkeydown = e=>{ if(e.key==='Enter'){ e.preventDefault(); profileSave(); } e.stopPropagation(); }; }
function profileDone(){ socHide(); Sfx.play('ok'); const from = pf.from; pf = null; if(from==='start') firstStart(); else scene = from; }
async function profileSave(){ if(!pf || pf.busy) return; const name = (socEl.name.value||'').replace(/\s+/g,' ').trim().slice(0,14), pass = socEl.pass.value||'', old = save.profile;
  if(name.length<2){ pf.err='Escribe un apodo de 2 letras o más.'; Sfx.play('ko'); return; }
  if(pass.length<4 && (pf.login || !(old && old.key) || (old && name!==old.name))){ pf.err = (old && old.key && !pf.login) ? 'Si cambias el apodo, escribe también tu clave.' : 'Escribe una clave de 4 letras o números como mínimo.'; Sfx.play('ko'); return; }
  pf.busy=true; pf.err=''; const key = pass ? await socKey(name, pass) : old.key; if(!pf) return;
  if(pf.login){ const r = await netCall({op:'login', name, key}); if(!pf) return; pf.busy=false;
    if(r && r.ok && r.save){ const fresh = {orbs:{}, cards:{}, best:{}, seenIntro:false, wallet:0, up:{}, skins:{clasico:true}, skin:'clasico'}; for(const k in save) delete save[k]; Object.assign(save, fresh, r.save); save.profile = Object.assign({}, save.profile, {id:r.id, name, key}); persist(); profileDone(); return; }
    if(!r && old && old.key===key && old.name.toLowerCase()===name.toLowerCase()){ profileDone(); return; }
    pf.err = r ? 'El apodo o la clave no coinciden.' : (NET_URL ? 'No hay conexión. Prueba otra vez en un momento.' : 'Esa cuenta no está en este dispositivo.'); Sfx.play('ko'); return; }
  const id = (old && old.id) || ('n'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)), prof = {id, name, country:pf.country, badge:pf.badge, key}; if(pf.country===OTRO){ const cn=cleanCountry(socEl.cname&&socEl.cname.value); if(cn) prof.cname=cn; }
  if(NET_URL && (!old || !old.key || old.name!==name || old.key!==key)){ const rec = netRecord(prof); rec.op = 'register'; if(old && old.key) rec.oldKey = old.key; const r = await netCall(rec); if(!pf) return;
    if(r && !r.ok){ pf.busy=false; pf.err = r.err==='taken' ? 'Ese apodo ya existe. Elige otro o entra con "Ya tengo cuenta".' : 'No se ha podido guardar. Prueba otra vez.'; Sfx.play('ko'); return; } }
  pf.busy=false; save.profile = prof; persist(); netPush(); profileDone(); }
function profileLogout(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} location.reload(); }
function profileRects(){ const cs = C_ORDER.map((ci,k)=>({i:ci,x:120+(k%7)*150,y:258+Math.floor(k/7)*48,w:144,h:40})); const n=BADGES.length, per=Math.ceil(n/2); const bs = BADGES.map((b,i)=>({i,x:292+(i%per)*84,y:462+Math.floor(i/per)*74,r:32})); return {cs,bs}; }
function profileToggle(){ pf.login=!pf.login; pf.err=''; Sfx.play('select'); }
function updateProfile(){ const {cs,bs} = profileRects(), start = pf.from==='start';
  if(click){ if(!pf.login){ for(const c of cs) if(hit(c.x,c.y,c.w,c.h)){ pf.country=c.i; Sfx.play('select'); } for(const b of bs) if(hit(b.x-b.r,b.y-b.r,b.r*2,b.r*2)){ pf.badge=b.i; Sfx.play('select'); } }
    if(hit(470,584,340,68)) profileSave(); else if(start && hit(970,30,280,50)) profileToggle(); else if(!start && hit(1100,30,150,50)){ socHide(); scene=pf.from; pf=null; }
    else if(!start && NET_URL && save.profile && save.profile.key && hit(30,30,250,50)) profileLogout(); return; }
  if(pressed.act) profileSave(); else if(pressed.pause && !start){ socHide(); scene=pf.from; pf=null; } }
function drawProfile(){ socBG(); const start = pf.from==='start', has = save.profile && save.profile.key; outlined(pf.login ? 'Entra con tu cuenta' : (start ? 'Crea tu cuenta de jugador' : 'Tu ficha de jugador'),W/2,62,46,C.sun,C.ink);
  text(pf.login ? 'Escribe el apodo y la clave que elegiste. Recuperarás tus orbes, gemas y cartas.' : 'Así te verán los demás en la clasificación. Usa un apodo, no tu nombre real.',W/2,112,19,C.cream,'center');
  text('Apodo',120,166,22,C.sun,'left',FONT_T); socPlace(socEl.name,216,138,360,56,28); text('Clave',620,166,22,C.sun,'left',FONT_T); socPlace(socEl.pass,706,138,330,56,28);
  if(pf.err) text(pf.err,216,212,17,'#FFB4B6','left'); else if(pf.busy) text('Comprobando...',216,212,17,C.cream,'left');
  if(pf.login){ if(socEl.cname) socEl.cname.style.display='none'; g.fillStyle='#2B2680'; rr(240,270,800,250,24); g.fill(); if(ok(IMG.chispa)) spr(IMG.chispa,330,470+Math.sin(gt*3)*5,120);
    wrapText('Tu partida viaja contigo: entra desde cualquier ordenador, tableta o móvil y sigue donde lo dejaste.',560,`800 22px ${FONT_B}`).forEach((l,i)=>text(l,430,340+i*32,22,C.cream,'left',FONT_B,800));
    text('¿Has olvidado la clave? Pídele a tu profe que la reinicie.',430,470,17,'#ffffffaa','left'); }
  else { text('País',120,234,22,C.sun,'left',FONT_T); const {cs,bs} = profileRects(); if(pf.country===OTRO && socEl.cname) socPlace(socEl.cname,196,212,300,42,20); else if(socEl.cname) socEl.cname.style.display='none';
    cs.forEach(c=>{ const sel=c.i===pf.country; g.fillStyle = sel ? C.sun : '#2B2680'; rr(c.x,c.y,c.w,c.h,12); g.fill(); if(sel){ g.strokeStyle='#fff'; g.lineWidth=3; rr(c.x,c.y,c.w,c.h,12); g.stroke(); }
      const hv=ptr&&ptr.x>=c.x&&ptr.x<=c.x+c.w&&ptr.y>=c.y&&ptr.y<=c.y+c.h; if(hv&&!sel){ g.strokeStyle=C.sun; g.lineWidth=3; rr(c.x,c.y,c.w,c.h,12); g.stroke(); }
      drawFlag(c.i,c.x+9,c.y+9,32,22); text(COUNTRIES[c.i][0],c.x+48,c.y+c.h/2,15,sel?C.ink:C.cream,'left'); });
    text('Tu avatar',120,470,22,C.sun,'left',FONT_T); text('Toca el que',120,498,14,'#ffffffaa','left'); text('más te guste',120,516,14,'#ffffffaa','left'); bs.forEach(b=>{ const hv=ptr&&Math.hypot(ptr.x-b.x,ptr.y-b.y)<b.r; drawBadge(b.i,b.x,b.y,b.r*(hv?1.14:1),b.i===pf.badge||hv); }); }
  socBtn(470,584,340,68, pf.login ? 'Entrar ▸' : (start ? 'Crear y jugar ▸' : 'Guardar ▸'), true);
  if(start) socBtn(970,30,280,50, pf.login ? 'Crear cuenta nueva' : 'Ya tengo cuenta', false, false); else socBtn(1100,30,150,50,'Cerrar ✕',false,false);
  if(!start && NET_URL && has) socBtn(30,30,250,50,'Cambiar de jugador',false,false);
  text(pf.login ? 'Solo se guardan tu apodo y tu progreso. Nunca tu nombre real.' : (NET_URL ? 'Apunta tu clave: con ella sigues tu partida en cualquier dispositivo.' : 'Con tu clave nadie más puede usar tu apodo. La partida se guarda en este dispositivo.'),W/2,680,16,'#ffffffaa','center'); }
function drawProfileChip(x,y){ const p = save.profile; const hv=ptr&&ptr.x>=x&&ptr.x<=x+300&&ptr.y>=y&&ptr.y<=y+60; g.save(); if(hv){ g.translate(x+150,y+30); g.scale(1.06,1.06); g.translate(-x-150,-y-30); }
  try{ drawProfileChip0(x,y,p,hv); } finally { g.restore(); } if(p){ g.font=`800 13px ${FONT_T}`; const t='✎ Cambiar avatar y país'; const tw=g.measureText(t).width+22; g.fillStyle=hv?C.sun:'#1F1B5Ccc'; rr(x+34,y+64,tw,24,12); g.fill(); text(t,x+34+tw/2,y+76,13,hv?C.ink:C.cream,'center',FONT_T); } }
function drawProfileChip0(x,y,p,hv){ g.fillStyle=hv?'#3A33A0':'#1F1B5Ccc'; rr(x,y,300,60,30); g.fill(); g.strokeStyle=hv?C.sun:'#ffffff55'; g.lineWidth=hv?4:2; rr(x,y,300,60,30); g.stroke();
  if(!p){ text('Crea tu ficha de jugador',x+150,y+30,18,C.cream,'center',FONT_T); return; }
  const r = socRecord(); drawBadge(p.badge,x+32,y+30,24,false); text(p.name,x+66,y+21,20,C.cream,'left',FONT_T); drawFlag(p.country,x+66,y+38,22,14); text(`Nivel ${r.level} · ${r.points} puntos`,x+96,y+45,14,C.sun,'left'); }

// ---------------- repaso jugable ----------------
let rv = null;
function openReview(world){ const pool = QUESTIONS.filter(q=>(q.mundo||'bosque')===world); const qs = shuffle(pool).slice(0,RV_N).map(q=>({q, opts:shuffle([{t:q.ok,ok:true},...q.ko.map(t=>({t,ok:false}))])}));
  rv = {w:world, qs, i:0, okN:0, ph:'intro', t:0, sel:1, pick:-1, fx:[]}; scene='review'; Sfx.play('open'); }
function reviewPick(k){ const cur = rv.qs[rv.i]; rv.pick=k; rv.right=cur.opts.findIndex(o=>o.ok); rv.good = k===rv.right; rv.ph='fx'; rv.t=0; rv.snd=false; if(rv.good) rv.okN++; Sfx.play('select'); }
function reviewEnd(){ const prev = save.review[rv.w]; save.review[rv.w] = {ok:Math.max(rv.okN, prev?prev.ok:0), total:rv.qs.length, last:rv.okN, n:(prev?prev.n:0)+1}; persist(); netPush(); rv.ph='end'; rv.t=0; rv.sel=0; Sfx.play(rv.okN>=3?'win':'check'); }
function updateReview(dt){ rv.t+=dt;
  if(rv.quit){ if(pressed.act||pressed.jump||(click&&hit(400,400,230,60))){ rv=null; Sfx.play('select'); startLevel('hub'); return; } if(pressed.pause||(click&&hit(650,400,230,60))){ rv.quit=false; Sfx.play('select'); } return; }
  if(rv.ph!=='end' && (pressed.pause||(click&&hit(1110,20,150,46)))){ rv.quit=true; Sfx.play('select'); return; } rv.fx = rv.fx.filter(p=>{ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=700*dt; return p.t<p.life; });
  if(rv.ph==='intro'){ if(rv.t>0.4 && (pressed.act||pressed.jump||click)){ rv.ph='ask'; rv.t=0; Sfx.play('select'); } return; }
  if(rv.ph==='ask'){ if(pressed.left) rv.sel=(rv.sel+2)%3; if(pressed.right) rv.sel=(rv.sel+1)%3; let k=-1; if(pressed.n1) k=0; if(pressed.n2) k=1; if(pressed.n3) k=2; if(pressed.act||pressed.jump) k=rv.sel;
    if(click && click.y>150) for(let i=0;i<3;i++) if(Math.abs(click.x-COLX[i])<185) k=i; if(k>=0 && rv.t>0.25) reviewPick(k); return; }
  if(rv.ph==='fx'){ if(!rv.snd && rv.t>0.38){ rv.snd=true; Sfx.play(rv.good?'ok':'ko'); const x=COLX[rv.pick], col=rv.good?C.sun:'#B9B4E8'; for(let i=0;i<22;i++){ const a=rnd(0,6.28), s=rnd(120,420); rv.fx.push({x,y:RV_BASE-120,vx:Math.cos(a)*s,vy:Math.sin(a)*s-160,t:0,life:rnd(0.5,0.9),col,r:rnd(4,9)}); } }
    if(rv.t>1.1 && (pressed.act||pressed.jump||click)){ rv.i++; if(rv.i>=rv.qs.length) reviewEnd(); else { rv.ph='ask'; rv.t=0; rv.pick=-1; Sfx.play('select'); } } return; }
  if(rv.ph==='end'){ if(pressed.left||pressed.right) rv.sel=1-rv.sel; let go=-1; if(rv.t>0.6 && (pressed.act||pressed.jump)) go=rv.sel; if(click && rv.t>0.4){ if(hit(250,560,380,70)) go=0; if(hit(650,560,380,70)) go=1; }
    if(go===0){ const w=rv.w; rv=null; openReflect(w); } else if(go===1){ rv=null; startLevel('hub'); } } }

function rvSign(x,y,letter,sel,state){ const col = state==='ok' ? C.mint : state==='ko' ? '#8C88B8' : C.cream; g.fillStyle=col; g.beginPath(); g.arc(x,y,30,0,7); g.fill(); g.strokeStyle = sel ? C.sun : C.ink; g.lineWidth = sel?6:4; g.stroke(); text(letter,x,y,34,C.ink,'center',FONT_T); }
function rvTarget(w,k,x,st,t){ // st: idle | ok | ko | show (la buena cuando fallas) | off
  const ph = rv.t*2 + k*2.1, hitT = (st==='ok'||st==='ko') ? clamp((t-0.38)/0.3,0,1) : 0;
  if(w==='bosque'){ const up = st==='idle' ? 0.62+0.38*Math.sin(ph) : st==='ko' ? 1-hitT*0.85 : st==='off' ? 0.25 : 1; const im = st==='ok'&&hitT>0 ? IMG.topo_ko : IMG.topo;
    g.fillStyle='#3B2416'; g.beginPath(); g.ellipse(x,RV_BASE,96,24,0,0,7); g.fill(); g.save(); g.beginPath(); g.rect(x-140,RV_BASE-260,280,266); g.clip(); spr(im,x,RV_BASE+10+(1-up)*150,170,false,1,st==='ok'?1-0.12*Math.sin(hitT*3.14):1); g.restore();
    g.fillStyle='#5A3A22'; g.beginPath(); g.ellipse(x,RV_BASE+8,104,20,0,0,3.15); g.fill(); return RV_BASE-190+(1-up)*150; }
  if(w==='lago'){ const y = RV_BASE-120+Math.sin(ph*0.8)*16; const popped = (st==='ok'||st==='ko') && hitT>0; const im = st==='ok'&&popped ? IMG.puffer_ko : st==='ko'&&popped ? IMG.puffer_atk : IMG.puffer;
    spr(im,x,y+48+(popped&&st==='ok'?hitT*60:0),popped&&st==='ko'?120:92,false,1,1,0,st==='off'?0.5:1);
    if(!popped){ const gr=g.createRadialGradient(x-26,y-30,8,x,y,92); gr.addColorStop(0,'#ffffffaa'); gr.addColorStop(0.35,'#9FE3FF33'); gr.addColorStop(1,'#9FE3FF77'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,90,0,7); g.fill(); g.strokeStyle='#E8FBFFcc'; g.lineWidth=4; g.stroke(); }
    else if(hitT<1){ g.strokeStyle=`rgba(232,251,255,${1-hitT})`; g.lineWidth=6; g.beginPath(); g.arc(x,y,90+hitT*60,0,7); g.stroke(); } return y-112; }
  if(w==='volcan'){ const sink = st==='ko' ? hitT*120 : 0; const y = RV_BASE+Math.sin(ph)*6+sink; const im = IMG.volcan_plat; if(ok(im)){ const ww=210, hh=ww*im.naturalHeight/im.naturalWidth; g.globalAlpha = st==='off'?0.55:1; g.drawImage(im,x-ww/2,y-18,ww,hh); g.globalAlpha=1; } else { g.fillStyle='#4A3B3B'; rr(x-100,y-14,200,40,12); g.fill(); }
    if(st==='idle'||st==='show'||st==='off') spr(IMG.ember,x,y-10,96,false,1,1+0.05*Math.sin(ph*2),0,st==='off'?0.5:1); else if(st==='ok') spr(hitT>0?IMG.ember_ko:IMG.ember,x+hitT*70,y-10-Math.sin(hitT*3.14)*60,96,false,1,1,hitT*2); return y-150; }
  if(w==='cumbre'){ const xx = x+(st==='idle'?Math.sin(ph*0.9)*34:0); const im = st==='ok'&&hitT>0 ? IMG.pingu_ko : st==='ko'&&hitT>0 ? IMG.pingu_atk : IMG.pingu;
    g.fillStyle='#ffffffcc'; g.beginPath(); g.ellipse(x,RV_BASE+6,120,18,0,0,7); g.fill(); spr(im,xx,RV_BASE,150,false,1,1,st==='ok'?hitT*0.5:0,st==='off'?0.5:1); return RV_BASE-200; }
  if(w==='gruta'){ const lit = st==='ok' ? hitT : st==='show' ? 0.6 : 0; const a = st==='off'||st==='ko' ? 0.35 : 0.6+0.12*Math.sin(ph*1.7)+lit*0.4;
    if(lit>0){ const gr=g.createRadialGradient(x,RV_BASE-110,10,x,RV_BASE-110,190); gr.addColorStop(0,`rgba(255,240,160,${0.75*lit})`); gr.addColorStop(1,'rgba(255,240,160,0)'); g.fillStyle=gr; g.fillRect(x-200,RV_BASE-310,400,400); }
    spr(IMG.gruta_crystal,x,RV_BASE+8,210,false,1+lit*0.06,1+lit*0.06,0,a); if(st==='ko'&&hitT>0) spr(IMG.gbat_atk,x+hitT*90,RV_BASE-150-hitT*90,90); return RV_BASE-236; }
  // castillo: puertas
  { const open = (st==='ok'||st==='ko') ? hitT : st==='show' ? 1 : 0; const dw=150, dh=220, y=RV_BASE-dh;
    g.fillStyle='#2A2540'; rr(x-dw/2-14,y-14,dw+28,dh+14,60); g.fill(); g.fillStyle = st==='ko' ? '#3A3550' : '#FFE9A8'; g.globalAlpha=open; rr(x-dw/2,y,dw,dh,50); g.fill(); g.globalAlpha=1;
    if(open>0.5){ if(st==='ko') spr(IMG.ficha,x,RV_BASE-10,120,false,1,1,0,(open-0.5)*2); else spr(IMG.orb,x,RV_BASE-70+Math.sin(rv.t*3)*6,90,false,1,1,0,(open-0.5)*2); }
    const pw2 = dw*(1-open*0.86); g.fillStyle = st==='off' ? '#5A4A3A' : '#8B5A2B'; g.save(); rr(x-dw/2,y,dw,dh,50); g.clip(); g.fillRect(x-dw/2,y,pw2,dh); g.fillStyle='#00000033'; for(let i=1;i<4;i++) g.fillRect(x-dw/2+i*pw2/4-2,y,3,dh); g.fillStyle=C.sun; g.beginPath(); g.arc(x-dw/2+pw2*0.82,y+dh*0.55,7,0,7); g.fill(); g.restore(); return y-48; }
}
function rvNilo(w,t){ if(rv.pick<0) return; const x = Math.max(COLX[rv.pick],330), k = clamp(t/0.38,0,1), back = clamp((t-0.38)/0.25,0,1);
  if(w==='cumbre'){ spr(IMG.nilo_idle,x-250,RV_BASE,110); if(k<1){ const bx=lerp(x-215,x,k), by=RV_BASE-80-Math.sin(k*3.14)*120; g.fillStyle='#fff'; g.beginPath(); g.arc(bx,by,16,0,7); g.fill(); g.strokeStyle='#9CC7E8'; g.lineWidth=3; g.stroke(); } return; }
  if(w==='volcan'){ const nx=lerp(x-240,x,k), ny=RV_BASE-16-Math.sin(k*3.14)*150+(rv.good?0:back*120); spr(k<1?IMG.nilo_jump:(rv.good?IMG.nilo_idle:IMG.nilo_hurt),nx,ny,104); return; }
  if(w==='lago'){ const nx=lerp(x-250,x-120,k), ny=RV_BASE-60-Math.sin(k*3.14)*20; spr(IMG.nilo_swim0,nx,ny,84); return; }
  if(w==='gruta'||w==='castillo'){ const nx=lerp(x-250,x-130,k); spr(k<1?IMG['nilo_r'+(Math.floor(t*24)%8)]:IMG.nilo_idle,nx,RV_BASE+6,k<1?112:104); return; }
  // bosque: martillazo
  { const nx=x-120, ny=RV_BASE+4-Math.sin(k*3.14)*46; spr(IMG.nilo_jump,nx,ny,108); const ang = -1.9+k*2.5-back*0.8; g.save(); g.translate(nx+34,ny-74); g.rotate(ang); g.fillStyle='#8B5A2B'; rr(-6,-96,12,100,5); g.fill(); g.strokeStyle=C.ink; g.lineWidth=3; rr(-6,-96,12,100,5); g.stroke(); g.fillStyle='#C9CED6'; rr(-34,-126,68,40,10); g.fill(); rr(-34,-126,68,40,10); g.stroke(); g.restore(); }
}
function drawReview(){ const w = rv.w, R = REVIEW[w], bg = IMG[R.bg];
  if(ok(bg)) g.drawImage(bg,0,0,W,H); else { g.fillStyle='#1F1B5C'; g.fillRect(0,0,W,H); } g.fillStyle='#120f3366'; g.fillRect(0,0,W,H);
  if(w==='volcan'){ const gr=g.createLinearGradient(0,RV_BASE+10,0,RV_BASE+70); gr.addColorStop(0,'#FFB03B'); gr.addColorStop(1,'#E0421F'); g.fillStyle=gr; g.fillRect(0,RV_BASE+14+Math.sin(rv.t*2)*3,W,90); }
  if(rv.ph==='intro'){ g.fillStyle='#1F1B5Cee'; rr(240,190,800,340,30); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(240,190,800,340,30); g.stroke();
    text('Repaso de '+WORLDS[w].name,W/2,238,22,C.cream,'center',FONT_T); outlined(R.t,W/2,304,54,C.sun,C.ink); text(R.how,W/2,372,22,C.cream,'center');
    text(`${rv.qs.length} preguntas de lo que has visto en este mundo. No pierdes nada: es para comprobar qué te llevas.`,W/2,414,17,'#ffffffbb','center'); socBtn(490,446,300,60,'¡Empezar! ▸',true); return; }
  if(rv.ph==='end'){ g.fillStyle='#1F1B5Cee'; rr(200,120,880,540,30); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(200,120,880,540,30); g.stroke();
    outlined(rv.okN>=4?'¡Lo tienes clarísimo!':rv.okN>=2?'¡Buen repaso!':'Para la próxima sale mejor',W/2,190,46,C.sun,C.ink); text(`Has acertado ${rv.okN} de ${rv.qs.length}`,W/2,254,28,C.cream,'center',FONT_T);
    for(let i=0;i<rv.qs.length;i++){ drawStar(W/2-(rv.qs.length-1)*36+i*72,326,28,i>=rv.okN); }
    text(`+${rv.okN*15} puntos para tu ficha. Cuenta tu mejor resultado, así que puedes repetirlo.`,W/2,398,18,'#ffffffcc','center');
    text('¿Quieres dejar una reflexión corta? Es opcional y solo la ve el profe.',W/2,500,19,C.cream,'center');
    socBtn(250,560,380,70,'Escribir mi reflexión ✎',rv.sel===0,true); socBtn(650,560,380,70,'Volver a la plaza ▸',rv.sel===1,false); return; }
  const cur = rv.qs[rv.i], fx = rv.ph==='fx';
  // pregunta
  g.fillStyle='#FFF8E7f2'; rr(60,18,1160,118,22); g.fill(); g.strokeStyle=C.ink; g.lineWidth=4; rr(60,18,1160,118,22); g.stroke();
  g.fillStyle=C.violet; rr(80,6,270,30,15); g.fill(); text(`${R.t}  ·  ${rv.i+1} de ${rv.qs.length}`,215,21,15,'#fff','center',FONT_T);
  { const f=`800 25px ${FONT_T}`, ls=wrapText(cur.q.q,1090,f); const lh=32, y0=18+59+8-(ls.length-1)*lh/2; ls.forEach((l,i)=>text(l,W/2,y0+i*lh,25,C.ink,'center',FONT_T)); }
  // dianas y tarjetas de respuesta
  for(let k=0;k<3;k++){ const x=COLX[k]; let st='idle'; if(fx){ st = k===rv.pick ? (rv.good?'ok':'ko') : (k===rv.right && rv.t>0.6 ? 'show' : 'off'); }
    const top = rvTarget(w,k,x,st,rv.t); const sel = !fx && rv.sel===k;
    rvSign(x,Math.max(176,top-6),'ABC'[k],sel, fx ? (k===rv.right && rv.t>0.45 ? 'ok' : k===rv.pick ? 'ko' : 'ko') : 'idle'); }
  if(fx) rvNilo(w,rv.t);
  for(const p of rv.fx){ g.globalAlpha=1-p.t/p.life; g.fillStyle=p.col; g.beginPath(); g.arc(p.x,p.y,p.r,0,7); g.fill(); } g.globalAlpha=1;
  const cy = 488, ch = fx ? 92 : 150;
  for(let k=0;k<3;k++){ const x=COLX[k]-180, o=cur.opts[k]; const right = fx && k===rv.right && rv.t>0.45, wrong = fx && k===rv.pick && !rv.good && rv.t>0.45;
    g.fillStyle = right ? '#D9F7E6' : wrong ? '#FFD9DA' : '#FFF8E7'; g.globalAlpha = fx && !right && !wrong ? 0.55 : 1; rr(x,cy,360,ch,18); g.fill(); g.strokeStyle = right ? '#1F9E63' : wrong ? '#D93A40' : (!fx && rv.sel===k ? C.sun : C.ink); g.lineWidth = (!fx && rv.sel===k)||right||wrong ? 6 : 4; rr(x,cy,360,ch,18); g.stroke();
    const fs = fx ? 16 : 19, f=`800 ${fs}px ${FONT_B}`; let ls=wrapText(o.t,316,f); const lh=fs+5; if(ls.length*lh>ch-12) ls=ls.slice(0,Math.floor((ch-12)/lh)); const y0=cy+ch/2-(ls.length-1)*lh/2; ls.forEach((l,i)=>text(l,x+180,y0+i*lh,fs,C.ink,'center')); g.globalAlpha=1; }
  if(fx && rv.t>0.7){ g.fillStyle='#1F1B5Cf2'; rr(60,592,1160,112,20); g.fill(); g.strokeStyle = rv.good ? C.mint : C.coral; g.lineWidth=4; rr(60,592,1160,112,20); g.stroke();
    text(rv.good?'¡Correcto!':'Casi. La buena era la '+'ABC'[rv.right],90,616,20,rv.good?C.mint:'#FFB4B6','left',FONT_T);
    const f=`700 17px ${FONT_B}`, ls=wrapText(cur.q.exp,900,f).slice(0,3); ls.forEach((l,i)=>text(l,90,646+i*22,17,C.cream,'left',FONT_B,700)); socBtn(1030,622,170,52,'Seguir ▸',true); }
  else if(!fx) text('Toca una respuesta, o pulsa 1, 2 o 3',W/2,672,17,'#ffffffcc','center');
  if(rv.ph!=='end'){ socBtn(1110,20,150,46,'Salir (ESC)',false,false); }
  if(rv.quit){ g.fillStyle='#120f33cc'; g.fillRect(0,0,W,H); g.fillStyle='#1F1B5C'; rr(340,230,600,260,26); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(340,230,600,260,26); g.stroke(); outlined('¿Salir del repaso?',W/2,282,38,C.sun,C.ink); text('Si sales ahora no se guarda lo que llevas',W/2,334,19,C.cream,'center'); text('y no sumas los puntos extra de este repaso.',W/2,360,19,C.cream,'center'); socBtn(400,400,230,60,'Salir (ENTER)',true,true); socBtn(650,400,230,60,'Seguir (ESC)',false,false); }
}

// ---------------- reflexión ----------------
let rf = null;
function openReflect(world){ rf = {w:world, from:'hub'}; scene='reflect'; const el = socInput('refl','textarea',200); el.placeholder='Escribe aquí en una o dos frases…'; el.value = save.refl[world]||''; el.onkeydown = e=>e.stopPropagation(); }
function reflectDone(saveIt){ if(saveIt){ const t=(socEl.refl.value||'').replace(/\s+/g,' ').trim().slice(0,200); if(t.length>=3){ save.refl[rf.w]=t; persist(); netPush(); Sfx.play('ok'); } } socHide(); rf=null; startLevel('hub'); }
function updateReflect(){ if(click){ if(hit(380,560,260,66)) reflectDone(true); else if(hit(660,560,240,66)) reflectDone(false); } else if(pressed.pause) reflectDone(false); }
function drawReflect(){ socBG(); const R = REVIEW[rf.w]; outlined('Una reflexión rápida',W/2,90,46,C.sun,C.ink); text(WORLDS[rf.w].name+' · opcional',W/2,140,20,C.cream,'center',FONT_T);
  { const f=`800 28px ${FONT_T}`, ls=wrapText(R.ask,900,f); ls.forEach((l,i)=>text(l,W/2,208+i*36,28,'#fff','center',FONT_T)); }
  socPlace(socEl.refl,240,290,800,200,24); text('Máximo 200 letras. Solo la ve el profe, no sale en la clasificación.',W/2,516,16,'#ffffffaa','center');
  socBtn(380,560,260,66,'Guardar ✓',true,true); socBtn(660,560,240,66,'Saltar ▸',false,false); text('Guardarla suma 10 puntos a tu ficha.',W/2,656,16,C.sun,'center'); }

// ---------------- clasificación ----------------
let rk = null;
function openRank(from){ rk = {from, top:0, open:null}; scene='rank'; Sfx.play('select'); netTop(); }
function updateRank(){ const rows = rankRows(), per = 8;
  if(rk.open){ if(pressed.act||pressed.jump||pressed.pause||click){ rk.open=null; Sfx.play('select'); } return; }
  if(pressed.down) rk.top=Math.min(Math.max(0,rows.length-per),rk.top+1); if(pressed.up) rk.top=Math.max(0,rk.top-1);
  if(click){ if(hit(1100,30,150,50)){ scene=rk.from; rk=null; return; } if(hit(60,30,220,50)){ const f=rk.from; rk=null; openProfile(f); return; }
    if(hit(1196,150,50,50)) rk.top=Math.max(0,rk.top-per); if(hit(1196,610,50,50)) rk.top=Math.min(Math.max(0,rows.length-per),rk.top+per);
    for(let i=0;i<per;i++){ const r=rows[rk.top+i]; if(r && hit(60,150+i*64,1120,58)){ rk.open=r; Sfx.play('select'); } } return; }
  if(pressed.pause||pressed.act){ scene=rk.from; rk=null; } }
function drawRank(){ socBG(); const rows = rankRows(), per = 8; outlined('Clasificación',W/2,56,46,C.sun,C.ink);
  socBtn(1100,30,150,50,'Cerrar ✕',false,false); socBtn(60,30,220,50, save.profile?'Mi ficha ✎':'Crear mi ficha',false,false);
  const note = rankState==='ok' ? `${rows.length} jugadores` : rankState==='loading' ? 'Cargando la clasificación…' : rankState==='error' ? 'Sin conexión: se ve solo este dispositivo' : 'Clasificación de este dispositivo';
  text(note,W/2,102,17,'#ffffffbb','center');
  const X = {pos:96, name:222, country:470, lvl:690, pts:800, orbs:872, gems:1050, rev:1150};
  [['#',X.pos,'center'],['Jugador',X.name,'left'],['País',X.country,'left'],['Nivel',X.lvl,'center'],['Puntos',X.pts,'center'],['Orbes',X.orbs+50,'center'],['Gemas',X.gems,'center'],['Repaso',X.rev,'center']].forEach(h=>text(h[0],h[1],134,15,C.sun,h[2],FONT_T));
  if(!rows.length){ text('Todavía no hay nadie. Crea tu ficha y sé la primera persona de la lista.',W/2,330,22,C.cream,'center'); }
  for(let i=0;i<per;i++){ const r=rows[rk.top+i]; if(!r) break; const y=150+i*64, n=rk.top+i+1;
    g.fillStyle = r.me ? '#4B43C0' : '#2B2680'; rr(60,y,1120,58,16); g.fill(); if(r.me){ g.strokeStyle=C.sun; g.lineWidth=3; rr(60,y,1120,58,16); g.stroke(); }
    if(n<=3){ g.fillStyle=['#FFC93C','#D5DBE3','#E0995A'][n-1]; g.beginPath(); g.arc(X.pos,y+29,20,0,7); g.fill(); text(String(n),X.pos,y+29,20,C.ink,'center',FONT_T); } else text(String(n),X.pos,y+29,20,C.cream,'center',FONT_T);
    drawBadge(r.badge,170,y+29,22,false); text(String(r.name).slice(0,14)+(r.me?'  (tú)':''),X.name,y+29,21,C.cream,'left',FONT_T);
    drawFlag(r.country,X.country,y+18,34,22); text(countryName(r),X.country+44,y+29,16,C.cream,'left');
    text(String(r.level),X.lvl,y+29,22,C.cream,'center',FONT_T); text(String(r.points),X.pts,y+29,24,C.sun,'center',FONT_T);
    for(let k=0;k<6;k++){ const on = r.w && r.w[WORLD_ORDER[k]] && r.w[WORLD_ORDER[k]][0]; g.globalAlpha = on?1:0.22; if(ok(IMG.orb)) g.drawImage(IMG.orb,X.orbs+k*18,y+19,20,20); else { g.fillStyle=C.sun; g.beginPath(); g.arc(X.orbs+k*18+10,y+29,8,0,7); g.fill(); } } g.globalAlpha=1;
    text(String(r.gems),X.gems,y+29,20,C.cream,'center',FONT_T); text(r.rvTot?`${r.rvOk}/${r.rvTot}`:'—',X.rev,y+29,20,C.cream,'center',FONT_T); }
  if(rows.length>per){ socBtn(1196,150,50,50,'▲',false,false); socBtn(1196,610,50,50,'▼',false,false); }
  text('Toca un jugador para ver su ficha. Puntos: gemas + 100 por orbe + 25 por carta + 15 por acierto del repaso.',W/2,690,15,'#ffffffaa','center');
  if(rk.open) drawFicha(rk.open); }
function drawFicha(r){ g.fillStyle='#0b0930cc'; g.fillRect(0,0,W,H); g.fillStyle='#241F6E'; rr(260,80,760,560,30); g.fill(); g.strokeStyle=C.sun; g.lineWidth=5; rr(260,80,760,560,30); g.stroke();
  drawBadge(r.badge,340,152,46,false); text(String(r.name),404,136,34,C.cream,'left',FONT_T); drawFlag(r.country,404,160,30,20); text(countryName(r),442,170,17,C.cream,'left');
  text(`Nivel ${r.level}`,980,136,26,C.sun,'right',FONT_T); text(`${r.points} puntos`,980,170,18,C.cream,'right');
  const m = Math.floor((r.time||0)/60); [['Orbes',`${r.orbs} / 6`],['Gemas',String(r.gems)],['Cartas',`${r.cards} / ${QUESTIONS.length}`],['Tiempo',m+' min']].forEach((s,i)=>{ const x=290+i*178; g.fillStyle='#2F2A8A'; rr(x,216,166,70,14); g.fill(); text(s[0],x+83,238,15,C.sun,'center',FONT_T); text(s[1],x+83,266,22,C.cream,'center',FONT_T); });
  WORLD_ORDER.forEach((k,i)=>{ const y=306+i*48, d=(r.w&&r.w[k])||[0,0,-1,0]; g.fillStyle='#2B2680'; rr(290,y,700,42,12); g.fill(); g.globalAlpha=d[0]?1:0.25; if(ok(IMG.orb)) g.drawImage(IMG.orb,300,y+7,28,28); g.globalAlpha=1;
    text(`${i+1}. ${WORLDS[k].name}`,340,y+21,18,C.cream,'left',FONT_T); text(d[0]?`${d[1]} gemas`:'Sin completar',690,y+21,16,d[0]?C.cream:'#ffffff77','center'); text(d[2]>=0?`Repaso ${d[2]}/${RV_N}`:'Repaso sin hacer',860,y+21,16,d[2]>=0?C.mint:'#ffffff77','center'); if(d[3]){ text('✎',965,y+21,18,C.sun,'center'); } });
  text('Toca para cerrar',W/2,616,15,'#ffffffaa','center'); }

// ---------------- enganche con el motor ----------------
function socialUpdate(dt){ if(scene==='profile'){ updateProfile(); return true; } if(scene==='review'){ updateReview(dt); return true; } if(scene==='reflect'){ updateReflect(); return true; } if(scene==='rank'){ updateRank(); return true; }
  if(scene==='title' && click && hit(18,16,300,76)){ Sfx.unlock&&Sfx.unlock(); openProfile(save.profile?'title':'start'); return true; }
  if(socEl.name && socEl.name.style.display!=='none') socHide(); return false; }
function socialRender(){ if(scene==='profile'){ drawProfile(); return true; } if(scene==='review'){ drawReview(); return true; } if(scene==='reflect'){ drawReflect(); return true; } if(scene==='rank'){ drawRank(); return true; } return false; }
addEventListener('resize',()=>{ if(scene!=='profile' && scene!=='reflect') socHide(); });
{ const p0 = persist; persist = function(){ p0(); netPush(); }; }
window.__social = {drawBadge, socKey, setRank(d){ rankData=d; rankState='ok'; }, openProfile, openReview, openReflect, openRank, socRecord, get rv(){return rv;}, get rk(){return rk;}, reviewPick, get el(){return socEl;}};
