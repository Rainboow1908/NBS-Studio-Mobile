/**
 * MIDI Parser v5 ¡ª exact GM¡úNBS mapping from original OpenNBS code
 */
class MIDIParser {
  // Exact mapping from midi_instruments.gml
  // [program] = [NBS_instrument, octave_offset]
  static GM_MAP=[
    [0,0],[15,0],[15,0],[15,0],[0,0],[0,0],[5,1],[14,0],          // Piano
    [7,-2],[7,-2],[7,-2],[10,0],[10,0],[9,-2],[7,-2],[5,1],        // Chromatic Perc
    [6,-1],[10,0],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],       // Organ
    [5,1],[5,1],[0,0],[5,1],[1,2],[12,2],[12,2],[5,3],             // Guitar
    [1,2],[1,2],[1,2],[1,2],[5,1],[5,1],[1,2],[15,0],              // Bass
    [6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[1,2],[0,0],[3,0],          // Strings
    [6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[3,-1],       // Ensemble
    [6,-1],[6,-1],[6,-1],[12,2],[6,-1],[12,2],[12,2],[6,-1],       // Brass
    [6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],       // Reed
    [6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],       // Pipe
    [13,0],[6,-1],[6,-1],[6,-1],[5,1],[6,-1],[6,-1],[1,2],         // Synth Lead
    [7,-2],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[6,-1],[8,-2],       // Synth Pad
    [8,-2],[6,-1],[8,-2],[5,1],[15,0],[6,-1],[6,-1],[5,1],         // Synth FX
    [14,0],[14,0],[14,0],[5,1],[10,0],[6,-1],[6,-1],[6,-1],        // Ethnic
    [8,-2],[11,-1],[10,0],[9,-2],[2,0],[3,0],[3,0],[8,-2],         // Percussive
    [4,1],[6,-1],[8,-2],[6,1],[7,2],[2,0],[3,0],[3,0],             // Sound FX
  ];

  // Drum mapping from midi_instruments.gml (percussion note ¡ú [ins, key])
  static DRUM_MAP={
    24:[13,39],25:[3,8],26:[4,25],27:[3,18],28:[3,27],29:[4,16],30:[4,13],31:[4,9],32:[4,6],33:[4,2],34:[8,17],
    35:[2,10],36:[2,6],37:[4,6],38:[3,8],39:[4,6],40:[3,4],41:[2,6],
    42:[3,22],43:[2,13],44:[3,22],45:[2,15],46:[3,18],47:[2,20],48:[2,23],
    49:[3,17],50:[2,23],51:[3,24],52:[3,8],53:[3,13],54:[4,18],55:[3,18],
    56:[11,5],57:[3,13],58:[4,2],59:[3,13],60:[4,9],61:[4,2],62:[4,8],
    63:[2,22],64:[2,15],65:[3,13],66:[3,8],67:[9,12],68:[9,5],69:[4,20],
    70:[4,23],71:[6,34],72:[6,33],73:[4,17],74:[4,11],75:[4,18],76:[4,10],
    77:[4,5],78:[12,25],79:[12,26],80:[4,16],81:[8,19],82:[3,22],83:[8,6],
    84:[8,15],85:[4,21],86:[2,14],87:[2,7],
  };

  static GM_NAMES=[
    'Piano 1','Piano 2','Piano 3','Honky-tonk','E.Piano 1','E.Piano 2','Harpsichord','Clavinet',
    'Celesta','Glockenspiel','Music Box','Vibraphone','Marimba','Xylophone','Tubular Bell','Dulcimer',
    'Organ 1','Organ 2','Rock Organ','Church','Reed','Accordion','Harmonica','Bandneon',
    'Nylon Gt','Steel Gt','Jazz Gt','Clean Gt','Muted Gt','Overdrive','Distortion','Harmonics',
    'Ac Bass','Fingered','Picked','Fretless','Slap 1','Slap 2','Syn Bass 1','Syn Bass 2',
    'Violin','Viola','Cello','Contrabass','Tremolo','Pizzicato','Harp','Timpani',
    'Strings 1','Strings 2','Syn Str 1','Syn Str 2','Choir','Oohs','Syn Voice','Hit',
    'Trumpet','Trombone','Tuba','Muted Tp','Fr Horn','Brass','Syn Br 1','Syn Br 2',
    'Sprno Sax','Alto Sax','Tenor Sax','Bari Sax','Oboe','Eng Horn','Bassoon','Clarinet',
    'Piccolo','Flute','Recorder','Pan Flute','Bottle','Shakuhachi','Whistle','Ocarina',
    'Square','Sawtooth','Calliope','Chiff','Charang','Voice','Fifths','Bass+Lead',
    'Fantasia','Warm Pad','Polysynth','Space Ch','Bowed','Metal','Halo','Sweep',
    'Rain','Soundtrack','Crystal','Atmosphere','Bright','Goblins','Echoes','SF',
    'Sitar','Banjo','Shamisen','Koto','Kalimba','Bagpipe','Fiddle','Shanai',
    'Tinkle','Agogo','Steel Dr','Woodblock','Taiko','Mel Tom','Syn Drum','Rev Cym',
    'Gt Noise','Breath','Seashore','Bird','Phone','Helicopter','Applause','Gunshot',
  ];

  static parse(buf,opts={}){
    const d=new DataView(buf);let o=0;
    const u8=()=>d.getUint8(o++);
    const s16=()=>{const v=d.getInt16(o);o+=2;return v;};
    const u16=()=>{const v=d.getUint16(o);o+=2;return v;};
    const u32=()=>{const v=d.getUint32(o);o+=4;return v;};
    const vlv=()=>{let v=0;for(let i=0;i<5;i++){const b=u8();v=(v<<7)|(b&0x7F);if(!(b&0x80))return v;}return v;};
    const str=(n)=>{let r='';for(let i=0;i<n;i++)r+=String.fromCharCode(u8());return r;};

    if(d.byteLength<14||str(4)!=='MThd')throw new Error('Not MIDI');
    if(u32()!==6)throw new Error('Bad header');
    const fmt=u16(),ntrk=Math.min(u16(),50),div=s16();
    let ppq=div>0?div:((-(div>>8))&0xFF)*(div&0xFF);
    if(ppq<=0)ppq=480;
    if(ntrk<1)throw new Error('No tracks');

    const chIns=new Array(16).fill(0);
    let defTempo=500000,minTick=Infinity;
    const chEvts=Array.from({length:16},()=>[]);

    for(let t=0;t<ntrk;t++){
      if(o+8>d.byteLength)break;
      if(str(4)!=='MTrk'){const fix=d.byteLength-4-o;if(fix>0)o+=fix;continue;}
      const tlen=u32(),tend=o+tlen;let lastStat=0,tick=0;
      while(o<tend&&o<d.byteLength){
        const dt=vlv();tick+=dt;
        let s=u8();if(s<0x80){s=lastStat;o--;}lastStat=s;
        const cmd=s&0xF0,ch=s&0x0F;
        if(cmd===0x90||cmd===0x80){const n=u8(),v=(cmd===0x80?0:u8());if(o>=tend)break;chEvts[ch].push({tick,type:cmd===0x80||v===0?'off':'on',note:n,velocity:v});if(tick<minTick)minTick=tick;}
        else if(cmd===0xC0){chIns[ch]=Math.min(127,u8());}
        else if(cmd===0xB0)o+=2;else if(cmd===0xD0)o+=1;else if(cmd===0xE0)o+=2;
        else if(s===0xFF){const meta=u8(),ml=vlv();if(meta===0x51&&ml===3){defTempo=(u8()<<16)|(u8()<<8)|u8();}else if(meta===0x2F)break;else o+=ml;}
        else if(s===0xF0||s===0xF7)o+=vlv();
        if(o>=tend)break;
      }
    }

    const quarterSec=Math.max(0.05,Math.min(5.0,defTempo/1e6));
    const rawTempo=Math.max(2.5,Math.min(60,Math.round(1e6/defTempo*240)/60));
    const outTempo=opts.useTempo?rawTempo:(opts.nbsTempo||10);
    const precMul=[1,2,4,8][opts.precision||0]||1;
    const removeSilent=opts.removeSilent!==false;

    const nbsNotes=[],usedChannels=new Map();

    for(let ch=0;ch<16;ch++){
      if(!chEvts[ch].length)continue;
      const active=new Map();
      chEvts[ch].forEach(ev=>{
        const id=ev.note;
        if(ev.type==='on')active.set(id,{tick:ev.tick,note:ev.note,velocity:ev.velocity});
        else if(active.has(id)){
          const st=active.get(id);
          if(ev.tick>st.tick&&st.note>=0&&st.note<=127){
            const nbsTick=Math.floor(st.tick/ppq*quarterSec*outTempo*precMul);
            let key,ins,vel;
            if(ch===9){// Percussion
              const dm=this.DRUM_MAP[st.note];
              if(!dm){active.delete(id);return;}// unknown drum note
              ins=dm[0];key=Math.max(0,Math.min(87,dm[1]));
            }else{// Regular instrument ¡ª use exact GM mapping
              const gm=this.GM_MAP[Math.min(127,chIns[ch])]||[0,0];
              ins=gm[0];
              let n=st.note-21;// MIDI note ¡ú NBS base
              n+=12*gm[1];// Apply octave offset from mapping
              // Clamp to NBS range
              while(n<0)n+=12;while(n>87)n-=12;
              if(opts.octaveRange){while(n<33)n+=12;while(n>57)n-=12;}
              key=Math.max(0,Math.min(87,n));
            }
            vel=opts.readVelocity?Math.round(st.velocity*100/127)||100:100;
            nbsNotes.push({tick:nbsTick,layer:ch,instrument:ins,key,velocity:vel,pan:100,pitch:0});
            if(nbsTick<minTick)minTick=nbsTick;
            if(!usedChannels.has(ch))usedChannels.set(ch,{ins,prog:chIns[ch],name:ch===9?'Drums':(this.GM_NAMES[chIns[ch]]||'Ch'+ch)});
          }active.delete(id);
        }
      });
    }

    if(!nbsNotes.length)throw new Error('No notes');

    if(removeSilent&&minTick>0&&minTick!==Infinity)nbsNotes.forEach(n=>n.tick-=minTick);

    const channels=Array.from(usedChannels.keys()).sort((a,b)=>a-b);
    const height=Math.max(8,channels.length+1);
    const layerNames=Array(height).fill('');
    if(opts.nameLayers)channels.forEach(ch=>{
      const ci=usedChannels.get(ch);
      layerNames[ch]=opts.nameByPatch?ci.name:(ch===9?'Drums':'Ch '+(ch+1));
    });

    nbsNotes.sort((a,b)=>a.tick-b.tick);
    const maxTick=nbsNotes.length?nbsNotes[nbsNotes.length-1].tick+1:0;

    return{notes:nbsNotes,tempo:outTempo,height,layerNames,layerVolumes:Array(height).fill(100),layerStereo:Array(height).fill(100),maxTick,name:'MIDI Import',description:'Imported ('+channels.length+' ch)',midiFileName:'',customInstruments:[],version:5,firstCustomIndex:16,songLength:maxTick,timeSignature:4,loop:false,loopMax:0,loopStart:0,originalAuthor:'',author:'MIDI Import'};
  }
}
