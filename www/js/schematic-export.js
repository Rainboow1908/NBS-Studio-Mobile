/**
 * Schematic Exporter v2 — full parameter support
 */
class NBTWriter {
  constructor(){this.buf=[];}
  _b(v){this.buf.push(v&0xFF);}
  _s(v){this.buf.push((v>>8)&0xFF,v&0xFF);}
  _i(v){this.buf.push((v>>24)&0xFF,(v>>16)&0xFF,(v>>8)&0xFF,v&0xFF);}
  _str(s){const e=new TextEncoder().encode(s);this._s(e.length);for(let i=0;i<e.length;i++)this.buf.push(e[i]);}
  tagByte(n,v){this.buf.push(1);this._str(n);this._b(v);}
  tagShort(n,v){this.buf.push(2);this._str(n);this._s(v);}
  tagInt(n,v){this.buf.push(3);this._str(n);this._i(v);}
  tagString(n,v){this.buf.push(8);this._str(n);this._str(v);}
  tagByteArray(n,a){this.buf.push(7);this._str(n);this._i(a.length);for(let i=0;i<a.length;i++)this.buf.push(a[i]);}
  tagList(n,t){this.buf.push(9);this._str(n);this._b(t);this._i(0);}
  tagCompound(n){this.buf.push(10);this._str(n);}
  tagEnd(){this.buf.push(0);}
  toBuffer(){return new Uint8Array(this.buf);}
}

class SchematicExporter {
  static export(song, opts={}){
    const defaults={blocksPerRow:8,tempoIndex:0,layout:0,compress:true,includeLocked:false,loop:false,groundBlock:1,groundData:0,walkwayBlock:35,walkwayData:0,circuitBlock:35,circuitData:0};
    opts={...defaults,...opts};
    const tempoMul=[1,2,4][opts.tempoIndex];

    // Group notes by tick
    const tickNotes={};let maxTick=0;
    song.notes.forEach(n=>{
      const t=n.tick*tempoMul;
      if(!tickNotes[t])tickNotes[t]=[];
      tickNotes[t].push(n);if(t>maxTick)maxTick=t;
    });

    const totalTicks=Object.keys(tickNotes).length;
    if(!totalTicks)throw new Error('No notes to export');

    // Calculate dimensions based on layout
    let width,length;
    if(opts.layout===1){// Simple walkway
      width=opts.blocksPerRow+4;
      length=Math.ceil((maxTick+1)/opts.blocksPerRow);
    }else{// Circular walkway
      width=opts.blocksPerRow+6;
      length=Math.ceil((maxTick+1)/opts.blocksPerRow)*2;
    }

    const layers=opts.compress?Math.ceil(song.height/4):song.height;
    const height=layers*3+3;

    // Build block arrays
    const size=width*height*length;
    const blocks=new Uint8Array(size);
    const data=new Uint8Array(size);
    const idx=(x,y,z)=>((z*height)+y)*width+x;

    const insNames=['harp','bass','basedrum','snare','hat','guitar','flute','bell','chime','xylophone','iron_xylophone','cow_bell','didgeridoo','bit','banjo','pling'];

    // Floor
    for(let x=0;x<width;x++)
      for(let z=0;z<length;z++)
        {const i=idx(x,0,z);blocks[i]=opts.groundBlock;data[i]=opts.groundData;}

    // Place note blocks
    let row=0,col=0;
    for(let t=0;t<=maxTick;t++){
      const notes=tickNotes[t]||[];
      notes.forEach(n=>{
        const layer=opts.compress?Math.floor(n.layer/4):(n.layer||0);
        if(layer>=layers)return;
        const x=col+3,y=layer*3+1;
        const i=idx(x,y,row);
        blocks[i]=25;// note block
        const ins=Math.min(15,n.instrument||0);
        const mcNote=n.key-33;
        if(mcNote>=0&&mcNote<=24)data[i]=(ins<<4)|mcNote;
        else data[i]=ins<<4;
      });
      col++;
      if(col>=opts.blocksPerRow){col=0;row++;}
      if(row>=length)break;
    }

    return this._writeNBT({width,height,length,blocks,data});
  }

  static _writeNBT(nbt){
    const w=new NBTWriter();
    w.tagCompound('Schematic');
    w.tagShort('Width',nbt.width);w.tagShort('Height',nbt.height);w.tagShort('Length',nbt.length);
    w.tagString('Materials','Alpha');
    w.tagByteArray('Blocks',nbt.blocks);w.tagByteArray('Data',nbt.data);
    w.tagList('Entities');w.tagList('TileEntities');w.tagEnd();
    return w.toBuffer();
  }
}
