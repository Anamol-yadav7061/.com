// Procedural Web Audio API ambient soundtrack + voice ducking + real-time FFT analyzer
// Zero external MP3 dependencies (zero 404s)

export interface AudioStateSnapshot {
  isMusicPlaying: boolean;
  isSpeaking: boolean;
  volume: number;
  energy: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array<ArrayBuffer> | null = null;
  private droneOscs: OscillatorNode[] = [];
  private arpTimer: number | null = null;
  private currentAudioEl: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private targetMusicVolume = 0.28;
  private isPlaying = false;
  private isSpeakingNow = false;
  private listeners: Set<(s: AudioStateSnapshot) => void> = new Set();

  public subscribe(fn: (s: AudioStateSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  public getSnapshot(): AudioStateSnapshot {
    return {
      isMusicPlaying: this.isPlaying,
      isSpeaking: this.isSpeakingNow,
      volume: this.targetMusicVolume,
      energy: this.getEnergy(),
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;
      this.dataArray = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.musicGain.gain.value = 0.0001;
      this.masterGain.gain.value = 0.9;

      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || this.isPlaying) return;

    this.isPlaying = true;
    const now = ctx.currentTime;

    // Deep cinematic navy/cosmic chord drone (C2, G2, D3, B3 minor-9 ethereal resonance)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.Q.value = 2.0;
    filter.connect(this.musicGain);

    const freqs = [65.41, 98.0, 146.83, 196.0];
    this.droneOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);
      g.gain.setValueAtTime(idx === 0 ? 0.24 : 0.11, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      return osc;
    });

    // Subtle crystalline plucks inspired by minimal electronic ambient soundscapes
    const scale = [261.63, 293.66, 311.13, 392.0, 440.0, 523.25, 587.33];
    let step = 0;
    const playPluck = () => {
      if (!this.isPlaying || !this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const freq = scale[(step * 2 + (step % 3)) % scale.length];
      step += 1;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.09, t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 2.3);
    };

    playPluck();
    this.arpTimer = window.setInterval(playPluck, 1750);

    const effectiveVol = this.isSpeakingNow ? this.targetMusicVolume * 0.22 : this.targetMusicVolume;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(effectiveVol, now, 0.45);
    this.emit();
  }

  public stopMusic(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.arpTimer !== null) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    const ctx = this.ctx;
    if (ctx && this.musicGain) {
      const now = ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
    const toStop = this.droneOscs;
    this.droneOscs = [];
    window.setTimeout(() => {
      toStop.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Already stopped
        }
      });
    }, 350);
    this.emit();
  }

  public toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  public setVolume(vol: number): void {
    this.targetMusicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicGain && this.isPlaying) {
      const effectiveVol = this.isSpeakingNow ? this.targetMusicVolume * 0.22 : this.targetMusicVolume;
      this.musicGain.gain.setTargetAtTime(effectiveVol, this.ctx.currentTime, 0.15);
    }
    this.emit();
  }

  private setDucking(duck: boolean): void {
    this.isSpeakingNow = duck;
    if (this.ctx && this.musicGain && this.isPlaying) {
      const effectiveVol = duck ? this.targetMusicVolume * 0.22 : this.targetMusicVolume;
      this.musicGain.gain.setTargetAtTime(effectiveVol, this.ctx.currentTime, 0.22);
    }
    this.emit();
  }

  public stopSpeech(): void {
    if (this.currentAudioEl) {
      this.currentAudioEl.pause();
      this.currentAudioEl.src = '';
      this.currentAudioEl = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setDucking(false);
  }

  public async playWavBase64(base64: string, mimeType = 'audio/wav'): Promise<void> {
    this.stopSpeech();
    this.ensureContext();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    const url = URL.createObjectURL(blob);
    this.currentObjectUrl = url;

    const audio = new Audio(url);
    audio.crossOrigin = 'anonymous';
    this.currentAudioEl = audio;
    this.setDucking(true);

    return new Promise((resolve) => {
      const cleanup = () => {
        if (this.currentObjectUrl === url) {
          URL.revokeObjectURL(url);
          this.currentObjectUrl = null;
        }
        if (this.currentAudioEl === audio) {
          this.currentAudioEl = null;
        }
        this.setDucking(false);
        resolve();
      };
      audio.addEventListener('ended', cleanup, { once: true });
      audio.addEventListener('error', cleanup, { once: true });
      audio.play().catch(cleanup);
    });
  }

  public speakFallback(text: string, lang = 'hi-IN'): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return Promise.resolve();
    }
    this.stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.96;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (match) utter.voice = match;

    this.setDucking(true);
    return new Promise((resolve) => {
      utter.onend = () => {
        this.setDucking(false);
        resolve();
      };
      utter.onerror = () => {
        this.setDucking(false);
        resolve();
      };
      window.speechSynthesis.speak(utter);
    });
  }

  public getEnergy(): number {
    if (!this.analyser || !this.dataArray) {
      return this.isSpeakingNow ? 0.55 : this.isPlaying ? 0.25 : 0;
    }
    this.analyser.getByteFrequencyData(this.dataArray);
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) sum += this.dataArray[i];
    const normalized = sum / (this.dataArray.length * 255);
    return this.isSpeakingNow ? Math.max(normalized, 0.48) : normalized;
  }

  public getFrequencyBars(count = 16): number[] {
    if (!this.analyser || !this.dataArray || (!this.isPlaying && !this.isSpeakingNow)) {
      return Array.from({ length: count }, () => 0.12);
    }
    this.analyser.getByteFrequencyData(this.dataArray);
    const bars: number[] = [];
    const stride = Math.max(1, Math.floor(this.dataArray.length / count));
    for (let i = 0; i < count; i++) {
      const val = this.dataArray[(i * stride) % this.dataArray.length] / 255;
      bars.push(Math.max(0.12, val));
    }
    return bars;
  }
}

export const soundEngine = new SoundEngine();

// Shared helper: call server /api/tts first, fallback cleanly to Web Speech API
export async function speakTextWithGemini(
  text: string,
  options?: { voice?: string; language?: string; style?: string }
): Promise<{ usedFallback: boolean }> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voice: options?.voice || 'Kore',
        language: options?.language || 'hi-IN',
        style: options?.style,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.audioBase64) {
        await soundEngine.playWavBase64(data.audioBase64, data.mimeType || 'audio/wav');
        return { usedFallback: false };
      }
    }
  } catch {
    // Graceful browser voice fallback below
  }
  await soundEngine.speakFallback(text, options?.language || 'hi-IN');
  return { usedFallback: true };
}
