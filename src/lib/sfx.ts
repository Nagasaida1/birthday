/** Tiny synthesised sound effects. Created on first use, which is always a tap. */

let ctx: AudioContext | null = null

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** A soft balloon "pop": a short filtered noise burst plus a falling pluck. */
export function popSound() {
  try {
    const ac = audio()
    const t = ac.currentTime
    const len = Math.floor(ac.sampleRate * 0.12)
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4)
    const noise = ac.createBufferSource()
    noise.buffer = buf
    const band = ac.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1400
    band.Q.value = 0.8
    const ng = ac.createGain()
    ng.gain.value = 0.35
    noise.connect(band).connect(ng).connect(ac.destination)
    noise.start(t)

    const o = ac.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(700, t)
    o.frequency.exponentialRampToValueAtTime(160, t + 0.12)
    const og = ac.createGain()
    og.gain.setValueAtTime(0.18, t)
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
    o.connect(og).connect(ac.destination)
    o.start(t)
    o.stop(t + 0.16)
  } catch {
    /* sound is optional */
  }
}
