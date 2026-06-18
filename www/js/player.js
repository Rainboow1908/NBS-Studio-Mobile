/**
 * NBS Player v4 — Real OGG sample playback
 * Uses the bundled Minecraft note block sounds for authentic playback
 */
const SOUND_MAP = ['harp','dbass','bdrum','sdrum','click','guitar','flute',
                   'bell','icechime','xylobone','iron_xylophone','cow_bell',
                   'didgeridoo','bit','banjo','pling'];

class NBSPlayer {
    constructor(audioCtx) {
        this.ctx = audioCtx;
        this.song = null;
        this.playing = false;
        this._tps = 10;
        this._startTick = 0;
        this._startTime = 0;
        this._noteIdx = 0;
        this._timer = null;
        this._active = [];      // voice objects {src,gain,pan}
        this._masterGain = audioCtx.createGain();
        this._masterGain.gain.value = 1;
        this._masterGain.connect(audioCtx.destination);
        this.masterVolume = 0.6;
        this.minVelocity = 8;   // notes with velocity ≤ this are skipped (reduces CPU on dense songs)
        this.tickInterval = parseInt(localStorage.getItem('nbsTickInterval')) || 45;
        this._samplesLoaded = false;
        this._buffers = {};      // instrNum → AudioBuffer
        this._loadSamples();
        // callbacks
        this.onTick=null; this.onPlay=null; this.onPause=null; this.onStop=null; this.onComplete=null;
    }

    get totalTicks() {
        if (!this._sorted || !this._sorted.length) return 0;
        return this._sorted[this._sorted.length-1].tick + 1;
    }
    get currentTick(){ return this._curTick; }

    async _loadSamples() {
        const base = 'sounds/';
        for (let i = 0; i < SOUND_MAP.length; i++) {
            try {
                const resp = await fetch(base + SOUND_MAP[i] + '.ogg');
                const abuf = await resp.arrayBuffer();
                const buf = await this.ctx.decodeAudioData(abuf);
                this._buffers[i] = buf;
            } catch(e) { /* skip missing */ }
        }
        this._samplesLoaded = Object.keys(this._buffers).length > 0;
    }

    loadSong(song) {
        this.song = song;
        this._tps = song.tempo || 10;
        this._sorted = [...song.notes].sort((a,b)=>a.tick-b.tick||a.layer-b.layer);
        this._curTick = 0;
        this._noteIdx = 0;
    }

    play() {
        if (this.playing || !this._sorted) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.playing = true;
        this._startTime = this.ctx.currentTime;
        this._startTick = this._curTick;
        this._noteIdx = this._sorted.findIndex(n=>n.tick>=this._curTick);
        if (this._noteIdx < 0) this._noteIdx = this._sorted.length;
        this._killAll();
        this._active = [];
        if (this.onPlay) this.onPlay();
        this._tick();
    }

    pause() {
        if (!this.playing) return;
        this.playing = false;
        clearTimeout(this._timer);
        this._timer = null;
        this._killAll();
        if (this.onPause) this.onPause();
    }

    stop() {
        this.playing = false;
        clearTimeout(this._timer);
        this._timer = null;
        this._killAll();
        this._curTick = 0;
        this._noteIdx = 0;
        if (this.onStop) this.onStop();
        if (this.onTick) this.onTick(0, this.totalTicks);
    }

    seek(tick) {
        this._curTick = Math.max(0, Math.min(tick, this.totalTicks));
        this._noteIdx = this._sorted.findIndex(n=>n.tick>=this._curTick);
        if (this._noteIdx < 0) this._noteIdx = this._sorted.length;
        this._killAll();
        if (this.playing) {
            this._startTime = this.ctx.currentTime;
            this._startTick = this._curTick;
        }
        if (this.onTick) this.onTick(this._curTick, this.totalTicks);
    }

    setVolume(v) { this.masterVolume = Math.max(0, Math.min(1, v)); }
    getDurationSeconds() { return this.totalTicks / this._tps; }

    // ── internal ───────────────────────────────

    _tick() {
        if (!this.playing) return;
        const now = this.ctx.currentTime;
        const elapsed = now - this._startTime;
        const targetTick = this._startTick + Math.round(elapsed * this._tps);

        if (targetTick < this._curTick) {
            this._startTick = this._curTick;
            this._startTime = now;
            this._timer = setTimeout(()=>this._tick(), Math.min(this.tickInterval, 50));
            return;
        }

        // Process notes in chunks (max 64 per cycle) to avoid main-thread blocking
        // on dense ticks. All notes are played as individual AudioBufferSourceNodes
        // for clean audio (no resampling artifacts).
        if (this._noteIdx < this._sorted.length && this._sorted[this._noteIdx].tick <= targetTick) {
            const tickTime = this._startTime + (targetTick - this._startTick) / this._tps;
            const CHUNK = 64;
            for (let i = 0; i < CHUNK && this._noteIdx < this._sorted.length && this._sorted[this._noteIdx].tick <= targetTick; i++) {
                this._playNote(this._sorted[this._noteIdx], tickTime + 0.008);
                this._noteIdx++;
            }
            if (this._noteIdx < this._sorted.length && this._sorted[this._noteIdx].tick <= targetTick) {
                this._timer = setTimeout(() => this._tick(), 0);
                return;
            }
        }

        this._curTick = targetTick;
        if (this.onTick) this.onTick(this._curTick, this.totalTicks);

        if (this._noteIdx >= this._sorted.length) {
            if (this.song && this.song.loop) {
                this._curTick = this.song.loopStart || 0;
                this._noteIdx = 0;
                this._startTick = this._curTick;
                this._startTime = this.ctx.currentTime;
            } else {
                if (this.onTick) this.onTick(this.totalTicks, this.totalTicks);
                this.playing = false;
                if (this.onComplete) this.onComplete();
                return;
            }
        }
        this._timer = setTimeout(()=>this._tick(), this.tickInterval);
    }

    _playNote(n, when) {
        // Skip very quiet notes to reduce CPU load on dense songs
        if ((n.velocity || 100) <= this.minVelocity) return;

        const buf = this._buffers[n.instrument];
        const ctx = this.ctx;

        // If sample loaded, use it at correct pitch; otherwise fall back to synth
        if (buf) {
            this._playSample(n, buf, when);
        } else {
            this._playSynth(n, when);
        }
    }

    _playSample(n, buf, when) {
        const ctx = this.ctx;

        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        const pan = ctx.createStereoPanner();

        // Pitch: key 45 = F#3 = normal speed
        const semitones = n.key - 45 + (n.pitch || 0) / 100;
        const rate = Math.pow(2, semitones / 12);
        src.buffer = buf;
        src.playbackRate.value = rate;

        // Volume from velocity and instrument
        const vel = (n.velocity || 100) / 100;
        const g = Math.min(1.0, vel * this.masterVolume * 0.7);

        // Natural envelope to avoid clicks
        const dur = buf.duration / rate;
        gain.gain.setValueAtTime(0, when);
        gain.gain.linearRampToValueAtTime(g, when + 0.004);
        gain.gain.setValueAtTime(g, when + Math.min(dur, 1.2) - 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(dur, 1.2));

        const p = ((n.pan || 100) - 50) / 50;
        pan.pan.value = p;

        src.connect(gain).connect(pan).connect(this._masterGain);
        src.start(when);
        src.stop(when + Math.min(dur, 1.5));

        const voice = { src, gain, pan };
        this._active.push(voice);
        src.onended = () => this._discard(voice);
        this._updateMasterGain();
    }

    _playSynth(n, when) {
        const ctx = this.ctx;

        const freq = 370 * Math.pow(2, (n.key - 45) / 12);
        const vel = (n.velocity || 100) / 100;
        const gain = Math.min(1, vel * this.masterVolume * 0.35);
        const pan = ((n.pan || 100) - 50) / 50;
        const dur = Math.max(0.3, 1.0); // Much longer for proper note feel

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const p = ctx.createStereoPanner();
        p.pan.value = pan;

        const types = ['triangle','sawtooth','sine','sine','sine','triangle','sine',
                       'sine','sine','square','square','triangle','sawtooth','square','triangle','sine'];
        osc.type = types[n.instrument] || 'triangle';
        if (n.instrument === 1) osc.frequency.value = freq * 0.5;
        else osc.frequency.value = freq;

        g.gain.setValueAtTime(0, when);
        g.gain.linearRampToValueAtTime(gain, when + 0.005);
        g.gain.setValueAtTime(gain, when + dur * 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

        osc.connect(g).connect(p).connect(this._masterGain);
        osc.start(when);
        osc.stop(when + dur + 0.05);

        const voice = { src: osc, gain: g, pan: p };
        this._active.push(voice);
        osc.onended = () => this._discard(voice);
        this._updateMasterGain();
    }

    _updateMasterGain() {
        const count = this._active.length;
        this._masterGain.gain.value = Math.min(1, 1 / Math.sqrt(Math.max(1, count) / 32));
    }

    _discard(voice) {
        const i = this._active.indexOf(voice);
        if (i !== -1) this._active.splice(i, 1);
        try{ voice.gain.disconnect() }catch(_){}
        try{ voice.pan.disconnect() }catch(_){}
        try{ voice.src.disconnect() }catch(_){}
        this._updateMasterGain();
    }

    _killAll() {
        this._active.forEach(v => {
            try{ v.src.stop() }catch(_){}
        });
        this._active.forEach(v => {
            try{ v.gain.disconnect() }catch(_){}
            try{ v.pan.disconnect() }catch(_){}
            try{ v.src.disconnect() }catch(_){}
        });
        this._active.length = 0;
    }
}
