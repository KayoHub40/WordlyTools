import { CONFIG, THEMES } from '../config.js'
import { Player } from '../entities/Player.js'
import { Obstacle } from '../entities/Obstacle.js'
import { Collectible } from '../entities/Collectible.js'
import { PowerUp } from '../entities/PowerUp.js'
import { Particle } from '../entities/Particle.js'
import { overlap, dist, clamp } from '../utils/math.js'

const DEBRIS_COLORS = {
  stump: '#8a5a2b',
  rock: '#9aa0a8',
  log: '#7a4c22',
  tall: '#5f3f1f',
  bee: '#f5a623',
  spikes: '#cfd6dd'
}

export class Game {
  constructor({ data, input, audio, storage, camera, events }) {
    this.data = data
    this.input = input
    this.audio = audio
    this.storage = storage
    this.camera = camera
    this.events = events
    this.theme = THEMES[data.biome]

    this.paused = false
    this.state = 'running'
    this.elapsed = 0
    this.distance = 0
    this.bananasCollected = 0
    this.score = 0

    this.powerTimers = { rocket: 0, shield: 0, magnet: 0 }
    this._dustTimer = 0

    const gy = data.groundY
    this.player = new Player(120, gy - CONFIG.player.height, CONFIG.player.width, CONFIG.player.height)
    this.obstacles = data.obstacles.map((o) => new Obstacle(o))
    for (const o of this.obstacles) o.setBase()
    this.collectibles = data.bananas.map((b) => new Collectible(b))
    this.powerups = data.powerups.map((p) => new PowerUp(p))
    this.particles = []

    this.groundAt = this._groundAt.bind(this)
    this.camera.snap(this.player.x, 90)
    this.audio.startMusic()
  }

  _groundAt(x) {
    const segs = this.data.groundSegments
    for (let i = 0; i < segs.length; i++) {
      if (x >= segs[i].x0 && x <= segs[i].x1) return this.data.groundY
    }
    return null
  }

  update(dt) {
    if (this.paused || this.state !== 'running') return
    this.elapsed += dt
    const p = this.player

    if (this.powerTimers.rocket > 0) {
      this.powerTimers.rocket -= dt
      p.vy = CONFIG.rocket.upwardV
      if (this.powerTimers.rocket <= 0) this.powerTimers.rocket = 0
    }
    if (this.powerTimers.shield > 0) this.powerTimers.shield -= dt
    if (this.powerTimers.magnet > 0) this.powerTimers.magnet -= dt

    if (this.input.wasPressed('jump')) {
      const kind = p.pressJump()
      if (kind === 'jump') this.audio.jump()
      else if (kind === 'double') this.audio.doubleJump()
      this._spawnDust(4, '#d8c9a8')
    }
    this.input.consume('jump')

    p.update(dt, this.groundAt, this.data.speed)
    if (p.y < -140) p.y = -140

    if (p.onGround && this.state === 'running') {
      this._dustTimer -= dt
      if (this._dustTimer <= 0) {
        this._dustTimer = 0.09
        this._spawnDust(1, 'rgba(216,201,168,0.7)', -40, -2)
      }
    }

    for (const o of this.obstacles) o.update(dt)

    if (this.powerTimers.magnet > 0) this._applyMagnet(dt)

    this._handlePickups()
    this._handleHazards()
    if (this.state !== 'running') return

    const ground = this._groundAt(p.centerX)
    if (ground !== null && p.y > ground + 320) {
      this._die()
      return
    }
    if (p.y > CONFIG.world.height + 240) {
      this._die()
      return
    }
    if (p.x >= this.data.endX) {
      this._win()
      return
    }

    this.distance = Math.max(this.distance, p.x)
    this.score = this._computeScore()

    this.camera.follow(p.centerX + p.w, 90)

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt)
      if (!this.particles[i].alive) this.particles.splice(i, 1)
    }

    this.events.onProgress(clamp(p.x / this.data.endX, 0, 1))
    this.events.onScore(this.score)
    this.events.onBananas(this.bananasCollected, this.data.totalBananas)
  }

  _playerBox() {
    const p = this.player
    return { x: p.x + 5, y: p.y + 6, w: p.w - 10, h: p.h - 10 }
  }

  _handlePickups() {
    const pb = this._playerBox()
    for (const c of this.collectibles) {
      if (c.taken) continue
      if (overlap(pb.x, pb.y, pb.w, pb.h, c.x - c.r, c.y - c.r, c.r * 2, c.r * 2)) {
        c.taken = true
        this.bananasCollected++
        this.audio.banana()
        this._spawnSparkle(c.x, c.y, '#ffd23f')
      }
    }
    for (const pu of this.powerups) {
      if (pu.taken) continue
      if (overlap(pb.x, pb.y, pb.w, pb.h, pu.x - 18, pu.y - 18, 36, 36)) {
        pu.taken = true
        this._applyPower(pu.type)
      }
    }
  }

  _handleHazards() {
    const pb = this._playerBox()
    for (const o of this.obstacles) {
      if (!o.alive) continue
      if (!overlap(pb.x, pb.y, pb.w, pb.h, o.x, o.y, o.w, o.h)) continue
      if (this.powerTimers.rocket > 0 || this.powerTimers.shield > 0) {
        o.alive = false
        this.audio.smash()
        this._spawnDebris(o)
        if (this.powerTimers.shield > 0) this.powerTimers.shield = 0
      } else {
        this._die()
        return
      }
    }
  }

  _applyPower(type) {
    if (type === 'rocket') {
      this.powerTimers.rocket = CONFIG.rocket.duration
      this.audio.rocket()
    } else if (type === 'shield') {
      this.powerTimers.shield = CONFIG.powers.shieldDuration
      this.audio.shield()
    } else {
      this.powerTimers.magnet = CONFIG.powers.magnetDuration
      this.audio.magnet()
    }
    this.events.onPower(type, this.powerTimers[type])
  }

  _applyMagnet(dt) {
    const p = this.player
    const cx = p.centerX
    const cy = p.centerY
    const radius = CONFIG.powers.magnetRadius
    for (const c of this.collectibles) {
      if (c.taken) continue
      const d = dist(c.x, c.y, cx, cy)
      if (d < radius && d > 1) {
        const pull = (1 - d / radius) * 900 * dt
        c.x += ((cx - c.x) / d) * pull
        c.y += ((cy - c.y) / d) * pull
      }
    }
  }

  _computeScore() {
    return (
      this.bananasCollected * CONFIG.scoring.banana +
      Math.floor(this.distance / CONFIG.scoring.distancePerPoint)
    )
  }

  _die() {
    if (this.state !== 'running') return
    this.state = 'lost'
    this.audio.hurt()
    this._spawnBurst(this.player.centerX, this.player.centerY, 26, '#ff6b5c')
    this.events.onDeath({
      level: this.data.levelNumber,
      score: this._computeScore(),
      bananas: this.bananasCollected,
      distance: Math.floor(this.distance)
    })
  }

  _win() {
    if (this.state !== 'running') return
    this.state = 'won'
    const prevBest = this.storage.getBest(this.data.levelNumber)
    const timeBonus = Math.max(
      0,
      Math.round((60 - this.elapsed) * CONFIG.scoring.timeBonusPerSecond)
    )
    const finalScore = this._computeScore() + timeBonus
    const frac =
      this.data.totalBananas > 0 ? this.bananasCollected / this.data.totalBananas : 0
    let stars = 1
    if (frac >= CONFIG.stars.s2) stars = 2
    if (frac >= CONFIG.stars.s3) stars = 3
    this.storage.recordComplete(this.data.levelNumber, stars, this.bananasCollected, finalScore)
    this.audio.win()
    this._confetti()
    this.events.onWin({
      level: this.data.levelNumber,
      stars,
      bananas: this.bananasCollected,
      total: this.data.totalBananas,
      score: finalScore,
      time: this.elapsed,
      newBest: finalScore > prevBest
    })
  }

  togglePause() {
    if (this.state !== 'running') return false
    this.paused = !this.paused
    this.events.onPauseChange(this.paused)
    return this.paused
  }

  _spawnDust(n, color, vx = 0, vy = -30) {
    const p = this.player
    for (let i = 0; i < n; i++) {
      this.particles.push(
        new Particle({
          x: p.x + Math.random() * p.w,
          y: p.bottom - 2,
          vx: (Math.random() - 0.3) * 90 + vx,
          vy: (Math.random() - 0.2) * 60 + vy,
          gravity: -40,
          life: 0.35 + Math.random() * 0.2,
          size: 3 + Math.random() * 3,
          color,
          shape: 'circle'
        })
      )
    }
  }

  _spawnSparkle(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      this.particles.push(
        new Particle({
          x,
          y,
          vx: Math.cos(a) * 120,
          vy: Math.sin(a) * 120,
          life: 0.4,
          size: 5,
          color
        })
      )
    }
  }

  _spawnDebris(o) {
    const col = DEBRIS_COLORS[o.type] || '#ffffff'
    for (let i = 0; i < 12; i++) {
      this.particles.push(
        new Particle({
          x: o.x + o.w / 2,
          y: o.y + o.h / 2,
          vx: (Math.random() - 0.5) * 280,
          vy: -Math.random() * 260,
          gravity: 900,
          life: 0.6,
          size: 6,
          color: col,
          shape: 'rect'
        })
      )
    }
  }

  _spawnBurst(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      this.particles.push(
        new Particle({
          x,
          y,
          vx: Math.cos(a) * 200,
          vy: Math.sin(a) * 200,
          gravity: 600,
          life: 0.5,
          size: 5,
          color
        })
      )
    }
  }

  _confetti() {
    const cx = this.data.endX
    const colors = ['#ffd23f', '#ff6b5c', '#58c432', '#7fe0ff']
    for (let i = 0; i < 60; i++) {
      this.particles.push(
        new Particle({
          x: cx,
          y: this.data.groundY - Math.random() * 220,
          vx: (Math.random() - 0.5) * 320,
          vy: -Math.random() * 340,
          gravity: 500,
          life: 1.2 + Math.random(),
          size: 5 + Math.random() * 4,
          color: colors[i % 4],
          shape: 'rect'
        })
      )
    }
  }

  draw(ctx) {
    const data = this.data
    this.camera.begin(ctx)
    this._drawGround(ctx)
    this._drawFinish(ctx)
    for (const c of this.collectibles) if (!c.taken) c.draw(ctx, this.elapsed)
    for (const pu of this.powerups) if (!pu.taken) pu.draw(ctx, this.elapsed)
    for (const o of this.obstacles) if (o.alive) o.draw(ctx, this.theme, this.elapsed)
    this._drawPowerFx(ctx)
    this.player.draw(ctx, this.theme)
    for (const par of this.particles) par.draw(ctx)
    this.camera.end(ctx)
  }

  _drawGround(ctx) {
    const t = this.theme
    const gy = this.data.groundY
    const bottom = CONFIG.world.height
    for (const s of this.data.groundSegments) {
      if (s.x1 < this.camera.x - 40 || s.x0 > this.camera.x + CONFIG.world.width + 40) continue
      const grad = ctx.createLinearGradient(0, gy, 0, gy + 100)
      grad.addColorStop(0, t.groundA)
      grad.addColorStop(1, t.groundB)
      ctx.fillStyle = grad
      ctx.fillRect(s.x0, gy, s.x1 - s.x0, bottom - gy)
      ctx.fillStyle = t.grass
      ctx.fillRect(s.x0, gy, s.x1 - s.x0, 8)
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      const step = 46
      const count = Math.floor((s.x1 - s.x0) / step)
      for (let i = 0; i < count; i++) {
        const gx = s.x0 + i * step + ((s.x0 * 7 + i * 13) % step)
        ctx.beginPath()
        ctx.moveTo(gx, gy + 8)
        ctx.lineTo(gx - 3, gy)
        ctx.lineTo(gx + 3, gy)
        ctx.closePath()
        ctx.fill()
      }
    }
  }

  _drawFinish(ctx) {
    const x = this.data.endX
    const gy = this.data.groundY
    ctx.fillStyle = '#e8e8e8'
    ctx.fillRect(x, gy - 72, 5, 72)
    ctx.fillStyle = this.theme.accent
    ctx.beginPath()
    ctx.moveTo(x + 5, gy - 72)
    ctx.lineTo(x + 40, gy - 61)
    ctx.lineTo(x + 5, gy - 50)
    ctx.closePath()
    ctx.fill()
  }

  _drawPowerFx(ctx) {
    const p = this.player
    if (this.powerTimers.rocket > 0) {
      const fl = Math.sin(this.elapsed * 42) * 4
      ctx.save()
      ctx.globalAlpha = 0.85
      ctx.fillStyle = '#ff8a3c'
      ctx.beginPath()
      ctx.moveTo(p.centerX - 9, p.bottom)
      ctx.lineTo(p.centerX, p.bottom + 24 + fl)
      ctx.lineTo(p.centerX + 9, p.bottom)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#ffd23f'
      ctx.beginPath()
      ctx.moveTo(p.centerX - 4, p.bottom)
      ctx.lineTo(p.centerX, p.bottom + 13 + fl * 0.6)
      ctx.lineTo(p.centerX + 4, p.bottom)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
    if (this.powerTimers.shield > 0) {
      const a = 0.5 + Math.sin(this.elapsed * 8) * 0.15
      ctx.strokeStyle = `rgba(127,224,255,${a})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(p.centerX, p.centerY, 36, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(127,224,255,0.08)'
      ctx.fill()
    }
  }
}
