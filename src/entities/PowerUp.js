import { fillRoundRect, fillEllipse, fillCircle } from '../utils/draw.js'

export class PowerUp {
  constructor(data) {
    this.type = data.type
    this.x = data.x
    this.y = data.y
    this.taken = false
    this.phase = data.x % 6.28
  }

  draw(ctx, time) {
    const bob = Math.sin(time * 3 + this.phase) * 4
    const y = this.y + bob
    ctx.save()
    ctx.globalAlpha = 0.35 + Math.sin(time * 5 + this.phase) * 0.15
    fillCircle(ctx, this.x, y, 30, this._glow())
    ctx.globalAlpha = 1
    this._drawIcon(ctx, this.x, y)
    ctx.restore()
  }

  _glow() {
    if (this.type === 'rocket') return '#ff8a3c'
    if (this.type === 'shield') return '#7fe0ff'
    return '#ff5c5c'
  }

  _drawIcon(ctx, x, y) {
    if (this.type === 'shield') {
      fillCircle(ctx, x, y, 16, 'rgba(127,224,255,0.35)')
      ctx.strokeStyle = '#7fe0ff'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(x, y + 13)
      ctx.lineTo(x, y - 10)
      ctx.lineTo(x - 10, y - 4)
      ctx.lineTo(x, y + 13)
      ctx.closePath()
      ctx.stroke()
      return
    }
    if (this.type === 'magnet') {
      fillRoundRect(ctx, x - 12, y - 8, 8, 14, 3, '#ff5c5c')
      fillRoundRect(ctx, x + 4, y - 8, 8, 14, 3, '#ff5c5c')
      ctx.fillStyle = '#ff5c5c'
      ctx.beginPath()
      ctx.arc(x - 8, y - 8, 5, Math.PI, 0)
      ctx.arc(x + 8, y - 8, 5, Math.PI, 0)
      ctx.fill()
      return
    }
    fillEllipse(ctx, x, y, 8, 16, '#e8e8e8')
    fillCircle(ctx, x, y - 2, 6, '#f7f7f7')
    fillRoundRect(ctx, x - 4, y - 8, 8, 6, 2, '#7fb0d8')
    fillEllipse(ctx, x, y + 16, 6, 9, '#ff8a3c')
    fillEllipse(ctx, x, y + 12, 8, 5, '#ffb35c')
  }
}
