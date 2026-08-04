export class GameLoop {
  constructor(update, render) {
    this._update = update
    this._render = render
    this.dt = 1 / 60
    this._raf = 0
    this._last = 0
    this._acc = 0
    this._running = false
    this._tick = this._tick.bind(this)
  }

  start() {
    if (this._running) return
    this._running = true
    this._last = performance.now()
    this._acc = 0
    this._raf = requestAnimationFrame(this._tick)
  }

  stop() {
    if (!this._running) return
    this._running = false
    cancelAnimationFrame(this._raf)
  }

  get running() {
    return this._running
  }

  _tick(now) {
    if (!this._running) return
    this._raf = requestAnimationFrame(this._tick)
    let frame = (now - this._last) / 1000
    this._last = now
    if (frame > 0.25) frame = 0.25
    this._acc += frame
    while (this._acc >= this.dt) {
      this._update(this.dt)
      this._acc -= this.dt
    }
    const alpha = this._acc / this.dt
    this._render(alpha)
  }
}
