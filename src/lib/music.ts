/**
 * "For Hari": an original, royalty-free romantic piano piece synthesised live with the
 * Web Audio API. Soft piano (bass, flowing arpeggios and a singing melody), a warm string
 * pad and a generated concert-hall reverb. Nothing is downloaded and it never autoplays.
 */

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

const BPM = 66
const EIGHTH = 60 / BPM / 2
const BAR = 8 // eighths per bar
const STEPS = 128 // 16 bars, about a minute before it loops

// A gentle pop-ballad progression: C – G/B – Am – Em/G – F – C/E – Dm7 – G
const CHORDS = [
  [48, 55, 60, 64, 67],
  [47, 55, 59, 62, 67],
  [45, 52, 57, 60, 64],
  [43, 52, 55, 59, 64],
  [41, 48, 53, 57, 60],
  [40, 48, 52, 55, 60],
  [38, 50, 53, 57, 60],
  [43, 50, 55, 59, 62],
]
const ARP = [1, 2, 3, 2, 4, 3, 2, 3]

// [step, midi note, length in eighths]
const MELODY: [number, number, number][] = [
  // first verse
  [0, 76, 2], [2, 79, 2], [4, 84, 3], [7, 83, 1],
  [8, 83, 4], [12, 79, 2], [14, 81, 2],
  [16, 81, 3], [19, 79, 1], [20, 76, 2], [22, 72, 2],
  [24, 79, 6], [30, 76, 2],
  [32, 77, 2], [34, 81, 2], [36, 84, 2], [38, 81, 2],
  [40, 79, 4], [44, 76, 2], [46, 77, 2],
  [48, 77, 3], [51, 76, 1], [52, 74, 2], [54, 72, 2],
  [56, 74, 6], [62, 71, 2],
  // second verse, lifting higher
  [64, 72, 2], [66, 76, 2], [68, 79, 2], [70, 84, 2],
  [72, 86, 3], [75, 84, 1], [76, 83, 4],
  [80, 84, 2], [82, 83, 2], [84, 81, 4],
  [88, 79, 4], [92, 83, 4],
  [96, 81, 3], [99, 79, 1], [100, 77, 2], [102, 81, 2],
  [104, 79, 6], [110, 76, 2],
  [112, 77, 2], [114, 76, 2], [116, 74, 2], [118, 77, 2],
  [120, 74, 4], [124, 71, 4],
]

type AC = typeof AudioContext

export class Lullaby {
  private ctx?: AudioContext
  private master?: GainNode
  private dry?: GainNode
  private reverb?: ConvolverNode
  private timer?: number
  private step = 0
  private nextTime = 0
  playing = false

  private build() {
    const Ctor: AC =
      window.AudioContext || (window as unknown as { webkitAudioContext: AC }).webkitAudioContext
    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0
    const warmth = ctx.createBiquadFilter()
    warmth.type = 'highshelf'
    warmth.frequency.value = 5000
    warmth.gain.value = -6
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -20
    comp.ratio.value = 3
    master.connect(warmth).connect(comp).connect(ctx.destination)

    const dry = ctx.createGain()
    dry.gain.value = 0.75
    dry.connect(master)

    const reverb = ctx.createConvolver()
    reverb.buffer = this.impulse(ctx, 3.6)
    const wet = ctx.createGain()
    wet.gain.value = 0.6
    reverb.connect(wet).connect(master)

    Object.assign(this, { ctx, master, dry, reverb })
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch)
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    return buf
  }

  private out(node: AudioNode, send: number, pan = 0) {
    const ctx = this.ctx!
    let src: AudioNode = node
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner()
      p.pan.value = pan
      node.connect(p)
      src = p
    }
    src.connect(this.dry!)
    const g = ctx.createGain()
    g.gain.value = send
    src.connect(g).connect(this.reverb!)
  }

  async start() {
    if (this.playing) return
    if (!this.ctx) this.build()
    const ctx = this.ctx!
    await ctx.resume()
    const now = ctx.currentTime
    const g = this.master!.gain
    g.cancelScheduledValues(now)
    g.setValueAtTime(g.value, now)
    g.linearRampToValueAtTime(0.85, now + 3)
    this.step = 0
    this.nextTime = now + 0.1
    this.playing = true
    this.timer = window.setInterval(() => this.schedule(), 25)
  }

  stop() {
    if (!this.playing || !this.ctx) return
    this.playing = false
    window.clearInterval(this.timer)
    const now = this.ctx.currentTime
    const g = this.master!.gain
    g.cancelScheduledValues(now)
    g.setValueAtTime(g.value, now)
    g.linearRampToValueAtTime(0, now + 1)
    window.setTimeout(() => {
      if (!this.playing) void this.ctx?.suspend()
    }, 1400)
  }

  private schedule() {
    const ctx = this.ctx!
    if (this.nextTime < ctx.currentTime - 0.2) this.nextTime = ctx.currentTime + 0.05
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime)
      this.nextTime += EIGHTH
      this.step = (this.step + 1) % STEPS
    }
  }

  private playStep(step: number, t: number) {
    const bar = Math.floor(step / BAR) % CHORDS.length
    const chord = CHORDS[bar]
    const pos = step % BAR
    // tiny human timing so it feels played, not programmed
    const h = t + Math.random() * 0.012

    if (pos === 0) {
      this.piano(h, mtof(chord[0] - 12), 0.11, EIGHTH * 6, -0.15)
      this.piano(h + 0.01, mtof(chord[0]), 0.06, EIGHTH * 4, -0.15)
      this.strings(t, chord, EIGHTH * BAR)
    }
    if (pos === 4) this.piano(h, mtof(chord[0] - 5), 0.05, EIGHTH * 3, -0.15)

    this.piano(h, mtof(chord[ARP[pos]]), pos === 0 ? 0.055 : 0.04, EIGHTH * 2, 0.1)

    for (const [s, note, len] of MELODY) {
      if (s === step) {
        this.piano(t, mtof(note), 0.13, len * EIGHTH, 0.05)
        // a soft octave shimmer on long notes
        if (len >= 4) this.piano(t + 0.02, mtof(note + 12), 0.025, len * EIGHTH, 0.25)
      }
    }
  }

  /** Piano-like tone: harmonic stack through a filter that closes as the note decays. */
  private piano(t: number, f: number, vel: number, dur: number, pan: number) {
    const ctx = this.ctx!
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.3
    filter.frequency.setValueAtTime(Math.min(f * 7, 9000), t)
    filter.frequency.exponentialRampToValueAtTime(Math.max(f * 1.6, 300), t + 1.4)

    const g = ctx.createGain()
    const end = t + dur + 1.3
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vel, t + 0.005)
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.5)
    g.gain.setTargetAtTime(vel * 0.12, t + 0.5, 0.9)
    g.gain.setTargetAtTime(0.0001, t + dur, 0.35)

    ;[
      ['triangle', 1, 1, 0],
      ['sine', 2, 0.35, 3],
      ['sine', 3, 0.12, -4],
      ['sine', 4.01, 0.05, 0],
    ].forEach(([type, mult, amp, detune]) => {
      const o = ctx.createOscillator()
      o.type = type as OscillatorType
      o.frequency.value = f * (mult as number)
      o.detune.value = detune as number
      const og = ctx.createGain()
      og.gain.value = amp as number
      o.connect(og).connect(filter)
      o.start(t)
      o.stop(end)
    })
    filter.connect(g)
    this.out(g, 0.65, pan)
  }

  /** Slow-swelling string pad underneath. */
  private strings(t: number, chord: number[], dur: number) {
    const ctx = this.ctx!
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1300
    filter.Q.value = 0.5
    const g = ctx.createGain()
    const end = t + dur + 1.8
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.014, t + 1.6)
    g.gain.setValueAtTime(0.014, t + dur)
    g.gain.linearRampToValueAtTime(0, end)
    filter.connect(g)
    for (const note of chord.slice(1)) {
      for (const detune of [-9, 9]) {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = mtof(note)
        o.detune.value = detune
        o.connect(filter)
        o.start(t)
        o.stop(end + 0.05)
      }
    }
    this.out(g, 1)
  }
}

/**
 * Plays /music.mp3 if one has been added to the public folder, so a favourite song can be used.
 * Falls back to the built-in piano piece otherwise.
 */
export class SongPlayer {
  private audio?: HTMLAudioElement
  private fade?: number
  playing = false

  static async available(src = '/music.mp3') {
    try {
      const res = await fetch(src, { method: 'HEAD' })
      return res.ok && (res.headers.get('content-type') ?? '').startsWith('audio')
    } catch {
      return false
    }
  }

  constructor(private src = '/music.mp3') {}

  private rampTo(target: number, ms: number, then?: () => void) {
    const a = this.audio!
    window.clearInterval(this.fade)
    const start = a.volume
    const t0 = performance.now()
    this.fade = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms)
      a.volume = start + (target - start) * k
      if (k >= 1) {
        window.clearInterval(this.fade)
        then?.()
      }
    }, 30)
  }

  async start() {
    this.audio ??= Object.assign(new Audio(this.src), { loop: true, volume: 0 })
    await this.audio.play()
    this.playing = true
    this.rampTo(0.7, 2000)
  }

  stop() {
    if (!this.audio) return
    this.playing = false
    this.rampTo(0, 900, () => this.audio?.pause())
  }
}
