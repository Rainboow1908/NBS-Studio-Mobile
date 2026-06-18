/**
 * NBS (Note Block Studio) File Format Parser
 * Based on Open Note Block Studio GML source code
 */
class NBSParser {
    static parse(buffer) {
        const dv = new DataView(buffer);
        const reader = new NBSReader(dv);
        
        const song = {
            version: 0, firstCustomIndex: 0, songLength: 0, height: 0,
            name: '', author: '', originalAuthor: '', description: '',
            tempo: 10, timeSignature: 4,
            loop: false, loopMax: 0, loopStart: 0,
            notes: [], layerNames: [], layerVolumes: [], layerStereo: [],
            customInstruments: []
        };

        const byte1 = reader.readByte();
        const byte2 = reader.readByte();

        if (byte1 === 0 && byte2 === 0) {
            song.version = reader.readByte();
            song.firstCustomIndex = reader.readByte();
            if (song.version >= 3) song.songLength = reader.readShort();
        } else {
            song.version = 0;
            reader.rewind(2);
        }

        song.height = reader.readShort();
        song.name = reader.readString();
        song.author = reader.readString();
        song.originalAuthor = reader.readString();
        song.description = reader.readString();
        song.tempo = reader.readShort() / 100;
        if (song.tempo <= 0) song.tempo = 10;
        reader.readByte(); reader.readByte(); // autosave deprecated
        song.timeSignature = Math.max(2, Math.min(8, reader.readByte()));
        song.workMinutes = reader.readInt();
        song.workLeft = reader.readInt();
        song.workRight = reader.readInt();
        song.workAdd = reader.readInt();
        song.workRemove = reader.readInt();
        song.midiFileName = reader.readString();

        if (song.version >= 4) {
            song.loop = reader.readByte() === 1;
            song.loopMax = reader.readByte();
            song.loopStart = reader.readShort();
        }

        // Note blocks
        let tick = -1;
        while (true) {
            const tickJump = reader.readShort();
            if (tickJump === 0) break;
            tick += tickJump;
            let layer = -1;
            while (true) {
                const layerJump = reader.readShort();
                if (layerJump === 0) break;
                layer += layerJump;
                const note = { tick, layer, instrument: reader.readByte(), key: reader.readByte() };
                if (song.version >= 4) {
                    note.velocity = reader.readByte();
                    note.pan = reader.readByte();
                    note.pitch = reader.readShort();
                } else {
                    note.velocity = 100; note.pan = 100; note.pitch = 0;
                }
                note.key = Math.max(0, Math.min(87, note.key));
                song.notes.push(note);
            }
        }

        if (reader.isEOF()) return song;

        // Layer names
        for (let i = 0; i < song.height; i++) {
            song.layerNames.push(reader.readString());
            if (song.version >= 4) reader.readByte(); // lock
            let lv = reader.readByte();
            if (lv === -1) lv = 100;
            song.layerVolumes.push(Math.max(0, Math.min(100, lv)));
            song.layerStereo.push(song.version >= 2 ? reader.readByte() : 100);
        }

        if (reader.isEOF()) return song;

        // Custom instruments
        const customCount = reader.readByte();
        for (let i = 0; i < customCount; i++) {
            song.customInstruments.push({
                name: reader.readString(),
                fileName: reader.readString(),
                key: reader.readByte(),
                press: reader.readByte()
            });
        }

        return song;
    }
}

class NBSReader {
    constructor(dv) { this.dv = dv; this.offset = 0; }
    readByte() { const v = this.dv.getUint8(this.offset); this.offset += 1; return v; }
    readShort() { const v = this.dv.getInt16(this.offset, true); this.offset += 2; return v; }
    readInt() { const v = this.dv.getInt32(this.offset, true); this.offset += 4; return v; }
    readString() {
        const len = this.readInt();
        if (len <= 0) return '';
        const bytes = new Uint8Array(this.dv.buffer, this.dv.byteOffset + this.offset, len);
        this.offset += len;
        try { return new TextDecoder('utf-8').decode(bytes); }
        catch(e) { return new TextDecoder('latin-1').decode(bytes); }
    }
    rewind(b) { this.offset -= b; }
    isEOF() { return this.offset >= this.dv.byteLength; }
}
