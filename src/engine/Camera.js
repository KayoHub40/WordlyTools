import { lerp } from '../utils/math.js'

export class Camera {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.x = 0
    this.y = 0
  }

  follow(targetX, lookAhead = 90, smoothing = 0.12) {
    const desired = targetX - this.width * 0.38 + lookAhead
    this.x = lerp(this.x, desired, smoothing)
  }

  snap(targetX, lookAhead = 90) {
    this.x = targetX - this.width * 0.38 + lookAhead
  }

  begin(ctx) {
    ctx.save()
    ctx.translate(-Math.round(this.x), -Math.round(this.y))
  }

  end(ctx) {
    ctx.restore()
  }
}
