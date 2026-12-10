let audio: AudioContext | undefined;
let masterGain: GainNode | undefined;
let bgmGain: GainNode | undefined;
let bgmTimer: number | undefined;
let bgmStep = 0;
let muted = false;

// Cozy 64-step (A + B section, ~26s loop) Ghibli / Animal-Crossing inspired progression
// Chords per 8 steps (8 bars total):
// Bar 1: Cmaj7 | Bar 2: Am9 | Bar 3: Fmaj7 | Bar 4: G6
// Bar 5: Em7   | Bar 6: Am7 | Bar 7: Dm9   | Bar 8: G13 -> C
const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88],  // Cmaj7
  [220.0, 261.63, 329.63, 392.0],   // Am7
  [174.61, 220.0, 261.63, 329.63],  // Fmaj7
  [196.0, 246.94, 293.66, 329.63],  // G6
  [164.81, 246.94, 293.66, 392.0],  // Em7
  [220.0, 261.63, 329.63, 440.0],   // Am7
  [146.83, 220.0, 261.63, 329.63],  // Dm9
  [196.0, 246.94, 329.63, 349.23],  // G13
];

// Expressive A-section (gentle) + B-section (bright uplifting) melody (0 = rest)
const MELODY: number[] = [
  // Bar 1 (Cmaj7)
  659.25, 0, 783.99, 659.25, 587.33, 0, 523.25, 587.33,
  // Bar 2 (Am7)
  659.25, 0, 523.25, 0, 440.0, 523.25, 587.33, 0,
  // Bar 3 (Fmaj7)
  698.46, 0, 659.25, 587.33, 523.25, 0, 440.0, 523.25,
  // Bar 4 (G6)
  587.33, 0, 659.25, 783.99, 659.25, 0, 587.33, 0,
  // Bar 5 (Em7 - B section lifts higher)
  783.99, 0, 987.77, 880.0, 783.99, 0, 659.25, 783.99,
  // Bar 6 (Am7)
  880.0, 0, 783.99, 659.25, 523.25, 0, 659.25, 0,
  // Bar 7 (Dm9)
  698.46, 659.25, 587.33, 0, 523.25, 587.33, 659.25, 783.99,
  // Bar 8 (G13 turnaround)
  880.0, 0, 783.99, 659.25, 587.33, 0, 523.25, 0,
];

// Gentle counter-harmony arpeggio notes on off-beats
const SPARKLE: number[] = [
  0, 1046.5, 0, 0, 0, 987.77, 0, 0,
  0, 0, 0, 880.0, 0, 0, 0, 783.99,
  0, 1046.5, 0, 0, 0, 880.0, 0, 0,
  0, 0, 0, 987.77, 0, 0, 783.99, 0,
  0, 1174.66, 0, 0, 0, 987.77, 0, 0,
  0, 0, 0, 1046.5, 0, 0, 880.0, 0,
  0, 0, 0, 1046.5, 0, 0, 0, 1174.66,
  0, 1046.5, 0, 0, 0, 987.77, 0, 0,
];

function ensureAudio(): AudioContext | undefined {
  try {
    if (!audio) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audio = new Ctx();
      masterGain = audio.createGain();
      masterGain.gain.value = muted ? 0 : 1;
      masterGain.connect(audio.destination);

      bgmGain = audio.createGain();
      bgmGain.gain.value = 0.28;
      bgmGain.connect(masterGain);

      document.addEventListener('visibilitychange', () => {
        if (!audio) return;
        if (document.hidden) void audio.suspend().catch(() => {});
        else if (!muted) void audio.resume().catch(() => {});
      });
    }
    return audio;
  } catch {
    return undefined;
  }
}

function playWarmVoice(
  freq: number,
  dur: number,
  vol: number,
  type: OscillatorType,
  cutoff: number,
  delay = 0,
  attack = 0.018,
) {
  if (!audio || !bgmGain || muted || audio.state !== 'running' || freq <= 0) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();

  osc.type = type;
  osc.frequency.value = freq;
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(filter).connect(gain).connect(bgmGain);
  osc.start(now);
  osc.stop(now + dur + 0.05);
}

function playSoftBrush(vol = 0.025) {
  if (!audio || !bgmGain || muted || audio.state !== 'running') return;
  const now = audio.currentTime;
  const len = Math.floor(audio.sampleRate * 0.045);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
  }
  const src = audio.createBufferSource();
  src.buffer = buf;
  const hp = audio.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.value = 3400;
  hp.Q.value = 1.2;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  src.connect(hp).connect(gain).connect(bgmGain);
  src.start(now);
}

function startBgmLoop() {
  if (bgmTimer !== undefined) return;
  bgmTimer = window.setInterval(() => {
    if (!audio || muted || document.hidden || audio.state !== 'running') return;
    const step = bgmStep % 64;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;
    const chord = CHORDS[bar];

    // 1) Warm Rhodes-like chord strum at the start of every bar
    if (beatInBar === 0) {
      chord.forEach((f, i) => {
        playWarmVoice(f, 2.35, 0.085, 'sine', 1100, i * 0.032, 0.04);
      });
      // Soft bass root
      playWarmVoice(chord[0] * 0.5, 1.8, 0.14, 'sine', 420, 0, 0.03);
    } else if (beatInBar === 4) {
      // Gentle mid-bar accompaniment pulse (fifth + third)
      playWarmVoice(chord[1], 1.1, 0.06, 'sine', 950, 0, 0.03);
      playWarmVoice(chord[2], 1.1, 0.06, 'sine', 950, 0.025, 0.03);
    }

    // 2) Main kalimba / music-box melody with subtle harmonic overtone
    const mel = MELODY[step];
    if (mel > 0) {
      playWarmVoice(mel, 0.78, 0.17, 'triangle', 2100, 0, 0.012);
      playWarmVoice(mel * 2, 0.32, 0.032, 'sine', 3200, 0.008, 0.008);
    }

    // 3) Occasional crystalline wind-chime sparkle
    const sp = SPARKLE[step];
    if (sp > 0) {
      playWarmVoice(sp, 0.95, 0.045, 'sine', 3600, 0.02, 0.01);
    }

    // 4) Whisper-soft cozy shaker rhythm on off-beats
    if (beatInBar === 2 || beatInBar === 6) {
      playSoftBrush(0.022);
    }

    bgmStep++;
  }, 395); // ~76 BPM relaxed cozy groove
}

export function setMuted(value: boolean) {
  muted = value;
  if (audio && masterGain) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, 0.04);
  }
}

export function unlockAudio() {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(() => {
        if (!muted) startBgmLoop();
      })
      .catch(() => {});
  } else if (!muted) {
    startBgmLoop();
  }
}

function note(frequency: number, delay: number, duration: number, volume: number, chime = false) {
  const ctx = ensureAudio();
  if (!ctx || !masterGain || muted) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  const start = ctx.currentTime + delay;
  for (const [ratio, strength, decay] of [
    [1, 1, duration],
    [chime ? 2.76 : 3.0, 0.22, duration * 0.48],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency * ratio;
    osc.type = chime ? 'triangle' : 'sine';
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * strength, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    osc.connect(gain).connect(masterGain);
    osc.start(start);
    osc.stop(start + decay + 0.03);
  }
}

export const sound = {
  drop: () => note(330, 0, 0.16, 0.18),
  land: () => note(220, 0, 0.12, 0.11),
  breeze: () => [392, 494, 587, 784].forEach((f, i) => note(f, i * 0.065, 0.26, 0.12, true)),
  merge: (combo: number) => {
    const scale = [392, 440, 494, 587, 659, 784, 880];
    const f = scale[Math.min(Math.max(0, combo - 1), scale.length - 1)];
    note(f, 0, 0.34, 0.24);
    note(f * 1.5, 0.055, 0.36, 0.14, true);
  },
  win: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.09, 0.58, 0.2, true)),
  end: () => [392, 330, 262].forEach((f, i) => note(f, i * 0.12, 0.34, 0.14)),
};

export function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Optional haptics. */
  }
}
