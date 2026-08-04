import { fillRoundRect, fillEllipse, fillCircle } from '../utils/draw.js'

export class Obstacle {
  constructor(data) {
    this.type = data.type
    this.x = data.x
    this.y = data.y
    this.w = data.w
    this.h = data.h
    this.alive = true
    this.phase = (data.x * 2.6) % 6.28
    this.baseX = data.x
    this.amp = data.amp || 0
    this.vx = data.vx || 0
  }

  get box() {
    return this
  }

  update(dt) {
    if (this.type === 'bee') {
      this.phase += dt * (this.vx / Math.max(this.amp, 1)) * 2
      this.x = this.baseX + Math.sin(this.phase) * this.amp
      const bob = Math.sin(this.phase * 1.7) * 4
      this.y = this.baseY + bob
    }
  }

  setBase() {
    this.baseY = this.y
  }

  draw(ctx, theme, time) {
    switch (this.type) {
      case 'stump':
        this._drawStump(ctx)
        break
      case 'rock':
        this._drawRock(ctx)
        break
      case 'log':
        this._drawLog(ctx)
        break
      case 'spikes':
        this._drawSpikes(ctx)
        break
      case 'tall':
        this._drawTall(ctx, theme)
        break
      case 'bee':
        this._drawBee(ctx, time)
        break
    }
  }

  _drawStump(ctx) {
    fillRoundRect(ctx, this.x, this.y + this.h * 0.28, this.w, this.h * 0.72, 4, '#6d4423')
    ctx.fillStyle = '#8a5a2b'
    ctx.beginPath()
    ctx.ellipse(this.x + this.w / 2, this.y + this.h * 0.28, this.w / 2, this.h * 0.32, 0, Math.PI, 0)
    ctx.fill()
    ctx.strokeStyle = '#5a3a1a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(this.x + this.w / 2, this.y + this.h * 0.28, this.w * 0.28, this.h * 0.16, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  _drawRock(ctx) {
    const o = this
    ctx.fillStyle = '#9aa0a8'
    ctx.beginPath()
    ctx.moveTo(o.x, o.y + o.h)
    ctx.lineTo(o.x + o.w * 0.18, o.y + o.h * 0.2)
    ctx.lineTo(o.x + o.w * 0.55, o.y)
    ctx.lineTo(o.x + o.w * 0.9, o.y + o.h * 0.25)
    ctx.lineTo(o.x + o.w, o.y + o.h)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(0,0,0,0.16)'
    ctx.beginPath()
    ctx.moveTo(o.x, o.y + o.h)
    ctx.lineTo(o.x + o.w * 0.55, o.y)
    ctx.lineTo(o.x + o.w, o.y + o.h)
    ctx.closePath()
    ctx.fill()
    fillEllipse(ctx, o.x + o.w * 0.3, o.y + o.h * 0.42, 6, 3, 'rgba(255,255,255,0.18)')
  }

  _drawLog(ctx) {
    const o = this
    fillRoundRect(ctx, o.x, o.y, o.w, o.h, 8, '#7a4c22')
    ctx.strokeStyle = '#5a3a1a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(o.x + 4, o.y + o.h / 2, 7, o.h * 0.42, 0, 0, Math.PI * 2)
    ctx.stroke()
    fillEllipse(ctx, o.x + 4, o.y + o.h / 2, 4, o.h * 0.28, 'rgba(0,0,0,0.16)')
    ctx.strokeStyle = 'rgba(0,0,0,0.1)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(o.x + o.w * 0.3, o.y + 6)
    ctx.lineTo(o.x + o.w * 0.3, o.y + o.h - 6)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(o.x + o.w * 0.6, o.y + 8)
    ctx.lineTo(o.x + o.w * 0.6, o.y + o.h - 8)
    ctx.stroke()
  }

  _drawSpikes(ctx) {
    const o = this
    const n = Math.max(3, Math.round(o.w / 14))
    const sw = o.w / n
    ctx.fillStyle = '#cfd6dd'
    for (let i = 0; i < n; i++) {
      const sx = o.x + i * sw
      ctx.beginPath()
      ctx.moveTo(sx, o.y + o.h)
      ctx.lineTo(sx + sw / 2, o.y)
      ctx.lineTo(sx + sw, o.y + o.h)
      ctx.closePath()
      ctx.fill()
    }
    ctx.fillStyle = '#8a93a0'
    ctx.fillRect(o.x, o.y + o.h - 4, o.w, 4)
  }

  _drawTall(ctx, theme) {
    const o = this
    const leaf = theme ? theme.near : '#27682f'
    fillRoundRect(ctx, o.x + 8, o.y + o.h * 0.52, o.w - 16, o.h * 0.48, 6, '#5f3f1f')
    fillEllipse(ctx, o.x + o.w / 2, o.y + o.h * 0.3, o.w * 1.15, o.h * 0.42, leaf)
    fillEllipse(ctx, o.x + o.w * 0.38, o.y + o.h * 0.2, o.w * 0.42, o.h * 0.2, 'rgba(255,255,255,0.14)')
    fillEllipse(ctx, o.x + o.w * 0.62, o.y + o.h * 0.36, o.w * 0.3, o.h * 0.16, 'rgba(0,0,0,0.12)')
  }

  _drawBee(ctx, time) {
    const o = this
    const flap = Math.sin(time * 30) * 3
    fillEllipse(ctx, o.x - 9, o.y + 6 + flap, 8, 5, 'rgba(255,255,255,0.75)')
    fillEllipse(ctx, o.x + 9, o.y + 6 + flap, 8, 5, 'rgba(255,255,255,0.75)')
    fillEllipse(ctx, o.x, o.y + o.h / 2, 12, 10, '#f5a623')
    ctx.fillStyle = '#3a2b16'
    ctx.fillRect(o.x - 8, o.y + o.h / 2 - 2, 5, 4)
    ctx.fillRect(o.x + 3, o.y + o.h / 2 - 2, 5, 4)
    ctx.fillStyle = '#2b1a0e'
    ctx.beginPath()
    ctx.moveTo(o.x + 12, o.y + o.h / 2)
    ctx.lineTo(o.x + 18, o.y + o.h / 2 + 3)
    ctx.lineTo(o.x + 12, o.y + o.h / 2 + 6)
    ctx.closePath()
    ctx.fill()
    fillCircle(ctx, o.x - 4, o.y + o.h / 2 - 4, 2.6, '#ffffff')
    fillCircle(ctx, o.x - 4, o.y + o.h / 2 - 4, 1.3, '#222222')
    fillCircle(ctx, o.x + 4, o.y + o.h / 2 - 4, 2.6, '#ffffff')
    fillCircle(ctx, o.x + 4, o.y + o.h / 2 - 4, 1.3, '#222222')
  }
}
