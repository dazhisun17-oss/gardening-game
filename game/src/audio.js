// audio.js: tiny WebAudio bleeps, synthesized on the spot — no audio files,
// no network. The context starts on the first user gesture, as browsers ask.

let context = null;

function audioContext() {
  if (context) return context;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    context = new Audio();
  } catch {
    return null;
  }
  return context;
}

/** One short tone: frequency, seconds, wave shape, volume. */
export function blip(freq, seconds = 0.12, type = 'sine', volume = 0.08) {
  const ctx = audioContext();
  if (!ctx || ctx.state === 'suspended') {
    if (ctx) ctx.resume().catch(() => {});
    if (!ctx || ctx.state === 'suspended') return;
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

/** The named game sound for an action. */
export function playSound(name, muted) {
  if (muted) return;
  if (name === 'seed') blip(520, 0.1, 'triangle', 0.07);
  else if (name === 'water') { blip(300, 0.18, 'sine', 0.06); setTimeout(() => blip(240, 0.15, 'sine', 0.05), 90); }
  else if (name === 'harvest') { blip(660, 0.1, 'triangle', 0.08); setTimeout(() => blip(880, 0.16, 'triangle', 0.08), 100); }
  else if (name === 'weed') blip(180, 0.12, 'square', 0.04);
  else if (name === 'coin') { blip(990, 0.08, 'sine', 0.07); setTimeout(() => blip(1320, 0.14, 'sine', 0.07), 80); }
  else if (name === 'day') { blip(392, 0.15, 'sine', 0.06); setTimeout(() => blip(523, 0.2, 'sine', 0.06), 140); }
  else if (name === 'select') blip(440, 0.06, 'sine', 0.04);
}
