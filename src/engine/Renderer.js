import { THEMES } from '../config.js'
import { hash01 } from '../utils/math.js'

const SEED_CLOUD = 7
const SEED_FAR = 13
const SEED_MID = 29
const SEED_NEAR = 41

export class Renderer {
  constructor(canvas, config) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.config = config
    this.theme = THEMES.jungle
    this._resize = this._resize.bind(this)
    this._resize()
    window.addEventListener('resize', this._resize)
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = this.config.world.width
    const h = this.config.world.height
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  render(game, alpha) {
    const ctx = this.ctx
    this.theme = game ? game.theme : THEMES.jungle
    const camX = game ? game.camera.x : 0
    const W = this.config.world.width
    const H = this.config.world.height

    this.drawSky(ctx, W, H)
    this.drawLayer(ctx, camX, 0.12, 300, SEED_CLOUD, (c, i, x) => this.drawCloud(c, i, x))
    this.drawLayer(ctx, camX, 0.2, 430, SEED_FAR, (c, i, x) => this.drawFarFeature(c, i, x))
    this.drawLayer(ctx, camX, 0.45, 260, SEED_MID, (c, i, x) => this.drawMidFeature(c, i, x))
    this.drawPit(ctx, H)
    this.drawLayer(ctx, camX, 0.7, 190, SEED_NEAR, (c, i, x) => this.drawNearFeature(c, i, x))

    if (game) {
      game.draw(ctx, alpha)
    }
  }

  drawLayer(ctx, camX, factor, spacing, seed, fn) {
    const start = Math.floor((camX * factor) / spacing) - 1
    const count = Math.ceil(this.config.world.width / spacing) + 3
    for (let i = start; i < start + count; i++) {
      const x = i * spacing - camX * factor
      fn(ctx, i, x, seed)
    }
  }

  drawSky(ctx, W, H) {
    const t = this.theme
    const grad = ctx.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, t.skyTop)
    grad.addColorStop(1, t.skyBottom)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = t.sun
    ctx.beginPath()
    ctx.arc(W - 120, 92, 42, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 0.35
    ctx.beginPath()
    ctx.arc(W - 120, 92, 62, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }

  drawCloud(ctx, i, x) {
    const t = this.theme
    const r = hash01(i, SEED_CLOUD)
    const y = 50 + r * 130
    const s = 0.7 + hash01(i * 3, SEED_CLOUD) * 0.7
    ctx.fillStyle = t.cloud
    ctx.beginPath()
    ctx.ellipse(x + 40 * s, y, 42 * s, 22 * s, 0, 0, Math.PI * 2)
    ctx.ellipse(x + 10 * s, y - 16 * s, 28 * s, 20 * s, 0, 0, Math.PI * 2)
    ctx.ellipse(x - 30 * s, y + 2 * s, 26 * s, 16 * s, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  drawFarFeature(ctx, i, x) {
    const t = this.theme
    const r = hash01(i, SEED_FAR)
    const baseY = this.config.world.groundY + 6
    ctx.globalAlpha = t.farAlpha
    ctx.fillStyle = t.far
    ctx.beginPath()
    const h = 120 + r * 160
    ctx.ellipse(x, baseY, 220, h, 0, Math.PI, 0)
    ctx.fill()
    if (hash01(i * 5, SEED_FAR) > 0.5) {
      const peak = 60 + hash01(i * 7, SEED_FAR) * 120
      ctx.beginPath()
      ctx.ellipse(x + 210, baseY, 150, peak, 0, Math.PI, 0)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  drawMidFeature(ctx, i, x) {
    const t = this.theme
    const r = hash01(i, SEED_MID)
    const baseY = this.config.world.groundY + 4
    const w = 90 + r * 60
    const h = 90 + hash01(i * 2, SEED_MID) * 120
    ctx.fillStyle = t.mid
    ctx.beginPath()
    ctx.ellipse(x, baseY, w, h, 0, Math.PI, 0)
    ctx.fill()
    ctx.fillStyle = 'rgba(0,0,0,0.18)'
    ctx.beginPath()
    ctx.ellipse(x + w * 0.25, baseY, w * 0.55, h * 0.5, 0, Math.PI, 0)
    ctx.fill()
  }

  drawNearFeature(ctx, i, x) {
    const t = this.theme
    const r = hash01(i, SEED_NEAR)
    const gy = this.config.world.groundY
    if (r < 0.35) {
      const h = 18 + r * 30
      ctx.fillStyle = t.near
      ctx.beginPath()
      ctx.ellipse(x, gy + 2, 16 + r * 18, h, 0, 0, Math.PI * 2)
      ctx.fill()
    } else if (r < 0.5) {
      ctx.fillStyle = t.grass
      for (let k = 0; k < 3; k++) {
        const gx = x + k * 14
        ctx.beginPath()
        ctx.moveTo(gx, gy + 2)
        ctx.lineTo(gx - 4, gy - 12)
        ctx.lineTo(gx + 4, gy - 12)
        ctx.fill()
      }
    }
  }

  drawPit(ctx, H) {
    const t = this.theme
    const gy = this.config.world.groundY
    const grad = ctx.createLinearGradient(0, gy, 0, H)
    grad.addColorStop(0, t.pit)
    grad.addColorStop(1, '#000000')
    ctx.fillStyle = grad
    ctx.fillRect(0, gy, this.config.world.width, H - gy)
  }

  drawTitleBackground(ctx) {
    this.render(null, 0)
  }
}
