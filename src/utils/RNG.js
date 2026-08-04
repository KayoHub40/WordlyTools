function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class RNG {
  constructor(seed) {
    this.seed = seed >>> 0
    this._rand = mulberry32(this.seed)
  }

  next() {
    return this._rand()
  }

  range(min, max) {
    return min + (max - min) * this._rand()
  }

  int(min, max) {
    return Math.floor(this.range(min, max + 1))
  }

  chance(p) {
    return this._rand() < p
  }

  pick(arr) {
    return arr[Math.floor(this._rand() * arr.length)]
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this._rand() * (i + 1))
      const tmp = arr[i]
      arr[i] = arr[j]
      arr[j] = tmp
    }
    return arr
  }
}
