import { CONFIG } from '../config.js'
import { clamp } from '../utils/math.js'
import { fillRoundRect, fillEllipse, fillCircle } from '../utils/draw.js'

const P = CONFIG.physics

export class Player {
  constructor(x, y, w, h) {
    this.x = x
    this.y = y
    this.w = w
    this.h = h
    this.vx = 0
    this.vy = 0
    this.onGround = false
    this.coyoteTimer = 0
    this.jumpBufferTimer = 0
    this.doubleUsed = false
    this.time = 0
    this.facing = 1
    this.slide = 0
  }

  get centerX() {
    return this.x + this.w / 2
  }

  get centerY() {
    return this.y + this.h / 2
  }

  get bottom() {
    return this.y + this.h
  }

  pressJump() {
    if (this.coyoteTimer > 0 || this.onGround) {
      this.vy = P.jumpV
      this.onGround = false
      this.coyoteTimer = 0
      this.jumpBufferTimer = 0
      this.doubleUsed = false
      this.slide = 1
      return 'jump'
    }
    if (!this.doubleUsed) {
      this.vy = P.doubleJumpV
      this.doubleUsed = true
      this.slide = 1
      return 'double'
    }
    this.jumpBufferTimer = P.jumpBuffer
    return null
  }

  update(dt, groundAt, speed) {
    this.time += dt

    this.vy += P.gravity * dt
    if (this.vy > P.maxFall) this.vy = P.maxFall
    this.vx = speed

    this.x += this.vx * dt
    this.y += this.vy * dt

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt
      if (this.jumpBufferTimer <= 0) this.jumpBufferTimer = 0
      if (this.coyoteTimer > 0 || this.onGround) {
        this.vy = P.jumpV
        this.onGround = false
        this.coyoteTimer = 0
        this.jumpBufferTimer = 0
        this.doubleUsed = false
        this.slide = 1
      }
    }

    const g = groundAt(this.centerX)
    if (g !== null) {
      if (this.bottom >= g && this.vy >= 0) {
        this.y = g - this.h
        this.vy = 0
        this.onGround = true
        this.doubleUsed = false
      } else {
        this.onGround = false
      }
    } else {
      this.onGround = false
    }

    if (this.onGround) {
      this.coyoteTimer = P.coyoteTime
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer -= dt
    }

    if (this.slide > 0) this.slide -= dt * 4
  }

  draw(ctx, theme) {
    const px = this.x + this.w / 2
    const py = this.bottom
    const run = this.onGround ? Math.sin(this.time * 18) : 0
    const lean = clamp(this.vy / 1600, -0.35, 0.45)
    const squash = this.slide > 0 ? 1.12 : this.onGround ? 1 : 0.94

    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(lean * 0.4)
    ctx.scale(1 / squash, squash)

    ctx.fillStyle = '#5a3a1a'
    fillEllipse(ctx, -10 + run * 3, -5, 8, 5, '#5a3a1a')
    fillEllipse(ctx, 10 - run * 3, -5, 8, 5, '#5a3a1a')

    fillRoundRect(ctx, -15, -46, 30, 40, 12, '#8a5a2b')
    fillRoundRect(ctx, -8, -36, 16, 26, 9, '#c9a06b')

    fillCircle(ctx, -2, -58, 5, '#6f4520')
    fillCircle(ctx, 12, -58, 5, '#6f4520')
    fillCircle(ctx, 5, -52, 14, '#8a5a2b')
    fillCircle(ctx, 8, -51, 9, '#c9a06b')
    fillCircle(ctx, 5, -53, 1.9, '#2b1a0e')
    fillCircle(ctx, 12, -53, 1.9, '#2b1a0e')

    ctx.strokeStyle = '#6f4520'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(8, -46, 3, 0.2, Math.PI - 0.2)
    ctx.stroke()

    fillRoundRect(ctx, -23, -44 + run * 2, 8, 20, 4, '#7a4c22')
    fillRoundRect(ctx, 15, -44 - run * 2, 8, 20, 4, '#7a4c22')
    ctx.restore()
  }
}
