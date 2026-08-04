const KEY = 'banana-quest-v1'
const MAX_LEVEL = 500

export class Storage {
  constructor() {
    this.data = this._load()
  }

  _defaults() {
    return {
      unlocked: 1,
      stars: {},
      best: {},
      wallet: 0,
      settings: { sound: true, music: true }
    }
  }

  _load() {
    const def = this._defaults()
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return def
      const parsed = JSON.parse(raw)
      return {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) }
      }
    } catch {
      return def
    }
  }

  _save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data))
    } catch {
      /* storage unavailable */
    }
  }

  isUnlocked(n) {
    return n >= 1 && n <= this.data.unlocked
  }

  unlockedCount() {
    return Math.min(this.data.unlocked, MAX_LEVEL)
  }

  getStars(n) {
    return this.data.stars[n] || 0
  }

  getBest(n) {
    return this.data.best[n] || 0
  }

  getWallet() {
    return this.data.wallet
  }

  totalStars() {
    let sum = 0
    for (const k in this.data.stars) sum += this.data.stars[k]
    return sum
  }

  recordComplete(n, stars, bananas, score) {
    const d = this.data
    d.stars[n] = Math.max(d.stars[n] || 0, stars)
    d.best[n] = Math.max(d.best[n] || 0, score)
    d.wallet += bananas
    d.unlocked = Math.max(d.unlocked, Math.min(n + 1, MAX_LEVEL))
    this._save()
  }

  setSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch }
    this._save()
  }

  reset() {
    localStorage.removeItem(KEY)
    this.data = this._load()
  }
}
