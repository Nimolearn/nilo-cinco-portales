/** @OnlyCurrentDoc */
// Clasificacion de "Nilo y los Cinco Portales". Va ligado a una hoja de Google.
// Pestanas: Jugadores (una fila por jugador), Reflexiones (una fila por jugador y mundo), Resumen.
var WORLDS = ['bosque','lago','volcan','cumbre','gruta','castillo'];
var NAMES = {bosque:'Bosque Brote',lago:'Lago Espejo',volcan:'Volcan de Brasa',cumbre:'Cumbre Helada',gruta:'Gruta de Cristal',castillo:'Castillo Gris'};
var PAISES = ['Espana','Mexico','Argentina','Colombia','Chile','Peru','Venezuela','Ecuador','Bolivia','Uruguay','Paraguay','Costa Rica','Guatemala','Portugal','Francia','Italia','Alemania','Otro pais','EE. UU.','Inglaterra'];
function pais_(t){ return String(t||'').replace(/[^A-Za-z\u00C0-\u00FF' -]/g,'').replace(/\s+/g,' ').trim().slice(0,20); }
var HEAD = ['id','Apodo','Pais','Insignia','Puntos','Nivel','Orbes','Gemas','Cartas','Repaso aciertos','Repaso preguntas','Reflexiones','Caidas','Minutos','Partidas','Ultima vez','Primera vez','datos','clave','partida'];
var PUB = 18; // columnas que puede leer el ranking publico (sin clave ni partida)

function sheet_(name, head){ var ss = SpreadsheetApp.getActiveSpreadsheet(); var sh = ss.getSheetByName(name);
  if(!sh){ sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1,1,1,head.length).setFontWeight('bold'); } return sh; }
function num_(v, max){ v = Math.floor(Number(v)||0); return Math.max(0, Math.min(max, v)); }
function clean_(s, n){ s = String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n); return /^[=+\-@]/.test(s) ? "'"+s : s; }
function out_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function setup(){ sheet_('Jugadores', HEAD); sheet_('Reflexiones', ['id','Apodo','Mundo','Reflexion','Fecha']);
  var ss = SpreadsheetApp.getActiveSpreadsheet(); var r = ss.getSheetByName('Resumen'); if(!r){ r = ss.insertSheet('Resumen', 0);
    r.getRange('A1:B1').setValues([['Nilo y los Cinco Portales: resumen','']]).setFontWeight('bold');
    r.getRange('A3:B8').setValues([['Jugadores','=COUNTA(Jugadores!A2:A)'],['Puntos de media','=IFERROR(ROUND(AVERAGE(Jugadores!E2:E));0)'],['Orbes de media','=IFERROR(ROUND(AVERAGE(Jugadores!G2:G);1);0)'],
      ['Aciertos del repaso (%)','=IFERROR(ROUND(100*SUM(Jugadores!J2:J)/SUM(Jugadores!K2:K));0)'],['Reflexiones escritas','=COUNTA(Reflexiones!D2:D)'],['Han terminado el juego','=COUNTIF(Jugadores!G2:G;6)']]);
    r.setColumnWidth(1, 260); }
  var d = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1'); if(d && ss.getSheets().length>1 && d.getLastRow()===0) ss.deleteSheet(d); }

function hash_(id, key){ var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, id+'|'+key); return b.map(function(x){ return ('0'+((x+256)%256).toString(16)).slice(-2); }).join(''); }
// La hoja nunca guarda claves: solo una huella. Para reiniciar la clave de un jugador, borra su celda "clave".
function doPost(e){ var lock = LockService.getScriptLock(); try{ lock.waitLock(8000);
    var d = JSON.parse(e.postData.contents); var sh = sheet_('Jugadores', HEAD); var n = sh.getLastRow()-1; var key = String(d.key||'').replace(/[^a-f0-9]/gi,'').slice(0,64);
    var base = n>0 ? sh.getRange(2,1,n,2).getValues() : []; var name = clean_(d.name,14)||'Sin nombre', low = name.toLowerCase();
    if(d.op==='login'){ for(var k=0;k<base.length;k++) if(String(base[k][1]).toLowerCase()===low){ var r = sh.getRange(k+2,19,1,2).getValues()[0];
        if(key.length>=8 && r[0] && r[0]===hash_(base[k][0],key)){ var sv = {}; try{ sv = JSON.parse(r[1]); }catch(x){} return out_({ok:true, id:base[k][0], save:sv}); } return out_({ok:false, err:'key'}); }
      return out_({ok:false, err:'key'}); }
    var id = String(d.id||'').replace(/[^a-z0-9]/gi,'').slice(0,24); if(id.length<6) return out_({ok:false});
    var now = new Date(); var w = {}; var at = -1;
    for(var i=0;i<base.length;i++){ if(base[i][0]===id) at = i+2; else if(String(base[i][1]).toLowerCase()===low) return out_({ok:false, err:'taken'}); }
    var stored = at>0 ? String(sh.getRange(at,19).getValue()||'') : '';
    if(stored){ var oldKey = String(d.oldKey||'').replace(/[^a-f0-9]/gi,'').slice(0,64); if(stored!==hash_(id,key) && !(d.op==='register' && oldKey && stored===hash_(id,oldKey))) return out_({ok:false, err:'key'}); }
    WORLDS.forEach(function(k){ var a = (d.w && d.w[k]) || []; w[k] = [a[0]?1:0, num_(a[1],999), Math.max(-1, Math.min(5, Math.floor(Number(a[2]==null?-1:a[2])))), a[3]?1:0]; });
    var blob = ''; try{ blob = JSON.stringify(d.save||{}); }catch(x){} if(blob.length>45000) blob = '';
    var cn = num_(d.country,19)===17 ? pais_(d.cname) : '';
    var row = [id, name, cn || PAISES[num_(d.country,19)], num_(d.badge,18), num_(d.points,99999), num_(d.level,999), num_(d.orbs,6), num_(d.gems,9999), num_(d.cards,99),
      num_(d.rvOk,30), num_(d.rvTot,30), num_(d.refl,6), num_(d.falls,99999), Math.round(num_(d.time,9999999)/60), num_(d.plays,99999), now, now, JSON.stringify({c:num_(d.country,19),n:cn,b:num_(d.badge,18),t:num_(d.time,9999999),w:w}),
      key.length>=8 ? hash_(id,key) : stored, blob];
    if(at>0){ row[16] = sh.getRange(at,17).getValue() || now; if(!blob) row[19] = sh.getRange(at,20).getValue(); sh.getRange(at,1,1,row.length).setValues([row]); } else { if(sh.getLastRow()>5000) return out_({ok:false}); sh.appendRow(row); }
    if(d.reflText){ var rs = sheet_('Reflexiones', ['id','Apodo','Mundo','Reflexion','Fecha']); var all = rs.getLastRow()>1 ? rs.getRange(2,1,rs.getLastRow()-1,3).getValues() : [];
      WORLDS.forEach(function(k){ var t = clean_(d.reflText[k],200); if(!t) return; var p = -1; for(var j=0;j<all.length;j++) if(all[j][0]===id && all[j][2]===NAMES[k]){ p = j+2; break; }
        var rr = [id, row[1], NAMES[k], t, now]; if(p>0) rs.getRange(p,1,1,5).setValues([rr]); else rs.appendRow(rr); }); }
    return out_({ok:true});
  }catch(err){ return out_({ok:false}); } finally { try{ lock.releaseLock(); }catch(x){} } }

function doGet(e){ var sh = sheet_('Jugadores', HEAD); var n = sh.getLastRow()-1; var players = [];
  if(n>0){ var v = sh.getRange(2,1,n,PUB).getValues(); v.sort(function(a,b){ return b[4]-a[4]; }); v = v.slice(0, 200);
    players = v.map(function(r){ var x = {}; try{ x = JSON.parse(r[17]); }catch(err){}
      return {id:r[0], name:String(r[1]), country:x.c||0, cname:x.n||'', badge:x.b||0, points:r[4], level:r[5], orbs:r[6], gems:r[7], cards:r[8], rvOk:r[9], rvTot:r[10], refl:r[11], time:x.t||0, w:x.w||{}}; }); }
  return out_({players:players}); }
