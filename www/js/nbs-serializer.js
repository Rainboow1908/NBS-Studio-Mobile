/**
 * NBS File Serializer - writes NBS binary format
 */
class NBSSerializer {
    static serialize(song) {
        const writer = new NBSWriter();
        
        // Magic bytes (version >= 1)
        writer.writeByte(0);
        writer.writeByte(0);
        
        // Version
        writer.writeByte(song.version || 5);
        
        // First custom instrument index
        writer.writeByte(song.firstCustomIndex || 16);
        
        // Song length (for v3+)
        if ((song.version || 5) >= 3) {
            const maxTick = song.notes.length > 0 
                ? Math.max(...song.notes.map(n => n.tick)) + 1 
                : 0;
            writer.writeShort(maxTick);
        }
        
        // Song height
        writer.writeShort(song.height || 16);
        
        // Metadata
        writer.writeString(song.name || '');
        writer.writeString(song.author || '');
        writer.writeString(song.originalAuthor || '');
        writer.writeString(song.description || '');
        
        // Tempo
        writer.writeShort(Math.round((song.tempo || 10) * 100));
        
        // Autosave (deprecated)
        writer.writeByte(0);
        writer.writeByte(0);
        
        // Time signature
        writer.writeByte(song.timeSignature || 4);
        
        // Work stats
        writer.writeInt(song.workMinutes || 0);
        writer.writeInt(song.workLeft || 0);
        writer.writeInt(song.workRight || 0);
        writer.writeInt(song.workAdd || 0);
        writer.writeInt(song.workRemove || 0);
        
        // MIDI filename
        writer.writeString(song.midiFileName || '');
        
        // Loop
        if ((song.version || 5) >= 4) {
            writer.writeByte(song.loop ? 1 : 0);
            writer.writeByte(song.loopMax || 0);
            writer.writeShort(song.loopStart || 0);
        }
        
        // Write notes sorted by tick, then layer
        const sorted = [...song.notes].sort((a, b) => a.tick - b.tick || a.layer - b.layer);
        
        // Group notes by tick
        const tickGroups = {};
        for (const note of sorted) {
            if (!tickGroups[note.tick]) tickGroups[note.tick] = [];
            tickGroups[note.tick].push(note);
        }
        
        const tickKeys = Object.keys(tickGroups).map(Number).sort((a, b) => a - b);
        
        let prevTick = -1;
        for (const tick of tickKeys) {
            const tickDelta = tick - prevTick;
            writer.writeShort(tickDelta);
            
            const notesAtTick = tickGroups[tick].sort((a, b) => a.layer - b.layer);
            let prevLayer = -1;
            
            for (const note of notesAtTick) {
                const layerDelta = (note.layer || 0) - prevLayer;
                writer.writeShort(layerDelta);
                
                writer.writeByte(note.instrument || 0);
                writer.writeByte(note.key || 0);
                
                if ((song.version || 5) >= 4) {
                    writer.writeByte(note.velocity !== undefined ? note.velocity : 100);
                    writer.writeByte(note.pan !== undefined ? note.pan : 100);
                    writer.writeShort(note.pitch !== undefined ? note.pitch : 0);
                }
                
                prevLayer = note.layer || 0;
            }
            
            writer.writeShort(0); // End of layers at this tick
            prevTick = tick;
        }
        
        writer.writeShort(0); // End of ticks
        
        // Layer names
        for (let i = 0; i < (song.height || 16); i++) {
            writer.writeString(song.layerNames?.[i] || '');
            
            if ((song.version || 5) >= 4) {
                writer.writeByte(0); // Layer lock
            }
            
            writer.writeByte(song.layerVolumes?.[i] !== undefined ? song.layerVolumes[i] : 100);
            
            if ((song.version || 5) >= 2) {
                writer.writeByte(song.layerStereo?.[i] !== undefined ? song.layerStereo[i] : 100);
            }
        }
        
        // Custom instruments
        writer.writeByte(song.customInstruments?.length || 0);
        for (const inst of (song.customInstruments || [])) {
            writer.writeString(inst.name || '');
            writer.writeString(inst.fileName || '');
            writer.writeByte(inst.key || 0);
            writer.writeByte(inst.press || 0);
        }
        
        return writer.toBuffer();
    }
}

class NBSWriter {
    constructor() {
        this.buffer = [];
    }
    
    writeByte(val) {
        this.buffer.push(val & 0xFF);
    }
    
    writeShort(val) {
        val = val || 0;
        this.buffer.push(val & 0xFF);
        this.buffer.push((val >> 8) & 0xFF);
    }
    
    writeInt(val) {
        val = val || 0;
        this.buffer.push(val & 0xFF);
        this.buffer.push((val >> 8) & 0xFF);
        this.buffer.push((val >> 16) & 0xFF);
        this.buffer.push((val >> 24) & 0xFF);
    }
    
    writeString(str) {
        str = str || '';
        const encoder = new TextEncoder();
        const bytes = encoder.encode(str);
        this.writeInt(bytes.length);
        for (const b of bytes) {
            this.buffer.push(b);
        }
    }
    
    toBuffer() {
        return new Uint8Array(this.buffer).buffer;
    }
}
