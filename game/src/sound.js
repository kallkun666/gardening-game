// Tiny WebAudio synth: every sound is made from oscillators and filtered noise, so the
// game ships no audio files. Created lazily on the first user gesture; silent when muted.
export function createSound() {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;

  function ensure() {
    if (ctx !== null) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 0.5);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const t0 = ac.currentTime + when;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  function noise(dur, vol, cutoff) {
    if (muted) return;
    const ac = ensure();
    if (!ac || !noiseBuf) return;
    try {
      const t0 = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(ac.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.05);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    click() { tone(660, 0.06, 'triangle', 0.12); },
    dig() { noise(0.16, 0.18, 700); tone(180, 0.1, 'triangle', 0.08, 0, 90); },
    plant() { tone(520, 0.08, 'sine', 0.14, 0, 700); },
    water() { noise(0.4, 0.16, 2400); },
    harvest() { tone(520, 0.09, 'sine', 0.16, 0, 880); tone(780, 0.12, 'sine', 0.12, 0.07); },
    coin() { tone(988, 0.08, 'sine', 0.14); tone(1319, 0.14, 'sine', 0.14, 0.08); },
    weed() { noise(0.12, 0.14, 500); },
    error() { tone(220, 0.12, 'square', 0.06, 0, 160); },
    day() { tone(523, 0.12, 'sine', 0.12); tone(659, 0.12, 'sine', 0.12, 0.1); tone(784, 0.2, 'sine', 0.12, 0.2); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.13, i * 0.12));
    },
  };
}
