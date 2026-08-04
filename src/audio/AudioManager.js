export class AudioManager {
  constructor() {
    this.ctx = null
    this.master = null
    this.sound = true
    this.music = true
    this._musicTimer = null
    this._nextNote = 0
    this._step = 0
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return false
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.5
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return true
  }

  applySettings(s) {
    this.sound = s.sound !== false
    this.music = s.music !== false
    if (!this.music) this.stopMusic()
  }

  _tone(freq, opts = {}) {
    if (!this.sound || !this.ctx || !this.master) return
    const dur = opts.dur || 0.15
    const type = opts.type || 'sine'
    const vol = opts.vol === undefined ? 0.25 : opts.vol
    const slide = opts.slide
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), now + dur)
    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(now)
    osc.stop(now + dur)
  }

  _noise(dur, vol) {
    if (!this.sound || !this.ctx || !this.master) return
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur))
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 900
    const gain = this.ctx.createGain()
    gain.gain.value = vol || 0.2
    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    src.start()
  }

  click() {
    this._tone(440, { type: 'triangle', dur: 0.06, vol: 0.15 })
  }
  jump() {
    this._tone(320, { type: 'triangle', dur: 0.12, vol: 0.22, slide: 560 })
  }
  doubleJump() {
    this._tone(420, { type: 'triangle', dur: 0.12, vol: 0.24, slide: 760 })
  }
  banana() {
    this._tone(660, { type: 'sine', dur: 0.09, vol: 0.18, slide: 990 })
  }
  power() {
    this._tone(440, { type: 'square', dur: 0.12, vol: 0.12 })
    setTimeout(() => this._tone(660, { type: 'square', dur: 0.18, vol: 0.12 }), 90)
  }
  hurt() {
    this._noise(0.3, 0.3)
    this._tone(220, { type: 'sawtooth', dur: 0.3, vol: 0.16, slide: 90 })
  }
  rocket() {
    this._noise(0.6, 0.2)
    this._tone(160, { type: 'sawtooth', dur: 0.5, vol: 0.12, slide: 420 })
  }
  smash() {
    this._noise(0.18, 0.25)
    this._tone(180, { type: 'square', dur: 0.12, vol: 0.14, slide: 60 })
  }
  win() {
    ;[523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => this._tone(f, { type: 'triangle', dur: 0.22, vol: 0.2 }), i * 110)
    )
  }
  lose() {
    ;[392, 330, 262, 196].forEach((f, i) =>
      setTimeout(() => this._tone(f, { type: 'sawtooth', dur: 0.25, vol: 0.14 }), i * 120)
    )
  }
  shield() {
    this._tone(880, { type: 'sine', dur: 0.2, vol: 0.16, slide: 1400 })
  }
  magnet() {
    this._tone(500, { type: 'sine', dur: 0.2, vol: 0.16, slide: 900 })
  }

  startMusic() {
    if (!this.music || !this.ctx || this._musicTimer) return
    this._step = 0
    this._nextNote = this.ctx.currentTime + 0.1
    this._musicTimer = setInterval(() => this._schedule(), 120)
  }

  stopMusic() {
    if (this._musicTimer) {
      clearInterval(this._musicTimer)
      this._musicTimer = null
    }
  }

  _schedule() {
    if (!this.ctx) return
    const bass = [110, 0, 130.8, 0, 98, 0, 146.8, 0]
    const lead = [440, 523, 659, 523, 587, 440, 523, 0]
    while (this._nextNote < this.ctx.currentTime + 0.3) {
      const step = this._step % 8
      const t = this._nextNote
      if (bass[step] > 0) this._noteAt(bass[step], t, 0.22, 'triangle', 0.12)
      if (step % 2 === 0 && lead[step] > 0) this._noteAt(lead[step], t, 0.16, 'square', 0.045)
      this._nextNote += 0.24
      this._step++
    }
  }

  _noteAt(freq, time, dur, type, vol) {
    if (!this.sound || !this.ctx) return
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(vol, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(time)
    osc.stop(time + dur)
  }
}
