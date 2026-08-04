import { fillCircle, fillEllipse } from '../utils/draw.js'

export class Particle {
  constructor(opts) {
    this.x = opts.x
    this.y = opts.y
    this.vx = opts.vx || 0
    this.vy = opts.vy || 0
    this.gravity = opts.gravity || 0
    this.life = opts.life || 0.5
    this.maxLife = this.life
    this.size = opts.size || 4
    this.color = opts.color || '#ffffff'
    this.shape = opts.shape || 'circle'
  }

  update(dt) {
    this.life -= dt
    this.vy += this.gravity * dt
    this.x += this.vx * dt
    this.y += this.vy * dt
  }

  get alive() {
    return this.life > 0
  }

  draw(ctx) {
    const a = Math.max(0, this.life / this.maxLife)
    ctx.globalAlpha = a
    if (this.shape === 'rect') {
      ctx.fillStyle = this.color
      ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size)
    } else if (this.shape === 'spark') {
      fillEllipse(ctx, this.x, this.y, this.size * a, this.size * a * 2.2, this.color)
    } else {
      fillCircle(ctx, this.x, this.y, this.size * a, this.color)
    }
    ctx.globalAlpha = 1
  }
}
