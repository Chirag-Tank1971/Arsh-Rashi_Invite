/* ------------------------------------------------------------------
   Small sound effects and haptics, synthesised with the Web Audio API
   (no audio files to download). Browsers only allow sound after the guest
   has tapped something, so the context is created on the first tap (the seal).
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
    // two seconds of white noise, reused by every rustle, thud and knock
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
  return { g, bp };
}

/** The heavy palace doors: a dry hinge creak, then a low thud as they swing to rest. */
export function doorSound(delay = 0) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + delay;

  // creak: a buzzy tone that stick-slips (gated by a fast, wobbling square wave)
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(95, t);
  osc.frequency.linearRampToValueAtTime(150, t + 0.5);
  osc.frequency.linearRampToValueAtTime(80, t + 1.3);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 900;
  bp.Q.value = 6;
  const gate = ctx.createGain();
  gate.gain.value = 0.5; // plus the square wave's ±0.5: switches between silent and full
  const lfo = ctx.createOscillator();
  lfo.type = "square";
  lfo.frequency.setValueAtTime(28, t);
  lfo.frequency.linearRampToValueAtTime(18, t + 1.3);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.5;
  lfo.connect(lfoDepth).connect(gate.gain);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(0.09, t + 0.15);
  env.gain.setValueAtTime(0.09, t + 0.9);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  osc.connect(bp).connect(gate).connect(env).connect(out);
  osc.start(t);
  lfo.start(t);
  osc.stop(t + 1.45);
  lfo.stop(t + 1.45);

  // thud: the doors come to rest
  const thud = ctx.createOscillator();
  thud.type = "sine";
  thud.frequency.setValueAtTime(85, t + 1.45);
  thud.frequency.exponentialRampToValueAtTime(42, t + 1.9);
  const tg = ctx.createGain();
  tg.gain.setValueAtTime(0.0001, t + 1.45);
  tg.gain.exponentialRampToValueAtTime(0.35, t + 1.47);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 2);
  thud.connect(tg).connect(out);
  thud.start(t + 1.45);
  thud.stop(t + 2.05);
  const { g } = noiseBand(t + 1.45, 0.3, 220, 0.8);
  g.gain.setValueAtTime(0.18, t + 1.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.75);
}

/** Old paper unrolling: crackly rustle that swells and fades, then the rod knocks to a stop. */
export function unrollSound(delay: number, dur: number) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + delay;
  const { g, bp } = noiseBand(t, dur, 3200, 0.8);
  // a jittery envelope: paper crackles rather than hisses
  const steps = 120;
  const curve = new Float32Array(steps);
  for (let i = 0; i < steps; i++) {
    const p = i / (steps - 1);
    const swell = Math.sin(Math.PI * Math.min(1, p * 1.15)) ** 0.7; // ease in, then out (front-loaded like the unroll)
    curve[i] = swell * (0.025 + Math.random() * 0.06);
  }
  curve[steps - 1] = 0;
  g.gain.setValueCurveAtTime(curve, t, dur);
  bp.frequency.setValueAtTime(2600, t);
  bp.frequency.linearRampToValueAtTime(4200, t + dur);
  knock(t + dur - 0.05);
}

/** A wooden rod knocking against its stop. */
function knock(at: number) {
  if (!ctx || !out) return;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(520, at);
  o.frequency.exponentialRampToValueAtTime(300, at + 0.09);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.22, at + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.15);
  const n = noiseBand(at, 0.08, 1800, 1.5);
  n.g.gain.setValueAtTime(0.12, at);
  n.g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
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
