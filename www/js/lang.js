/**
 * NBS Studio — Multilingual strings (7 languages)
 */
const L={

en:{
 // Toolbar
 new:'New',open:'Open',save:'Save',cut:'Cut',copy:'Copy',paste:'Paste',del:'Del',undo:'Undo',redo:'Redo',
 tempo:'Tempo',vol:'Vol',follow:'Follow',ins:'Ins',key:'Key',vel:'Vel',pan:'Pan',pitch:'Pitch',apply:'Apply',
 // Transport
 playing:'▶ Playing',paused:'⏸ Paused',stopped:'⏹ Stopped',done:'✓ Done',ready:'Ready',
 tapHint:'Tap ＋ or 📂',newSong:'New Song',unknown:'Unknown',loading:'Loading',
 // Dialogs
 props:'Properties',about:'About',prefs:'Preferences',info:'Song Info',saveOpts:'Save Options',
 midi:'Import MIDI',sch:'Export Schematic',
 noNotes:'No notes',exported:'Exported, check Downloads folder',saved:'Saved, check Downloads folder',applied:'Applied',
 created:'Created',selected:'Selected',notes:'notes',layers:'layers',
 midiErr:'MIDI Error',imported:'imported',notMIDI:'Not a valid MIDI file',noMIDINotes:'No playable notes',
 // Menu
 menuNew:'New Song',menuOpen:'Open...',menuMIDI:'Import MIDI...',menuSave:'Save',menuSaveO:'Save Options...',
 menuInfo:'Song Info',menuProps:'Song Properties...',menuSch:'Export Schematic...',menuPrefs:'Preferences...',menuAbout:'About',
 // Song properties
 pName:'Name',pAuth:'Author',pOrig:'Original Author',pDesc:'Description',
 pTS:'Time Signature',pLoop:'Loop',pLStart:'Loop Start',pLCount:'Loop Count (0=∞)',
 pOK:'OK',pCancel:'Cancel',
 // About
 aboutT:'NBS Studio',aboutS:'Mobile NBS Editor',aboutV:'v1.0',aboutGit:'GitHub: OpenNBS',
 // Greeting
  // Context menu
 ctxInst:'Change Inst',ctxVel:'Set Velocity',ctxPan:'Set Panning',ctxPit:'Set Pitch',ctxDel:'Delete',ctxDup:'Duplicate',
 // Language
 langName:'English',langSel:'Language',prefSaved:'Settings saved',prefFollow:'Follow playback',tickRate:'Tick Rate',
 // Schematic
 schLayout:'Layout',schCirc:'Circular',schSimp:'Simple',schBPR:'Blocks/row',schTempo:'Tempo',
 schComp:'Compress layers',schLock:'Include locked',schLoop:'Loop lever',
 schGB:'Ground block ID',schWB:'Walkway block ID',schCB:'Circuit block ID',schExp:'Export',
 schemErr:'Schematic error',
},

zh:{
 new:'新建',open:'打开',save:'保存',cut:'剪切',copy:'复制',paste:'粘贴',del:'删除',undo:'撤消',redo:'重做',
 tempo:'速度',vol:'音量',follow:'跟随',ins:'乐器',key:'音高',vel:'力度',pan:'声道',pitch:'微调',apply:'应用',
 playing:'▶ 播放中',paused:'⏸ 已暂停',stopped:'⏹ 已停止',done:'✓ 完成',ready:'就绪',
 tapHint:'点击 ＋ 或 📂',newSong:'新歌曲',unknown:'未知',loading:'加载中',
 props:'属性',about:'关于',prefs:'设置',info:'歌曲信息',saveOpts:'保存选项',
 midi:'导入MIDI',sch:'导出Schematic',
 noNotes:'无音符',exported:'已导出，查看下载目录',saved:'已保存，查看下载目录',applied:'已应用',
 created:'已创建',selected:'已选中',notes:'音符',layers:'层',
 midiErr:'MIDI错误',imported:'已导入',notMIDI:'不是有效的MIDI文件',noMIDINotes:'未找到可播放音符',
 menuNew:'新建歌曲',menuOpen:'打开歌曲...',menuMIDI:'导入MIDI...',menuSave:'保存',menuSaveO:'保存选项...',
 menuInfo:'歌曲信息',menuProps:'歌曲属性...',menuSch:'导出Schematic...',menuPrefs:'设置...',menuAbout:'关于',
 pName:'名称',pAuth:'作者',pOrig:'原作者',pDesc:'描述',
 pTS:'拍号',pLoop:'循环',pLStart:'循环起点',pLCount:'循环次数(0=无限)',
 pOK:'确定',pCancel:'取消',
 aboutT:'NBS Studio',aboutS:'移动端Minecraft音符盒编辑器',aboutV:'v1.0',aboutGit:'GitHub: OpenNBS',
 ctxInst:'更改乐器',ctxVel:'设置力度',ctxPan:'设置声道',ctxPit:'设置音高',ctxDel:'删除',ctxDup:'复制',
 langName:'简体中文',langSel:'语言',prefSaved:'设置已保存',prefFollow:'播放时跟随标记',tickRate:'帧率',
 schLayout:'布局',schCirc:'环形过道',schSimp:'普通过道',schBPR:'每行方块数',schTempo:'速度',
 schComp:'压缩每层',schLock:'包括锁定层',schLoop:'循环拉杆',
 schGB:'地板方块ID',schWB:'过道方块ID',schCB:'电路方块ID',schExp:'导出',
 schemErr:'Schematic错误',
},

ja:{
 new:'新規',open:'開く',save:'保存',cut:'切取',copy:'複製',paste:'貼付',del:'削除',undo:'取消',redo:'再実行',
 tempo:'テンポ',vol:'音量',follow:'追従',ins:'楽器',key:'音程',vel:'強弱',pan:'定位',pitch:'微調',apply:'適用',
 playing:'▶ 再生中',paused:'⏸ 停止中',stopped:'⏹ 停止',done:'✓ 完了',ready:'準備完了',
 tapHint:'＋ 又は 📂',newSong:'新曲',unknown:'不明',loading:'読込中',
 props:'情報',about:'概要',prefs:'設定',info:'曲情報',saveOpts:'保存設定',
 midi:'MIDI取込',sch:'Schematic出力',
 noNotes:'音符無',exported:'出力済(Download確認)',saved:'保存済(Download確認)',applied:'適用済',
 created:'作成',selected:'選択',notes:'音符',layers:'層',
 midiErr:'MIDIエラー',imported:'取込済',notMIDI:'MIDIファイル不備',noMIDINotes:'音符が見当たりません',
 menuNew:'新曲作成',menuOpen:'曲を開く',menuMIDI:'MIDI読込',menuSave:'保存',menuSaveO:'保存設定',
 menuInfo:'曲情報',menuProps:'曲設定',menuSch:'Schematic出力',menuPrefs:'設定',menuAbout:'概要',
 pName:'曲名',pAuth:'作者',pOrig:'原作者',pDesc:'説明',
 pTS:'拍子',pLoop:'繰返',pLStart:'繰返開始',pLCount:'繰返回数(0=∞)',
 pOK:'OK',pCancel:'取消',
 aboutT:'NBS Studio',langName:'日本語',langSel:'言語',prefSaved:'保存済',prefFollow:'再生追従',tickRate:'フレームレート',
 ctxInst:'楽器変更',ctxVel:'強弱設定',ctxPan:'定位設定',ctxPit:'音程設定',ctxDel:'削除',ctxDup:'複製',
 schLayout:'配置',schCirc:'円形',schSimp:'単純',schBPR:'列毎',schTempo:'速度',
 schComp:'層圧縮',schLock:'固定層含',schLoop:'繰返',schGB:'床ID',schWB:'通路ID',schCB:'回路ID',schExp:'出力',
 schemErr:'Schematic失敗',
},

ko:{
 new:'새로',open:'열기',save:'저장',cut:'잘라내기',copy:'복사',paste:'붙여넣기',del:'삭제',undo:'취소',redo:'재실행',
 tempo:'템포',vol:'볼륨',follow:'따라가기',ins:'악기',key:'음높이',vel:'세기',pan:'위치',pitch:'미세조정',apply:'적용',
 playing:'▶ 재생중',paused:'⏸ 정지',stopped:'⏹ 정지',done:'✓ 완료',ready:'준비',
 tapHint:'＋ 또는 📂',newSong:'새곡',unknown:'알수없음',loading:'읽는중',
 props:'속성',about:'정보',prefs:'설정',info:'곡정보',saveOpts:'저장옵션',
 midi:'MIDI가져오기',sch:'Schematic내보내기',
 noNotes:'음표없음',exported:'내보냄(Downloads)',saved:'저장됨(Downloads)',applied:'적용됨',
 created:'생성',selected:'선택',notes:'음표',layers:'레이어',
 midiErr:'MIDI오류',imported:'가져옴',notMIDI:'MIDI파일아님',noMIDINotes:'재생가능음표없음',
 menuNew:'새곡',menuOpen:'곡열기',menuMIDI:'MIDI가져오기',menuSave:'저장',menuSaveO:'저장옵션',
 menuInfo:'곡정보',menuProps:'곡속성',menuSch:'Schematic내보내기',menuPrefs:'설정',menuAbout:'정보',
 pName:'이름',pAuth:'작성자',pOrig:'원작자',pDesc:'설명',
 pTS:'박자',pLoop:'반복',pLStart:'반복시작',pLCount:'반복횟수(0=∞)',
 pOK:'확인',pCancel:'취소',
 aboutT:'NBS Studio',langName:'한국어',langSel:'언어',prefSaved:'저장됨',prefFollow:'재생따라가기',tickRate:'프레임 속도',
 ctxInst:'악기변경',ctxVel:'세기설정',ctxPan:'위치설정',ctxPit:'음높이설정',ctxDel:'삭제',ctxDup:'복제',
 schLayout:'배치',schCirc:'원형',schSimp:'단순',schBPR:'열당',schTempo:'속도',
 schComp:'압축',schLock:'잠금포함',schLoop:'반복',schGB:'바닥ID',schWB:'통로ID',schCB:'회로ID',schExp:'내보내기',
 schemErr:'Schematic오류',
},

es:{
 new:'Nuevo',open:'Abrir',save:'Guardar',cut:'Cortar',copy:'Copiar',paste:'Pegar',del:'Elim',undo:'Deshacer',redo:'Rehacer',
 tempo:'Tempo',vol:'Vol',follow:'Seguir',ins:'Inst',key:'Nota',vel:'Vel',pan:'Pan',pitch:'Afin',apply:'Aplicar',
 playing:'▶ Reprod',paused:'⏸ Pausa',stopped:'⏹ Parado',done:'✓ Hecho',ready:'Listo',
 tapHint:'＋ o 📂',newSong:'Nueva',unknown:'Desc',loading:'Cargando',
 props:'Propiedades',about:'Acerca',prefs:'Preferencias',info:'Info',saveOpts:'Opciones',
 midi:'Importar MIDI',sch:'Exportar Sch',
 noNotes:'Sin notas',exported:'Exportado(Descargas)',saved:'Guardado(Descargas)',applied:'Aplicado',
 created:'Creada',selected:'Selecc',notes:'notas',layers:'capas',
 midiErr:'Error MIDI',imported:'import',notMIDI:'No es MIDI',noMIDINotes:'Sin notas',
 menuNew:'Nueva',menuOpen:'Abrir',menuMIDI:'Importar MIDI',menuSave:'Guardar',menuSaveO:'Opciones',
 menuInfo:'Info',menuProps:'Propiedades',menuSch:'Exportar Sch',menuPrefs:'Preferencias',menuAbout:'Acerca',
 pName:'Nombre',pAuth:'Autor',pOrig:'Autor orig',pDesc:'Descripcion',
 pTS:'Compas',pLoop:'Bucle',pLStart:'Inicio',pLCount:'Repeticiones(0=∞)',
 pOK:'OK',pCancel:'Cancelar',
 aboutT:'NBS Studio',langName:'Espanol',langSel:'Idioma',prefSaved:'Guardado',prefFollow:'Seguir reprod',tickRate:'Frecuencia',
 ctxInst:'Cambiar inst',ctxVel:'Velocidad',ctxPan:'Paneo',ctxPit:'Afinacion',ctxDel:'Eliminar',ctxDup:'Duplicar',
 schLayout:'Diseno',schCirc:'Circular',schSimp:'Simple',schBPR:'Bloq/fila',schTempo:'Tempo',
 schComp:'Comprimir',schLock:'Incluir bloq',schLoop:'Palanca',schGB:'Bloque suelo',schWB:'Bloque paso',schCB:'Bloque circ',schExp:'Exportar',
 schemErr:'Error Sch',
},

fr:{
 new:'Nouveau',open:'Ouvrir',save:'Sauver',cut:'Couper',copy:'Copier',paste:'Coller',del:'Suppr',undo:'Annuler',redo:'Refaire',
 tempo:'Tempo',vol:'Vol',follow:'Suivre',ins:'Inst',key:'Note',vel:'Vel',pan:'Pan',pitch:'Micro',apply:'Appliquer',
 playing:'▶ Lecture',paused:'⏸ Pause',stopped:'⏹ Arret',done:'✓ Fini',ready:'Pret',
 tapHint:'＋ ou 📂',newSong:'Nouveau',unknown:'Inconnu',loading:'Chargement',
 props:'Proprietes',about:'A propos',prefs:'Preferences',info:'Info',saveOpts:'Options',
 midi:'Importer MIDI',sch:'Exporter Sch',
 noNotes:'Pas de notes',exported:'Exporte(Téléchargements)',saved:'Sauve(Téléchargements)',applied:'Applique',
 created:'Cree',selected:'Selectionne',notes:'notes',layers:'couches',
 midiErr:'Erreur MIDI',imported:'importe',notMIDI:'Fichier MIDI invalide',noMIDINotes:'Aucune note',
 menuNew:'Nouveau',menuOpen:'Ouvrir',menuMIDI:'Importer MIDI',menuSave:'Sauver',menuSaveO:'Options',
 menuInfo:'Info',menuProps:'Proprietes',menuSch:'Exporter Sch',menuPrefs:'Preferences',menuAbout:'A propos',
 pName:'Nom',pAuth:'Auteur',pOrig:'Auteur orig',pDesc:'Description',
 pTS:'Signature',pLoop:'Boucle',pLStart:'Debut',pLCount:'Repetitions(0=∞)',
 pOK:'OK',pCancel:'Annuler',
 aboutT:'NBS Studio',langName:'Francais',langSel:'Langue',prefSaved:'Sauvegarde',prefFollow:'Suivre lecture',tickRate:'Fréquence',
 ctxInst:'Changer inst',ctxVel:'Velocite',ctxPan:'Panoramique',ctxPit:'Hauteur',ctxDel:'Supprimer',ctxDup:'Dupliquer',
 schLayout:'Disposition',schCirc:'Circulaire',schSimp:'Simple',schBPR:'Blocs/rangee',schTempo:'Tempo',
 schComp:'Compresser',schLock:'Inclure verr',schLoop:'Levier',schGB:'Bloc sol',schWB:'Bloc passerelle',schCB:'Bloc circuit',schExp:'Exporter',
 schemErr:'Erreur Sch',
},

de:{
 new:'Neu',open:'Offnen',save:'Speichern',cut:'Ausschneiden',copy:'Kopieren',paste:'Einfugen',del:'Loschen',undo:'Ruckgangig',redo:'Wiederholen',
 tempo:'Tempo',vol:'Laut',follow:'Folgen',ins:'Inst',key:'Ton',vel:'Starke',pan:'Pan',pitch:'Fein',apply:'Anwenden',
 playing:'▶ Wiedergabe',paused:'⏸ Pausiert',stopped:'⏹ Gestoppt',done:'✓ Fertig',ready:'Bereit',
 tapHint:'＋ oder 📂',newSong:'Neu',unknown:'Unbekannt',loading:'Lade',
 props:'Eigenschaften',about:'Uber',prefs:'Einstellungen',info:'Info',saveOpts:'Optionen',
 midi:'MIDI import',sch:'Schematic exp',
 noNotes:'Keine Noten',exported:'Exportiert(Downloads)',saved:'Gespeichert(Downloads)',applied:'Angewendet',
 created:'Erstellt',selected:'Ausgewahlt',notes:'Noten',layers:'Ebenen',
 midiErr:'MIDI-Fehler',imported:'importiert',notMIDI:'Keine MIDI-Datei',noMIDINotes:'Keine Noten',
 menuNew:'Neu',menuOpen:'Offnen',menuMIDI:'MIDI import',menuSave:'Speichern',menuSaveO:'Optionen',
 menuInfo:'Info',menuProps:'Eigenschaften',menuSch:'Schematic exp',menuPrefs:'Einstellungen',menuAbout:'Uber',
 pName:'Name',pAuth:'Autor',pOrig:'Originalautor',pDesc:'Beschreibung',
 pTS:'Taktart',pLoop:'Schleife',pLStart:'Start',pLCount:'Wiederholungen(0=∞)',
 pOK:'OK',pCancel:'Abbrechen',
 aboutT:'NBS Studio',langName:'Deutsch',langSel:'Sprache',prefSaved:'Gespeichert',prefFollow:'Folgen',tickRate:'Bildrate',
 ctxInst:'Instrument',ctxVel:'Anschlag',ctxPan:'Panorama',ctxPit:'Tonhohe',ctxDel:'Loschen',ctxDup:'Duplizieren',
 schLayout:'Layout',schCirc:'Rundweg',schSimp:'Einfach',schBPR:'Blocke/Reihe',schTempo:'Tempo',
 schComp:'Komprimieren',schLock:'Gesperrte',schLoop:'Hebel',schGB:'Boden-ID',schWB:'Weg-ID',schCB:'Schalt-ID',schExp:'Exportieren',
 schemErr:'Schematic-Fehler',
},

};
function t(k){return(L[lang]&&L[lang][k])||(L.en&&L.en[k])||k;}
// Aliases for old key names (en fallback)
(function(){
 const aen=L.en;
 aen.propSong=aen.props;aen.propName=aen.pName;aen.propAuth=aen.pAuth;
 aen.propOrig=aen.pOrig;aen.propDesc=aen.pDesc;aen.propTS=aen.pTS;
 aen.propLoop=aen.pLoop;aen.propLoopStart=aen.pLStart;aen.propLoopCount=aen.pLCount;
 aen.propOK=aen.pOK;aen.propCancel=aen.pCancel;aen.preferences=aen.prefs;
 aen.copiedN='Copied';aen.newSongName=aen.newSong;aen.songInfo=aen.info;
 aen.exportSch=aen.sch;aen.importMIDI=aen.midi;aen.menuSaveOpts=aen.menuSaveO;
 aen.menuSchematic=aen.menuSch;aen.schemErr=aen.schemErr||'Err';
aen.exportHint=aen.exportHint||'File saved to device, check Downloads';
 aen.schBlocksPerRow=aen.schBPR;aen.schCircuitBlock=aen.schCB;
 aen.schCircular=aen.schCirc;aen.schCompress=aen.schComp;
 aen.schGroundBlock=aen.schGB;aen.schInclLocked=aen.schLock;
 aen.schLoopOpt=aen.schLoop;aen.schWalkBlock=aen.schWB;
 aen.schExport=aen.schExp;aen.schSimple=aen.schSimp;
 aen.ctxDelete=aen.ctxDel;aen.ctxPitch=aen.ctxPit;
 aen.prefSaved=aen.prefSaved||'Saved';aen.prefFollow=aen.prefFollow||'Follow';
 aen.follow=aen.follow||'Follow';aen.editVel='Edit velocity';aen.tickRate=aen.tickRate||'Tick Rate';
 // Chinese aliases
 const azh=L.zh;
 azh.propSong=azh.props;azh.propName=azh.pName;azh.propAuth=azh.pAuth;
 azh.propOrig=azh.pOrig;azh.propDesc=azh.pDesc;azh.propTS=azh.pTS;
 azh.propLoop=azh.pLoop;azh.propLoopStart=azh.pLStart;azh.propLoopCount=azh.pLCount;
 azh.propOK=azh.pOK;azh.propCancel=azh.pCancel;azh.preferences=azh.prefs;
 azh.copiedN='已复制';azh.newSongName=azh.newSong;azh.songInfo=azh.info;
 azh.exportSch=azh.sch;azh.importMIDI=azh.midi;azh.menuSaveOpts=azh.menuSaveO;
 azh.menuSchematic=azh.menuSch;azh.schemErr=azh.schemErr||'错误';
azh.exportHint=azh.exportHint||'文件已保存到设备，请查看下载目录';
 azh.schBlocksPerRow=azh.schBPR;azh.schCircuitBlock=azh.schCB;
 azh.schCircular=azh.schCirc;azh.schCompress=azh.schComp;
 azh.schGroundBlock=azh.schGB;azh.schInclLocked=azh.schLock;
 azh.schLoopOpt=azh.schLoop;azh.schWalkBlock=azh.schWB;
 azh.schExport=azh.schExp;azh.schSimple=azh.schSimp;
 azh.ctxDelete=azh.ctxDel;azh.ctxPitch=azh.ctxPit;
 azh.prefSaved=azh.prefSaved||'已保存';azh.prefFollow=azh.prefFollow||'跟随';
 azh.follow=azh.follow||'跟随';azh.editVel='编辑力度';azh.tickRate=azh.tickRate||'帧率';
})();
