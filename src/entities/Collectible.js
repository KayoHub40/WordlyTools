import { fillRoundRect, fillEllipse, fillCircle } from '../utils/draw.js'

export class Collectible {
  constructor(data) {
    this.type = data.type
    this.x = data.x
    this.y = data.y
    this.r = data.r
    this.taken = false
    this.phase = data.x * 1.7 % 6.28
  }

  update(dt, time) {
    void dt
    void time
  }

  draw(ctx, time) {
    const bob = Math.sin(time * 4 + this.phase) * 3
    const y = this.y + bob
    ctx.save()
    ctx.strokeStyle = '#ffd23f'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(this.x, y, this.r, -1.15, 1.15)
    ctx.stroke()
    ctx.fillStyle = '#c78a1e'
    ctx.beginPath()
    ctx.arc(this.x + this.r * Math.cos(-1.15), y + this.r * Math.sin(-1.15), 2.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(this.x + this.r * Math.cos(1.15), y + this.r * Math.sin(1.15), 2.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}
