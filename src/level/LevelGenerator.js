import { RNG } from '../utils/RNG.js'
import { clamp, lerp } from '../utils/math.js'
import { biomeForLevel } from '../config.js'

export class LevelGenerator {
  constructor(config) {
    this.config = config
  }

  generate(levelNumber) {
    const c = this.config
    const rng = new RNG(levelNumber * 7919 + 13)
    const t = clamp((levelNumber - 1) / 499, 0, 1)
    const speed = lerp(c.player.speedMin, c.player.speedMax, t)
    const airTime = (2 * Math.abs(c.physics.jumpV)) / c.physics.gravity
    const jumpDist = speed * airTime
    const maxGap = clamp(jumpDist * 0.62, 90, 260)
    const groundY = c.world.groundY

    const length = Math.min(
      c.level.baseLength + levelNumber * c.level.lengthPerLevel,
      c.level.maxLength
    )
    const endX = length - c.level.endSafe

    const groundSegments = []
    const obstacles = []
    const bananas = []
    const powerups = []

    const addGround = (x0, x1) => {
      if (x1 - x0 > 10) groundSegments.push({ x0, x1 })
    }
    const addBanana = (x, y) => {
      if (y > groundY - 20) return
      bananas.push({ x, y, r: c.bananas.radius, type: 'banana', taken: false })
    }
    const jumpV = -Math.abs(c.physics.jumpV)
    const totalT = airTime * 0.9
    const addJumpArc = (startX, count) => {
      for (let i = 0; i < count; i++) {
        const f = count === 1 ? 0.5 : i / (count - 1)
        const t = f * totalT
        const bx = startX + speed * t
        const by = groundY + jumpV * t + 0.5 * c.physics.gravity * t * t - 32
        addBanana(bx, by)
      }
    }

    const unlocked = (lvl) => levelNumber >= lvl

    const patterns = ['flat', 'single']
    if (unlocked(c.unlock.holes)) patterns.push('hole')
    if (unlocked(c.unlock.bees)) patterns.push('bee')
    if (unlocked(c.unlock.tall)) patterns.push('tall')
    if (unlocked(c.unlock.spikes)) patterns.push('spikes')
    if (unlocked(c.unlock.doubleHazards)) patterns.push('double')
    if (unlocked(c.unlock.beeObstacle)) patterns.push('beeObstacle')
    if (unlocked(c.unlock.holeSpikes)) patterns.push('holeSpikes')
    if (unlocked(c.unlock.tripleHazards)) patterns.push('triple')
    if (unlocked(c.unlock.beeSwarm)) patterns.push('beeSwarm')

    const weights = {
      flat: lerp(0.55, 0.28, t),
      single: lerp(0.55, 0.4, t),
      hole: lerp(0.2, 0.5, t),
      spikes: lerp(0, 0.32, t),
      bee: lerp(0, 0.34, t),
      tall: lerp(0, 0.3, t),
      double: lerp(0, 0.34, t),
      triple: lerp(0, 0.24, t),
      beeObstacle: lerp(0, 0.24, t),
      holeSpikes: lerp(0, 0.22, t),
      beeSwarm: lerp(0, 0.16, t)
    }

    const landingZone = () => Math.max(speed * 0.3, 110)
    const space = () => jumpDist + 40

    let solidStart = 0
    let x = c.level.startSafe
    let lastWasGap = false
    let powerupCooldown = 0
    let hazardCount = 0

    const finishBuffer = 420
    while (x < endX - finishBuffer) {
      if (powerupCooldown > 0) powerupCooldown--

      let choice
      if (lastWasGap) {
        choice = rng.chance(0.5) ? 'flat' : 'single'
        lastWasGap = false
      } else {
        choice = this._pickPattern(rng, patterns, weights)
      }

      switch (choice) {
        case 'flat': {
          const len = rng.range(200, 480) * (0.8 + t * 0.4)
          x += len
          if (powerupCooldown <= 0 && rng.chance(0.16)) {
            powerups.push({
              type: this._pickPower(rng),
              x: x - len / 2,
              y: groundY - 62
            })
            powerupCooldown = 3
          }
          break
        }

        case 'single': {
          const o = this._makeGround(this._groundKind(rng, levelNumber), x, groundY, rng)
          obstacles.push(o)
          addJumpArc(x - 30, rng.int(3, 4))
          x += o.w + space()
          hazardCount++
          break
        }

        case 'double': {
          const gap = space()
          const o1 = this._makeGround(this._groundKind(rng, levelNumber, true), x, groundY, rng)
          const o2 = this._makeGround(this._groundKind(rng, levelNumber), x + o1.w + gap, groundY, rng)
          obstacles.push(o1, o2)
          addJumpArc(x - 30, 3)
          addJumpArc(x + o1.w + gap - 30, 3)
          x += o1.w + gap + o2.w + space()
          hazardCount++
          break
        }

        case 'triple': {
          const gap = space()
          for (let k = 0; k < 3; k++) {
            const o = this._makeGround(this._groundKind(rng, levelNumber), x, groundY, rng)
            obstacles.push(o)
            addJumpArc(x - 20, 3)
            x += o.w + gap
          }
          x += space()
          hazardCount++
          break
        }

        case 'hole': {
          addGround(solidStart, x)
          const w = rng.range(maxGap * 0.45, maxGap)
          const x0 = x
          x += w
          addJumpArc(x0, 3)
          solidStart = x
          x += space()
          lastWasGap = true
          hazardCount++
          break
        }

        case 'holeSpikes': {
          addGround(solidStart, x)
          const w = rng.range(maxGap * 0.5, maxGap)
          const spikeW = Math.min(w * 0.7, 120)
          obstacles.push({
            type: 'spikes',
            x: x + (w - spikeW) / 2,
            y: groundY + 30,
            w: spikeW,
            h: 26
          })
          x += w
          solidStart = x
          x += space()
          lastWasGap = true
          hazardCount++
          break
        }

        case 'tall': {
          x += speed * 0.3
          const o = { type: 'tall', x, y: groundY - 180, w: 40, h: 180 }
          obstacles.push(o)
          for (let k = 0; k < 3; k++) {
            addBanana(x + 20 + k * 14, groundY - 210 - (k % 2) * 24)
          }
          x += 40 + Math.max(landingZone(), speed * 1.15)
          hazardCount++
          break
        }

        case 'bee': {
          x += speed * 0.18
          obstacles.push(this._makeBee(x, groundY, rng))
          addJumpArc(x - 40, 3)
          x += space()
          hazardCount++
          break
        }

        case 'beeObstacle': {
          const o = this._makeGround(this._groundKind(rng, levelNumber), x, groundY, rng)
          obstacles.push(o)
          const beeX = x + o.w + space()
          obstacles.push(this._makeBee(beeX, groundY, rng, 30, 50))
          addJumpArc(x - 30, 3)
          x = beeX + 42 + space()
          hazardCount++
          break
        }

        case 'beeSwarm': {
          x += speed * 0.18
          const n = rng.int(2, 3)
          for (let k = 0; k < n; k++) {
            obstacles.push(this._makeBee(x + k * space(), groundY, rng, 40, 40))
          }
          x += (n - 1) * space() + 42 + space()
          hazardCount++
          break
        }
      }
    }

    addGround(solidStart, length)

    const finalStart = Math.min(x, endX - 160)
    for (let k = 0; k < 4; k++) {
      addBanana(finalStart + 40 + k * 50, groundY - 60 - (k % 2) * 30)
    }

    for (let i = bananas.length - 1; i >= 0; i--) {
      const b = bananas[i]
      let overlaps = false
      for (const o of obstacles) {
        if (o.type === 'bee') continue
        if (b.x > o.x - 8 && b.x < o.x + o.w + 8 && b.y > o.y - 8 && b.y < o.y + o.h + 8) {
          overlaps = true
          break
        }
      }
      if (overlaps) bananas.splice(i, 1)
    }

    return {
      levelNumber,
      biome: biomeForLevel(levelNumber),
      length,
      speed,
      endX,
      groundY,
      groundSegments,
      obstacles,
      bananas,
      powerups,
      hazardCount,
      totalBananas: bananas.length
    }
  }

  _makeBee(x, groundY, rng, amp, vx) {
    const hov = rng.range(40, 75)
    return {
      type: 'bee',
      x,
      y: groundY - hov - 30,
      w: 42,
      h: 34,
      amp: amp === undefined ? rng.range(25, 50) : amp,
      vx: vx === undefined ? rng.range(40, 70) : vx
    }
  }

  _pickPattern(rng, patterns, weights) {
    const avail = patterns
      .map((p) => ({ p, w: weights[p] }))
      .filter((e) => e.w > 0)
    let total = 0
    for (const e of avail) total += e.w
    let roll = rng.next() * total
    for (const e of avail) {
      roll -= e.w
      if (roll <= 0) return e.p
    }
    return 'flat'
  }

  _groundKind(rng, levelNumber, lowOnly = false) {
    if (levelNumber < 12) return 'stump'
    const roll = rng.next()
    if (lowOnly) return roll < 0.7 ? 'stump' : 'rock'
    if (roll < 0.35) return 'stump'
    if (roll < 0.6) return 'rock'
    if (roll < 0.85) return 'log'
    return 'stump'
  }

  _makeGround(kind, x, groundY, rng) {
    switch (kind) {
      case 'rock':
        return { type: 'rock', x, y: groundY - 46, w: 56, h: 46 }
      case 'log':
        return { type: 'log', x, y: groundY - 50, w: 78, h: 50 }
      default:
        return { type: 'stump', x, y: groundY - 38, w: 42, h: 38 }
    }
  }

  _pickPower(rng) {
    const roll = rng.next()
    if (roll < 0.4) return 'shield'
    if (roll < 0.75) return 'magnet'
    return 'rocket'
  }
}
