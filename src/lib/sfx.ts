/* ------------------------------------------------------------------
   Small sound effects and haptics, synthesised with the Web Audio API
   (no audio files to download). Browsers only allow sound after the guest
   has tapped something, so the context is created on the first tap (FirstTap).
   Everything is kept quiet: these are touches, not a soundtrack.
   ------------------------------------------------------------------ */

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
const LEVEL = 0.55;

/** The music button mutes these too, so the guest has one control for all sound. */
export function setSfxMuted(m: boolean) {
  muted = m;
  if (ctx && out) out.gain.setTargetAtTime(m ? 0 : LEVEL, ctx.currentTime, 0.05);
}

/** Call from inside a tap or click handler; safe to call again. Returns false if audio is unavailable. */
export function unlockAudio() {
  if (typeof window === "undefined") return false;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : LEVEL;
    out.connect(ctx.destination);
    // two seconds of white noise, for the bell's strike
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return true;
}

/** A short vibration on phones that support it (Android); silently does nothing elsewhere. */
export function haptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* some browsers throw when vibration is blocked */
    }
  }
}

/** A noise source through a band-pass filter, with its own gain, started at `at` for `dur` seconds. */
function noiseBand(at: number, dur: number, freq: number, q: number) {
  const src = ctx!.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const bp = ctx!.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = ctx!.createGain();
  g.gain.value = 0;
  src.connect(bp).connect(g).connect(out!);
  src.start(at, Math.random() * 1.5);
  src.stop(at + dur + 0.05);
  return { g };
}

/** A small brass temple bell (ghanti): inharmonic partials, the high ones dying first. */
export function bellSound(delay = 0) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + delay;
  const f0 = 740;
  const partials: [ratio: number, gain: number, decay: number][] = [
    [1, 0.16, 3.2],
    [1.003, 0.1, 3.0], // a hair sharp: the slow beating of real brass
    [2.01, 0.07, 2.2],
    [2.76, 0.06, 1.6],
    [5.4, 0.035, 0.8],
    [8.9, 0.02, 0.4],
  ];
  for (const [ratio, gain, decay] of partials) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f0 * ratio;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
  // the clapper's strike
  const n = noiseBand(t, 0.04, 5000, 1);
  n.g.gain.setValueAtTime(0.08, t);
  n.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
}
