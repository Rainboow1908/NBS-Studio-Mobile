/**
 * NBS Studio v6 — Layer-based rows, Key slider, Multilingual, MIDI fix
 */
(function(){
"use strict";
let ast, song, player, editor, clipboard=null, undoStack=[], redoStack=[];
let _longPressTimer=null, _pressPos=null, _panTouches={}, _selectedNote=null;
window.lang='zh';// global for t() in lang.js
let lang = window.lang;// local alias
const $=id=>document.getElementById(id);

function fmtTime(sec){if(isNaN(sec)||sec<0)return'0:00';const m=Math.floor(sec/60);return m+':'+String(Math.floor(sec%60)).padStart(2,'0');}
const INS_NAMES=['Harp','Bass','BDrum','Snare','Hat','Guitar','Flute','Bell','Chime','Xylophone','IronXy','CowBell','Didg','Bit','Banjo','Pling'];
const INS_COLS=['#e94560','#9b59b6','#3498db','#2ecc71','#f39c12','#e74c3c','#1abc9c','#f1c40f','#8e44ad','#16a085','#d35400','#c0392b','#2980b9','#27ae60','#7f8c8d','#2c3e50'];
const BLOCK_TEX=['stone','oak_planks','cobblestone','sand','glass','white_wool','clay','gold_block','packed_ice','bone_block_side','iron_block','soul_sand','pumpkin_side','emerald_block','hay_block_side','glowstone'];

function pushUndo(snap){undoStack.push(snap);if(undoStack.length>50)undoStack.shift();redoStack=[];refreshUndoBtns();}
function refreshUndoBtns(){const u=$('tbUndo'),r=$('tbRedo');if(u){u.disabled=!undoStack.length;r.disabled=!redoStack.length;}}
function delNotes(list){const s=new Set(list);song.notes=song.notes.filter(n=>!s.has(n));player.loadSong(song);if(editor)editor._notes=song.notes;}

// ═══════════════ INIT ═══════════════

function initApp(){
  try{
    ast=window.audioCtx=new(window.AudioContext||window.webkitAudioContext)();
    player=new NBSPlayer(ast);

    // Generate Minecraft-style block textures using Canvas (no file loading)
    window._blockImgs=[];
    for(let i=0;i<16;i++){
      const c=document.createElement('canvas');c.width=16;c.height=16;
      const x=c.getContext('2d');
      const col=INS_COLS[i];
      x.fillStyle=col;x.fillRect(0,0,16,16);
      // Top-left highlight (lighting)
      x.fillStyle='rgba(255,255,255,0.25)';x.fillRect(0,0,16,3);x.fillRect(0,0,3,16);
      // Bottom-right shadow
      x.fillStyle='rgba(0,0,0,0.3)';x.fillRect(0,13,16,3);x.fillRect(13,0,3,16);
      // Subtle noise
      x.fillStyle='rgba(255,255,255,0.08)';
      for(let p=0;p<12;p++)x.fillRect((p*7+3)%16,(p*5+2)%16,2,2);
      x.fillStyle='rgba(0,0,0,0.08)';
      for(let p=0;p<12;p++)x.fillRect((p*11+5)%16,(p*3+7)%16,2,2);
      window._blockImgs[i]=c;
    }

    safeClick('tbNew',newSong);safeClick('tbOpen',()=>$('fileInput')?.click());
    safeClick('tbSave',saveSong);
    safeClick('tbExport',exportSchematic);
    safeClick('tbCut',actionCut);safeClick('tbCopy',actionCopy);
    safeClick('tbPaste',actionPaste);safeClick('tbDelete',actionDelete);
    safeClick('tbUndo',actionUndo);safeClick('tbRedo',actionRedo);
    safeClick('tbTempoDn',()=>changeTempo(-0.5));safeClick('tbTempoUp',()=>changeTempo(0.5));
    safeClick('tbPlay',togglePlay);safeClick('tbStop',()=>player?.stop());
    safeClick('tbApplyProp',applyProperties);
    safeClick('tbProps',showSongProperties);safeClick('tbMenu',showMenu);

    const sb=$('seekBar');if(sb)sb.oninput=e=>{
      if(!song||!player._sorted)return;const t=Math.round(e.target.value/1000*player.totalTicks);
      player.seek(t);if(editor){editor.tick=t;editor.repaint();}
    };
    const vs=$('volSlider');if(vs)vs.oninput=e=>player.setVolume(e.target.value/100);
    const cf=$('chkFollow');if(cf){cf.checked=true;cf.onchange=e=>{if(editor)editor.followPlayback=e.target.checked;};}
    const fi=$('fileInput');if(fi)fi.onchange=e=>{
      const f=e.target.files[0];if(!f){fi.value='';return;}status(t('loading')+' '+f.name+'...');
      const r=new FileReader();r.onload=ev=>{try{loadSong(NBSParser.parse(ev.target.result));}catch(err){alert(err.message);}};
      r.readAsArrayBuffer(f);fi.value='';
    };
    buildInsSel();
    player.onPlay=()=>{el('tbPlay','⏸');addCls('tbPlay','playing');if($('tbStop'))$('tbStop').disabled=false;status(t('playing'));};
    player.onPause=()=>{el('tbPlay','▶');remCls('tbPlay','playing');status(t('paused'));};
    player.onStop=()=>{el('tbPlay','▶');remCls('tbPlay','playing');status(t('stopped'));if(editor){editor.tick=0;editor.repaint();}if($('seekBar'))$('seekBar').value=0;};
    player.onComplete=()=>{el('tbPlay','▶');remCls('tbPlay','playing');status(t('done'));};
    player.onTick=(cur,tot)=>{
      if($('seekBar'))$('seekBar').value=tot>0?Math.round(cur/tot*1000):0;
      if($('timeLabel'))$('timeLabel').textContent=fmtTime(cur/player._tps)+' / '+fmtTime(tot/player._tps);
      if(editor){if(editor.followPlayback)editor.scrollToTick(cur);editor.repaint();}
    };
    try{editor=new PianoRollEditor('pianoRoll','layerPanel');}catch(e){status('Editor err: '+e.message);}
    status(t('tapHint'));
  }catch(e){alert('Init error: '+e.message);}
}

function safeClick(id,fn){const e=$(id);if(e)e.addEventListener('click',fn);}
function el(id,txt){const e=$(id);if(e)e.textContent=txt;}
function addCls(id,cls){const e=$(id);if(e)e.classList.add(cls);}
function remCls(id,cls){const e=$(id);if(e)e.classList.remove(cls);}
function status(s){el('statusText',s);}

// ═══════════════ SONG OPS ═══════════════

function loadSong(s){
  song=s;player.loadSong(s);_selectedNote=null;
  el('tbTitle',s.name||t('unknown'));el('tbTempo',s.tempo.toFixed(1));
  if($('tbPlay'))$('tbPlay').disabled=false;if($('tbStop'))$('tbStop').disabled=true;
  refreshUndoBtns();if(editor)editor.setSong(song);
  buildInsSel();updatePropInfo();undoStack=[];redoStack=[];clipboard=null;
  status(t('ready')+' — '+s.notes.length+' '+t('notes')+', '+s.height+' '+t('layers'));
}
function newSong(){loadSong({version:5,firstCustomIndex:16,songLength:0,height:8,name:t('newSongName'),author:t('unknown'),originalAuthor:'',description:'',tempo:10,timeSignature:4,loop:false,loopMax:0,loopStart:0,notes:[],layerNames:Array(8).fill(''),layerVolumes:Array(8).fill(100),layerStereo:Array(8).fill(100),customInstruments:[],midiFileName:''});}
function saveSong(){
  if(!song)return;
  try{const b=NBSSerializer.serialize(song),blob=new Blob([b],{type:'application/octet-stream'}),nm=(song.name||'song')+'.nbs';
    if(navigator.share&&navigator.canShare){navigator.share({title:'Save NBS',files:[new File([blob],nm)]}).catch(()=>{});return;}
    const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=nm;document.body.appendChild(a);a.click();
    setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},500);status(t('saved'));
  }catch(e){status('Save fail');}
}
function changeTempo(d){if(!song)return;song.tempo=Math.max(1,Math.min(99.9,song.tempo+d));el('tbTempo',song.tempo.toFixed(1));player.loadSong(song);}
function togglePlay(){if(!player)return;player.playing?player.pause():player.play();}

// ═══════════════ EDIT ACTIONS ═══════════════

function actionCut(){if(!editor||!song)return;const sel=editor.sel();if(!sel.length)return;pushUndo(song.notes.map(n=>({...n})));clipboard=sel.map(n=>({...n}));const t0=sel[0].tick,l0=Math.min(...sel.map(n=>n.layer));clipboard.forEach(n=>{n.tick-=t0;n.layer-=l0;});delNotes(sel);editor.clearSel();editor._notes=song.notes;editor.repaint();}
function actionCopy(){if(!editor||!song)return;const sel=editor.sel();if(!sel.length)return;clipboard=sel.map(n=>({...n}));const t0=sel[0].tick,l0=Math.min(...sel.map(n=>n.layer));clipboard.forEach(n=>{n.tick-=t0;n.layer-=l0;});status(t('copiedN')+' '+clipboard.length);}
function actionPaste(){if(!clipboard||!editor||!song)return;pushUndo(song.notes.map(n=>({...n})));const t0=editor.tick;clipboard.forEach(n=>{const nn={...n};nn.tick+=t0;song.notes.push(nn);});player.loadSong(song);editor._notes=song.notes;editor.repaint();status(t('pasted')+' '+clipboard.length);}
function actionDelete(){if(!editor||!song)return;const sel=editor.sel();if(sel.length){pushUndo(song.notes.map(n=>({...n})));delNotes(sel);editor.clearSel();}else if(_selectedNote){pushUndo(song.notes.map(x=>({...x})));delNotes([_selectedNote]);_selectedNote=null;}editor._notes=song.notes;editor.repaint();}
function actionUndo(){if(!undoStack.length)return;redoStack.push(song.notes.map(n=>({...n})));song.notes=undoStack.pop();player.loadSong(song);editor._notes=song.notes;editor.repaint();refreshUndoBtns();}
function actionRedo(){if(!redoStack.length)return;undoStack.push(song.notes.map(n=>({...n})));song.notes=redoStack.pop();player.loadSong(song);editor._notes=song.notes;editor.repaint();refreshUndoBtns();}

function buildInsSel(){const sel=$('selInstrument');if(!sel)return;sel.innerHTML='';INS_NAMES.forEach((n,i)=>{const o=document.createElement('option');o.value=i;o.textContent=n;sel.appendChild(o);});}
function updatePropInfo(){if(!song)return;el('propInfo',song.notes.length+' '+t('notes')+' · '+song.height+' '+t('layers'));}

function applyProperties(){
  if(!editor||!song)return;
  let targets=[];
  if(_selectedNote)targets=[_selectedNote];
  else{const s=editor.sel();if(s.length)targets=s;else{const n=editor._noteAt(editor.tick,editor.selLayer||0);if(n)targets=[n];}}
  if(!targets.length)return;
  pushUndo(song.notes.map(n=>({...n})));
  const key=parseInt($('inpKey')?.value)||45,v=parseInt($('inpVel')?.value)||100,p=parseInt($('inpPan')?.value)||100,pi=parseInt($('inpPitch')?.value)||0,ins=parseInt($('selInstrument')?.value)||0;
  targets.forEach(n=>{n.key=Math.max(0,Math.min(87,key));n.velocity=v;n.pan=p;n.pitch=pi;n.instrument=ins;});
  player.loadSong(song);editor.repaint();status(t('applied')+' '+targets.length);
}

function showContextMenu(x,y,note){
  if(!song||!editor||player.playing)return;
  _selectedNote=note;editor.repaint();
  const m=document.createElement('div');
  m.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;background:#16213e;border:1px solid #e94560;border-radius:8px;padding:4px;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,0.7);min-width:140px';
  [
    {l:t('ctxInst'),a:()=>{if($('selInstrument'))$('selInstrument').value=note.instrument;}},
    {l:t('ctxVel'),a:()=>{if($('inpVel'))$('inpVel').value=note.velocity;status(t('editVel'));}},
    {l:t('ctxPan'),a:()=>{if($('inpPan'))$('inpPan').value=note.pan;}},
    {l:t('ctxPitch'),a:()=>{if($('inpKey'))$('inpKey').value=note.key;if($('inpPitch'))$('inpPitch').value=note.pitch|0;}},
    {l:t('ctxDelete'),a:()=>{pushUndo(song.notes.map(n=>({...n})));delNotes([note]);editor._notes=song.notes;editor.repaint();_selectedNote=null;}},
    {l:t('ctxDup'),a:()=>{pushUndo(song.notes.map(n=>({...n})));song.notes.push({...note,tick:note.tick+4});player.loadSong(song);editor._notes=song.notes;editor.repaint();}},
  ].forEach(it=>{
    const b=document.createElement('button');b.textContent=it.l;
    b.style.cssText='display:block;width:100%;text-align:left;background:none;border:none;color:#ddd;padding:6px 12px;font-size:12px;cursor:pointer;border-radius:4px';
    b.onpointerenter=()=>b.style.background='#0f3460';b.onpointerleave=()=>b.style.background='none';
    b.onclick=()=>{it.a();document.body.removeChild(m);};m.appendChild(b);
  });
  document.body.appendChild(m);
  const close=()=>{if(document.body.contains(m))document.body.removeChild(m);};
  setTimeout(close,5000);document.addEventListener('pointerdown',function cmClose(eve){if(!m.contains(eve.target)){close();document.removeEventListener('pointerdown',cmClose);}});
}

// ═══════════════ MODALS ═══════════════

function modal(content,title=''){
  const prev=document.querySelector('#modalOverlay .modal');if(prev)document.getElementById('modalOverlay').removeChild(prev);
  const d=document.createElement('div');d.className='modal';d.innerHTML='<h3>'+title+'</h3>'+content;
  const overlay=document.getElementById('modalOverlay');overlay.style.display='flex';overlay.appendChild(d);
  return{close:()=>{overlay.style.display='none';if(overlay.contains(d))overlay.removeChild(d);},el:sel=>d.querySelector(sel)};
}
function closeModal(){const o=document.getElementById('modalOverlay');o.style.display='none';const m=o.querySelector('.modal');if(m)o.removeChild(m);}
document.addEventListener('click',e=>{if(e.target.id==='modalOverlay')closeModal();});

function showSongProperties(){
  if(!song)return;
  const m=modal(
    '<label>'+t('propName')+'</label><input id="mpName" value="'+(song.name||'').replace(/"/g,'&quot;')+'">'+
    '<label>'+t('propAuth')+'</label><input id="mpAuth" value="'+(song.author||'').replace(/"/g,'&quot;')+'">'+
    '<label>'+t('propOrig')+'</label><input id="mpOrig" value="'+(song.originalAuthor||'').replace(/"/g,'&quot;')+'">'+
    '<label>'+t('propDesc')+'</label><textarea id="mpDesc">'+(song.description||'')+'</textarea>'+
    '<div class="sep-line"></div><label>'+t('propTS')+'</label><input type="number" id="mpTS" value="'+(song.timeSignature||4)+'" min="2" max="8">'+
    '<div class="row-check"><input type="checkbox" id="mpLoop"'+(song.loop?' checked':'')+'><span>'+t('propLoop')+'</span></div>'+
    '<label>'+t('propLoopStart')+'</label><input type="number" id="mpLS" value="'+(song.loopStart||0)+'" min="0">'+
    '<label>'+t('propLoopCount')+'</label><input type="number" id="mpLM" value="'+(song.loopMax||0)+'" min="0">'+
    '<div class="row"><button class="primary" id="mpOK">'+t('propOK')+'</button><button id="mpCancel">'+t('propCancel')+'</button></div>',t('propSong'));
  m.el('#mpOK').onclick=()=>{song.name=m.el('#mpName').value;song.author=m.el('#mpAuth').value;song.originalAuthor=m.el('#mpOrig').value;song.description=m.el('#mpDesc').value;song.timeSignature=parseInt(m.el('#mpTS').value)||4;song.loop=m.el('#mpLoop').checked;song.loopStart=parseInt(m.el('#mpLS').value)||0;song.loopMax=parseInt(m.el('#mpLM').value)||0;el('tbTitle',song.name||'');m.close();};
  m.el('#mpCancel').onclick=()=>m.close();
}
function showSongInfo(){if(!song)return;const m=modal('<div style="text-align:center;padding:8px"><h2 style="color:#e94560;font-size:18px">'+(song.name||'')+'</h2>'+(song.author?'<div style="color:#ccc;font-size:13px">'+song.author+'</div>':'')+'<div style="margin:10px 0;color:#aaa;font-size:11px">'+(song.description||'')+'</div><div style="font-size:11px;color:#667">Tempo: '+song.tempo.toFixed(1)+' t/s · '+song.notes.length+' '+t('notes')+'</div></div><div class="row"><button class="primary" id="miOK">'+t('propOK')+'</button></div>',t('songInfo'));m.el('#miOK').onclick=()=>m.close();}
function showSaveOptions(){if(!song)return;const v=song.version||5;const opts=[{v:5,l:'v5'},{v:4,l:'v4'},{v:3,l:'v3'},{v:2,l:'v2'},{v:1,l:'v1'},{v:0,l:'v0'}];let html='<select id="soVer">';opts.forEach(o=>{html+='<option value="'+o.v+'"'+(v===o.v?' selected':'')+'>'+o.l+'</option>';});html+='</select><div class="row"><button class="primary" id="soOK">'+t('propOK')+'</button><button id="soCancel">'+t('propCancel')+'</button></div>';const m=modal(html,t('saveVer'));m.el('#soOK').onclick=()=>{song.version=parseInt(m.el('#soVer').value);m.close();saveSong();};m.el('#soCancel').onclick=()=>m.close();}
function showPreferences(){
  const m=modal(
    '<div class="row-check"><input type="checkbox" id="prFollow"'+(editor&&editor.followPlayback?' checked':'')+'><span>'+t('follow')+'</span></div>'+
    '<label>'+t('tickRate')+'</label><select id="prTickRate">'+
    '<option value="15">15ms (66fps)</option>'+
    '<option value="20">20ms (50fps)</option>'+
    '<option value="30">30ms (33fps)</option>'+
    '<option value="45"'+(parseInt(localStorage.getItem('nbsTickInterval')||'45')===45?' selected':'')+'>45ms (22fps)</option>'+
    '<option value="60">60ms (16fps)</option>'+
    '<option value="100">100ms (10fps)</option>'+
    '</select>'+
    '<label>'+t('langSel')+'</label><select id="prLang">'+
    '<option value="zh"'+(lang==='zh'?' selected':'')+'>简体中文</option>'+
    '<option value="en"'+(lang==='en'?' selected':'')+'>English</option>'+
    '<option value="ja"'+(lang==='ja'?' selected':'')+'>日本語</option>'+
    '<option value="ko"'+(lang==='ko'?' selected':'')+'>한국어</option>'+
    '<option value="es"'+(lang==='es'?' selected':'')+'>Español</option>'+
    '<option value="fr"'+(lang==='fr'?' selected':'')+'>Français</option>'+
    '<option value="de"'+(lang==='de'?' selected':'')+'>Deutsch</option>'+
    '</select>'+
    '<div class="row"><button class="primary" id="prOK">'+t('pOK')+'</button><button id="prCancel">'+t('pCancel')+'</button></div>',
    t('prefs'));
  m.el('#prOK').onclick=()=>{
    if(editor)editor.followPlayback=m.el('#prFollow').checked;
    lang=window.lang=m.el('#prLang').value;
    const tr=parseInt(m.el('#prTickRate').value);
    localStorage.setItem('nbsTickInterval',tr);
    if(player)player.tickInterval=tr;
    m.close();
    if(song)loadSong({...song,notes:[...song.notes]});
    status(t('prefSaved'));
  };
  m.el('#prCancel').onclick=()=>m.close();
}
function showAbout(){modal('<div style="text-align:center"><div style="font-size:40px">🎵</div><div style="font-size:18px;color:#e94560;font-weight:700">'+t('aboutTitle')+'</div><div style="font-size:11px;color:#667">'+t('aboutSub')+'</div><div class="sep-line"></div><div style="font-size:10px;color:#889">'+t('aboutText')+'</div><div class="sep-line"></div><div style="font-size:10px;color:#667">'+t('aboutGit')+'</div></div><div class="row"><button class="primary" onclick="closeModal()">'+t('propOK')+'</button></div>',t('about'));}
}

function showMenu(e){
  const items=[
    {l:t('menuNew'),a:newSong},{l:t('menuOpen'),a:()=>$('fileInput')?.click()},
    {l:t('menuMIDI'),a:importMIDI},{l:t('menuSave'),a:saveSong},
    {l:t('menuSaveOpts'),a:showSaveOptions},null,
    {l:t('menuInfo'),a:()=>{if(song)showSongInfo();}},{l:t('menuProps'),a:showSongProperties},
    {l:t('menuSchematic'),a:exportSchematic},null,
    {l:t('menuPrefs'),a:showPreferences},{l:t('menuAbout'),a:showAbout},
  ];
  const d=document.createElement('div');d.style.cssText='position:fixed;z-index:9999;background:#16213e;border:1px solid #0f3460;border-radius:8px;padding:4px;box-shadow:0 4px 16px rgba(0,0,0,0.6);min-width:170px';
  const btn=$('tbMenu');if(btn){const r=btn.getBoundingClientRect();d.style.left=r.left+'px';d.style.top=(r.bottom+4)+'px';}
  items.forEach(it=>{if(!it){const sep=document.createElement('div');sep.style.cssText='height:1px;background:#0f3460;margin:3px 0';d.appendChild(sep);return;}const b=document.createElement('button');b.textContent=it.l;b.style.cssText='display:block;width:100%;text-align:left;background:none;border:none;color:#ddd;padding:6px 12px;font-size:12px;cursor:pointer;border-radius:4px';b.onpointerenter=()=>b.style.background='#0f3460';b.onpointerleave=()=>b.style.background='none';b.onclick=()=>{it.a();document.body.removeChild(d);};d.appendChild(b);});
  document.body.appendChild(d);document.addEventListener('pointerdown',function rm(eve){if(!d.contains(eve.target)){if(document.body.contains(d))document.body.removeChild(d);document.removeEventListener('pointerdown',rm);}});
}

// ═══════════════ MIDI IMPORT ═══════════════

function importMIDI(){
  const fi=document.createElement('input');fi.type='file';
  fi.onchange=e=>{const f=e.target.files[0];if(!f)return;
    // Show settings dialog before importing
    const m=modal(
      '<div class="row-check"><input type="checkbox" id="midSilent" checked><span>'+t('midRemoveSilent')+'</span></div>'+
      '<div class="row-check"><input type="checkbox" id="midTempo" checked><span>'+t('midUseTempo')+'</span></div>'+
      '<div class="row-check"><input type="checkbox" id="midOctave"><span>'+t('midOctave')+'</span></div>'+
      '<div class="row-check"><input type="checkbox" id="midVel"><span>'+t('midVel')+'</span></div>'+
      '<div class="row-check"><input type="checkbox" id="midName"><span>'+t('midNameLayers')+'</span></div>'+
      '<div class="row-check" style="margin-left:16px"><input type="checkbox" id="midNamePatch" disabled><span>'+t('midNamePatch')+'</span></div>'+
      '<div class="sep-line"></div>'+
      '<label>'+t('midPrecision')+'</label><select id="midPrec"><option value="0">1x</option><option value="1">2x</option><option value="2">4x</option><option value="3">8x</option></select>'+
      '<div class="row"><button class="primary" id="midOK">'+t('import')+'</button><button id="midCancel">'+t('pCancel')+'</button></div>',
      t('midi'));
    document.getElementById('midName').onchange=function(){document.getElementById('midNamePatch').disabled=!this.checked;};
    m.el('#midOK').onclick=()=>{
      const opts={
        removeSilent:document.getElementById('midSilent').checked,
        useTempo:document.getElementById('midTempo').checked,
        octaveRange:document.getElementById('midOctave').checked,
        readVelocity:document.getElementById('midVel').checked,
        nameLayers:document.getElementById('midName').checked,
        nameByPatch:document.getElementById('midNamePatch').checked,
        precision:parseInt(document.getElementById('midPrec').value)||0
      };
      m.close();
      status(t('loading')+' '+f.name+'...');
      const r=new FileReader();r.onload=ev=>{try{
        const data=MIDIParser.parse(ev.target.result,opts);
        if(!data||!data.notes||!data.notes.length){alert(t('noMIDINotes'));return;}
        loadSong(data);
        status(t('imported')+' '+data.notes.length);
      }catch(err){alert(t('midiErr')+': '+err.message);}};
      r.readAsArrayBuffer(f);
    };
    m.el('#midCancel').onclick=()=>m.close();
  };
  document.body.appendChild(fi);setTimeout(()=>{fi.click();document.body.removeChild(fi);},100);
}

// Add MIDI dialog translations
(function(){
  const a=L.en;a.midRemoveSilent='Remove silent start';a.midUseTempo='Use tempo from file';
  a.midNameLayers='Name layers';a.midNamePatch='...by instrument';a.midPrecision='Precision';
  a.import='Import';
  const z=L.zh;z.midRemoveSilent='去除开头的空白';z.midUseTempo='使用文件内的速度';
  z.midNameLayers='给每层命名';z.midNamePatch='...根据乐器';z.midPrecision='精度';
  z.midOctave='限制八度范围';z.midVel='读取力度';
  z.import='导入';
  const ae=L.en;ae.midOctave='Keep in octave range';ae.midVel='Read velocity';
})();

// Schematic Export with full options dialog
function exportSchematic(){
  if(!song){status(t('noNotes'));return;}
  const m=modal(
    '<label>'+t('schLayout')+'</label>'+
    '<select id="schLayout"><option value="0">'+t('schCircular')+'</option><option value="1">'+t('schSimple')+'</option></select>'+
    '<canvas id="schPreview" width="260" height="100" style="display:block;width:100%;border-radius:6px;margin:4px 0;background:#0d0d1a"></canvas>'+
    '<label>'+t('schBlocksPerRow')+' (5-100)</label>'+
    '<input type="number" id="schBPR" value="8" min="5" max="100">'+
    '<div class="sep-line"></div>'+
    '<label>'+t('schTempo')+'</label>'+
    '<select id="schTempo"><option value="0">10 t/s</option><option value="1">5 t/s</option><option value="2">2.5 t/s</option></select>'+
    '<div class="sep-line"></div>'+
    '<div class="row-check"><input type="checkbox" id="schCompress" checked><span>'+t('schCompress')+'</span></div>'+
    '<div class="row-check"><input type="checkbox" id="schInclLocked"><span>'+t('schInclLocked')+'</span></div>'+
    '<div class="row-check"><input type="checkbox" id="schLoop"><span>'+t('schLoopOpt')+'</span></div>'+
    '<div class="sep-line"></div>'+
    '<label>'+t('schGroundBlock')+' ID</label><input type="number" id="schGB" value="1" min="0" max="255">'+
    '<label>'+t('schWalkBlock')+' ID</label><input type="number" id="schWB" value="35" min="0" max="255">'+
    '<label>'+t('schCircuitBlock')+' ID</label><input type="number" id="schCB" value="35" min="0" max="255">'+
    '<div class="row"><button class="primary" id="schOK">'+t('schExport')+'</button><button id="schCancel">'+t('propCancel')+'</button></div>'+
    '<div style="font-size:10px;color:#556;text-align:center;margin-top:6px">'+t('exportHint')+'</div>',
    t('exportSch'));
  // Layout preview: draw walkway diagram on canvas
  function drawPreview(layout){
    const cv=m.el('#schPreview');
    if(!cv||!cv.getContext)return;
    const x=cv.getContext('2d'),w=cv.width,h=cv.height;
    x.clearRect(0,0,w,h);
    x.fillStyle='#1a1a2e';x.fillRect(0,0,w,h);
    // Draw a simple top-down layout diagram
    if(layout===1){
      // Simple walkway: rows of blocks with straight path
      for(let r=0;r<4;r++)for(let c=0;c<8;c++){
        const bx=c*28+18,by=r*18+10;
        x.fillStyle='#555';x.fillRect(bx,by,16,10);
        x.fillStyle='#888';x.fillRect(bx+1,by+1,14,8);
      }
      x.fillStyle='#e94560';x.fillRect(18,42,8,6); // path
      x.fillStyle='#e94560';x.fillRect(200,42,8,6);
      x.font='9px sans-serif';x.fillStyle='#667';
      x.fillText('→ path',18,56);x.fillText('→ path',200,56);
    }else{
      // Circular walkway: circular arrangement
      const cx=w/2,cy=h/2-5;
      x.strokeStyle='#e94560';x.lineWidth=2;x.setLineDash([4,4]);
      x.beginPath();x.arc(cx,cy,30,0,Math.PI*2);x.stroke();
      x.setLineDash([]);
      // Blocks around the circle
      for(let a=0;a<12;a++){
        const ang=a/12*Math.PI*2,px=cx+Math.cos(ang)*30,py=cy+Math.sin(ang)*30;
        x.fillStyle='#555';x.fillRect(px-6,py-4,12,8);
        x.fillStyle='#888';x.fillRect(px-5,py-3,10,6);
      }
      x.font='9px sans-serif';x.fillStyle='#667';
      x.fillText('circular path',cx-30,cy+48);
      // Label
      x.fillStyle='#e94560';x.font='bold 14px sans-serif';
      x.fillText('⏺',cx-5,cy+4);
    }
    x.font='8px sans-serif';x.fillStyle='#556';
    x.fillText('blocks arranged in Minecraft world',8,h-4);
  }
  drawPreview(0);
  const selLayout=m.el('#schLayout');
  if(selLayout)selLayout.onchange=()=>drawPreview(parseInt(selLayout.value)||0);
  m.el('#schOK').onclick=()=>{
    try{
      const opts={
        blocksPerRow:parseInt(m.el('#schBPR').value)||8,
        tempoIndex:parseInt(m.el('#schTempo').value)||0,
        layout:parseInt(m.el('#schLayout').value)||0,
        compress:m.el('#schCompress').checked,
        includeLocked:m.el('#schInclLocked').checked,
        loop:m.el('#schLoop').checked,
        groundBlock:parseInt(m.el('#schGB').value)||1,
        walkwayBlock:parseInt(m.el('#schWB').value)||35,
        circuitBlock:parseInt(m.el('#schCB').value)||35,
      };
      const buf=SchematicExporter.export(song,opts);
      const blob=new Blob([buf],{type:'application/octet-stream'}),name=(song.name||'song').replace(/[^a-zA-Z0-9_-]/g,'_')+'.schem';
      if(navigator.share&&navigator.canShare){navigator.share({title:'Export Schematic',files:[new File([blob],name)]}).catch(()=>{});m.close();return;}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();
      setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},500);
      status(t('exported')+': '+name);m.close();
    }catch(e){status(t('schemErr')+': '+e.message);}
  };
  m.el('#schCancel').onclick=()=>m.close();
}

// Add schematic translation strings
L.en.schLayout='Layout';L.en.schCircular='Circular walkway';L.en.schSimple='Simple walkway';
L.en.schBlocksPerRow='Blocks per row';L.en.schTempo='Tempo';
L.en.schCompress='Compress layers';L.en.schInclLocked='Include locked layers';
L.en.schLoopOpt='Include looping lever';L.en.schGroundBlock='Ground block ID';
L.en.schWalkBlock='Walkway block ID';L.en.schCircuitBlock='Circuit block ID';
L.en.schExport='Export Schematic';
L.zh.schLayout='布局';L.zh.schCircular='环形过道';L.zh.schSimple='普通过道';
L.zh.schBlocksPerRow='每行方块数';L.zh.schTempo='速度';
L.zh.schCompress='压缩每层';L.zh.schInclLocked='包括锁定图层';
L.zh.schLoopOpt='包括循环拉杆';L.zh.schGroundBlock='地板方块ID';
L.zh.schWalkBlock='过道方块ID';L.zh.schCircuitBlock='电路方块ID';
L.zh.schExport='导出 Schematic';

L.en.notMIDI='Not a valid MIDI file';L.en.notMIDI='no notes found';
L.zh.notMIDI='不是有效的MIDI文件';L.zh.notMIDI='未找到音符';

// ═══════════════ PIANO ROLL EDITOR v2 (layer-based rows) ═══════════════

class PianoRollEditor {
  constructor(rollId,panelId){
    this.cnv=$(rollId);this.panel=$(panelId);
    if(!this.cnv||!this.panel){console.warn('Missing canvas/panel');return;}
    this.rctx=this.cnv.getContext('2d');
    this.song=null;this.tick=0;this.followPlayback=true;this._notes=[];
    this.LAYER_W=120;this.ROW_H=28;this.TICK_W=10;this.HEADER_H=28;
    this.scrollX=0;this.scrollY=0;
    this.selX=0;this.selY=0;this.selW=0;this.selH=0;this.selLayer=0;
    this._drag=false;this._dragMode=null;this._dragPos=null;this._dragOrig=null;this._moved=false;
    this._bind();this._size();this._buildPanel();
    window.addEventListener('resize',()=>{this._size();this._buildPanel();});
  }

  _maxScrollY(){
    if(!this.song||!this.cnv)return 0;
    return Math.max(0, this.HEADER_H + (this.song.height||8) * this.ROW_H - this.cnv.height + 4);
  }
  _clampScroll(){
    const maxY=this._maxScrollY();
    this.scrollY=Math.max(0,Math.min(maxY,this.scrollY));
    if(this.panel)this.panel.scrollTop=this.scrollY;
  }
  setSong(s){
    this.song=s;this._notes=s?[...s.notes]:[];this.tick=0;this.scrollX=0;this.scrollY=0;
    this.selX=this.selY=this.selW=this.selH=0;this._buildPanel();this.repaint();
  }
  sel(){
    if(!this.song||!this.selW||!this.selH)return[];
    const x0=this.selX,x1=this.selX+this.selW,y0=this.selY,y1=this.selY+this.selH;
    return this._notes.filter(n=>{return n.tick>=x0&&n.tick<=x1&&(n.layer||0)>=y0&&(n.layer||0)<=y1;});
  }
  clearSel(){this.selX=this.selY=this.selW=this.selH=0;this.repaint();}
  _noteAt(tick,layer){return this._notes.find(n=>Math.abs(n.tick-tick)<=0.1&&(n.layer||0)===layer)||null;}

  // ── Layer Panel ──
  _buildPanel(){
    if(!this.panel||!this.song){if(this.panel)this.panel.innerHTML='';return;}
    const p=this.panel,h=this.song.height||8;
    p.innerHTML='<div style="height:'+this.HEADER_H+'px;display:flex;align-items:end;justify-content:center;font-size:10px;color:#556">#</div>';
    for(let i=0;i<h;i++){
      const row=document.createElement('div');
      row.style.cssText='height:'+this.ROW_H+'px;display:flex;align-items:center;padding:0 4px;font-size:11px;color:#ccc;border-bottom:1px solid #223;gap:3px';
      const muted=this.song.layerVolumes[i]===0,soloed=this.song.layerStereo[i]===255;
      const name=this.song.layerNames[i]||'Layer '+(i+1);
      row.innerHTML='<span style="width:16px;text-align:center;cursor:pointer;color:'+(muted?'#e94560':'#556')+';font-size:10px" data-layer="'+i+'" data-act="mute">'+(muted?'M':'')+'</span><span style="width:14px;text-align:center;cursor:pointer;color:'+(soloed?'#f1c40f':'#445')+';font-size:10px" data-layer="'+i+'" data-act="solo">'+(soloed?'S':'')+'</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text;font-size:10px" data-layer="'+i+'" data-act="name" title="'+name+'">'+name+'</span>';
      row.addEventListener('click',e=>{
        const act=e.target.dataset.act,li=parseInt(e.target.dataset.layer);
        if(act==='mute'){this.song.layerVolumes[li]=this.song.layerVolumes[li]===0?100:0;this._buildPanel();}
        else if(act==='solo'){this.song.layerStereo[li]=this.song.layerStereo[li]===255?100:255;this._buildPanel();}
        else if(act==='name'){const inp=document.createElement('input');inp.value=name;inp.style.cssText='width:100%;font-size:10px;background:#12122a;color:#fff;border:1px solid #e94560;padding:1px 3px;border-radius:2px';e.target.replaceWith(inp);inp.focus();const save=()=>{this.song.layerNames[li]=inp.value;this._buildPanel();};inp.addEventListener('blur',save);inp.addEventListener('keydown',ev=>{if(ev.key==='Enter')save();});}
      });
      p.appendChild(row);
    }
    // Add layer button
    const addBtn=document.createElement('button');
    addBtn.textContent='+ Layer';addBtn.style.cssText='width:100%;margin-top:4px;background:#0f3460;color:#ddd;border:none;border-radius:4px;padding:4px;font-size:10px;cursor:pointer';
    addBtn.onclick=()=>{
      this.song.height++;this.song.layerNames.push('Layer '+(this.song.height));
      this.song.layerVolumes.push(100);this.song.layerStereo.push(100);
      this._buildPanel();this.repaint();
    };
    p.appendChild(addBtn);
    p.scrollTop=this.scrollY;
    p.onscroll=()=>{this.scrollY=p.scrollTop;this.repaint();};
  }

  // ── Events ──
  _bind(){
    const self=this,c=this.cnv;if(!c)return;
    const e2p=e=>{
      const r=c.getBoundingClientRect();
      const tx=Math.floor((e.clientX-r.left+self.scrollX)/self.TICK_W);
      const ly=Math.floor((e.clientY-r.top-self.HEADER_H+self.scrollY)/self.ROW_H);
      return{mx:e.clientX-r.left,my:e.clientY-r.top,tick:tx,layer:Math.max(0,Math.min((self.song?.height||8)-1,ly))};
    };

    const onDown=e=>{
      if(!self.song||player.playing)return;
      const p=e2p(e.touches&&e.touches.length===1?e.touches[0]:e);
      if(p.my<self.HEADER_H||p.mx<0||p.mx>c.width||p.my>c.height)return;
      self._dragPos={...p};self._drag=true;self._moved=false;
      _pressPos={x:e.clientX||e.touches[0].clientX,y:e.clientY||e.touches[0].clientY};
      self.selLayer=p.layer;
      const hit=self._noteAt(p.tick,p.layer);
      if(hit){
        self._dragNote=hit; // track by reference for smooth drag
        clearTimeout(_longPressTimer);_longPressTimer=setTimeout(()=>{if(self._drag&&!self._moved&&!player.playing&&_pressPos)showContextMenu(_pressPos.x,_pressPos.y,hit);},600);
      }else{
        self._dragNote=null;
      }
      self.repaint();
    };

    const onMove=e=>{
      if(e.touches&&e.touches.length>=2){clearTimeout(_longPressTimer);self._moved=true;const t0=e.touches[0],t1=e.touches[1];if(_panTouches.p0){self.scrollX=Math.max(0,self.scrollX-(t0.clientX-_panTouches.p0.x+t1.clientX-_panTouches.p1.x)/2);self.scrollY=Math.max(0,self.scrollY-(t0.clientY-_panTouches.p0.y+t1.clientY-_panTouches.p1.y)/2);self._clampScroll();}_panTouches={p0:{x:t0.clientX,y:t0.clientY},p1:{x:t1.clientX,y:t1.clientY}};self.repaint();return;}
      _panTouches={};if(!self._dragPos||player.playing)return;
      const p=e2p(e.touches&&e.touches.length===1?e.touches[0]:e);
      if(!self._moved&&(Math.abs(p.tick-self._dragPos.tick)>=1||Math.abs(p.layer-self._dragPos.layer)>=1)){
        self._moved=true;clearTimeout(_longPressTimer);
        if(self._dragNote){
          self._dragMode='note';self._dragOrig=self._notes.map(n=>({...n}));
        }else{self._dragMode='sel';self.selX=self._dragPos.tick;self.selY=self._dragPos.layer;self.selW=0;self.selH=0;_selectedNote=null;}
      }
      if(!self._moved)return;
      if(self._dragMode==='note'&&self._dragNote){
        self._dragNote.tick=Math.max(0,p.tick);self._dragNote.layer=Math.max(0,Math.min((self.song?.height||8)-1,p.layer));
        self._notes=song.notes;
      }else if(self._dragMode==='sel'){const x0=self._dragPos.tick,y0=self._dragPos.layer;self.selX=Math.min(x0,p.tick);self.selY=Math.min(y0,p.layer);self.selW=Math.abs(p.tick-x0)+1;self.selH=Math.abs(p.layer-y0)+1;}
      self.repaint();
    };

    const onUp=()=>{
      clearTimeout(_longPressTimer);_panTouches={};_pressPos=null;
      if(self._moved&&self._dragMode==='note'&&self._dragOrig){pushUndo(self._dragOrig);player.loadSong(song);self._notes=song.notes;refreshUndoBtns();updatePropInfo();}
      if(self._moved&&self._dragMode==='sel'){if(!self.sel().length){self.selX=self.selY=self.selW=self.selH=0;}}
      if(!self._moved&&!player.playing&&self.song&&self._dragPos){
        const p=self._dragPos;
        self.tick=p.tick;self.selLayer=p.layer;self.selX=self.selY=self.selW=self.selH=0;
        const existing=self._noteAt(p.tick,p.layer);
        if(existing){_selectedNote=existing;if($('inpKey'))$('inpKey').value=existing.key;if($('inpVel'))$('inpVel').value=existing.velocity;if($('inpPan'))$('inpPan').value=existing.pan;if($('inpPitch'))$('inpPitch').value=existing.pitch|0;if($('selInstrument'))$('selInstrument').value=existing.instrument;status(t('selected')+' @ tick '+existing.tick);}
        else{_selectedNote=null;pushUndo(self._notes.map(n=>({...n})));const nn={tick:p.tick,layer:p.layer,instrument:parseInt($('selInstrument')?.value)||0,key:parseInt($('inpKey')?.value)||45,velocity:100,pan:100,pitch:0};song.notes.push(nn);self._notes=song.notes;player.loadSong(song);updatePropInfo();refreshUndoBtns();status(t('created')+' @ tick '+p.tick);}
      }
      self._drag=false;self._dragMode=null;self._dragPos=null;self._dragOrig=null;self._moved=false;self.repaint();
    };

    c.addEventListener('mousedown',onDown);c.addEventListener('mousemove',onMove);c.addEventListener('mouseup',onUp);
    c.addEventListener('touchstart',e=>{e.preventDefault();onDown(e);},{passive:false});
    c.addEventListener('touchmove',e=>{e.preventDefault();onMove(e);},{passive:false});
    c.addEventListener('touchend',e=>{e.preventDefault();onUp();},{passive:false});
    c.addEventListener('wheel',e=>{e.preventDefault();self.scrollX=Math.max(0,self.scrollX+e.deltaX+e.deltaY*0.5);self.scrollY=Math.max(0,self.scrollY+e.deltaY);self._clampScroll();self.repaint();},{passive:false});
  }

  _preview(key,ins){const ctx=ast;if(ctx.state==='suspended')ctx.resume();const buf=player?._buffers?.[ins];if(buf){const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;src.playbackRate.value=Math.pow(2,(key-45)/12);g.gain.setValueAtTime(0.3,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+buf.duration/2);src.connect(g).connect(ctx.destination);src.start();src.stop(ctx.currentTime+1.5);return;}const t=ctx.currentTime,freq=370*Math.pow(2,(key-45)/12),o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(0.15,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.4);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+0.4);}
  scrollToTick(t){this.scrollX=Math.max(0,t*this.TICK_W-this.cnv.width*0.3);this.repaint();}
  _size(){const rw=this.cnv.parentElement?.clientWidth||400,rh=this.cnv.parentElement?.clientHeight||300;this.cnv.width=rw;this.cnv.height=rh;this.cnv.style.width=rw+'px';this.cnv.style.height=rh+'px';this.repaint();}
  repaint(){if(!this.rctx)return;this._paintRoll();}

  _paintRoll(){
    const ctx=this.rctx,w=this.cnv.width,h=this.cnv.height;
    ctx.fillStyle='#1a1a2e';ctx.fillRect(0,0,w,h);
    if(!this.song)return;
    const tw=this.TICK_W,rh=this.ROW_H,hh=this.HEADER_H,layers=this.song.height||8,sx=this.scrollX,sy=this.scrollY;

    // Grid rows (one per layer)
    for(let ly=0;ly<layers;ly++){const y=hh+ly*rh-sy;if(y+rh<hh||y>h)continue;ctx.fillStyle=ly%2?'#1e1e38':'#222244';ctx.fillRect(0,y,w,rh);const beatW=tw*4,sb=Math.floor(sx/beatW),eb=Math.ceil((sx+w)/beatW);ctx.strokeStyle='#2a2a50';ctx.lineWidth=0.5;for(let b=sb;b<=eb;b++){const bx=b*beatW-sx;ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx,y+rh);ctx.stroke();}}
    // Ruler
    ctx.fillStyle='#16213e';ctx.fillRect(0,0,w,hh);ctx.fillStyle='#889';ctx.font='10px sans-serif';ctx.textAlign='left';
    for(let b=Math.max(0,Math.floor(sx/(tw*4)));b<=Math.ceil((sx+w)/(tw*4));b++){const bx=b*tw*4-sx;if(bx<0||bx>w)continue;ctx.fillText(String(b*4),bx+2,hh-6);}
    // Selection
    if(this.selW&&this.selH){ctx.fillStyle='rgba(233,69,96,0.12)';ctx.fillRect(this.selX*tw-sx,hh+this.selY*rh-sy,this.selW*tw,this.selH*rh);ctx.strokeStyle='rgba(233,69,96,0.5)';ctx.lineWidth=1.5;ctx.strokeRect(this.selX*tw-sx,hh+this.selY*rh-sy,this.selW*tw,this.selH*rh);for(const n of this.sel()){const nx=n.tick*tw-sx+1,ny=hh+(n.layer||0)*rh-sy+1;ctx.strokeStyle='#ff4444';ctx.lineWidth=2;ctx.strokeRect(nx-1,ny-1,rh,rh);}}
    // Notes (positioned by layer, drawn with instrument block textures)
    for(const n of this._notes){
      const nx=n.tick*tw-sx+1,ny=hh+(n.layer||0)*rh-sy+1;if(nx+rh<0||nx>w||ny+rh<hh||ny>h)continue;
      const img=window._blockImgs&&window._blockImgs[n.instrument%16];
      if(img&&img.complete){
        ctx.drawImage(img,nx,ny,rh-2,rh-2);
        ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(nx,ny,rh-2,rh-2);
      }else{
        ctx.fillStyle=INS_COLS[n.instrument%16]||'#e94560';ctx.shadowColor='rgba(0,0,0,0.4)';ctx.shadowBlur=3;
        ctx.fillRect(nx,ny,rh-2,rh-2);
      }
      ctx.fillStyle='rgba(255,255,255,0.2)';ctx.fillRect(nx,ny,rh-2,(rh-2)*0.35);
      ctx.shadowBlur=0;ctx.fillStyle='rgba(0,0,0,0.7)';ctx.font='bold 8px sans-serif';ctx.textAlign='center';
      ctx.fillText(n.key,nx+(rh-2)/2,ny+(rh-2)-3);
      if(_selectedNote===n){ctx.strokeStyle='#0ff';ctx.lineWidth=3;ctx.strokeRect(nx-1,ny-1,rh,rh);}
    }
    // Playback marker
    if(player&&player.playing){const mx=player.currentTick*tw-sx;if(mx>=0&&mx<=w){ctx.strokeStyle='#ff0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mx,hh);ctx.lineTo(mx,layers*rh-sy+hh);ctx.stroke();}}
    const cx=this.tick*tw-sx;if(cx>=0&&cx<=w){ctx.setLineDash([3,4]);ctx.strokeStyle='rgba(255,255,0,0.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,hh);ctx.lineTo(cx,layers*rh-sy+hh);ctx.stroke();ctx.setLineDash([]);}
  }
}

if(document.readyState==='complete'||document.readyState==='interactive')initApp();
else document.addEventListener('DOMContentLoaded',initApp);
})();
