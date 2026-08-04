const KEY_CODES = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute'
}

export class Input {
  constructor(target = window) {
    this._down = new Set()
    this._pressed = new Set()
    this._bind(target)
  }

  _bind(target) {
    this._onKeyDown = (e) => {
      const action = KEY_CODES[e.code]
      if (action) {
        e.preventDefault()
        if (!this._down.has(action)) {
          this._pressed.add(action)
        }
        this._down.add(action)
      }
    }
    this._onKeyUp = (e) => {
      const action = KEY_CODES[e.code]
      if (action) {
        this._down.delete(action)
      }
    }
    target.addEventListener('keydown', this._onKeyDown)
    target.addEventListener('keyup', this._onKeyUp)
  }

  bindJumpSurface(el) {
    let active = false
    const fire = (e) => {
      if (e.cancelable) e.preventDefault()
      if (!active) {
        active = true
        this._pressed.add('jump')
      }
    }
    const release = () => {
      active = false
    }
    el.addEventListener('pointerdown', fire)
    el.addEventListener('pointerup', release)
    el.addEventListener('pointercancel', release)
    el.addEventListener('pointerleave', release)
  }

  wasPressed(action) {
    return this._pressed.has(action)
  }

  consume(action) {
    const hit = this._pressed.delete(action)
    return hit
  }

  clear() {
    this._pressed.clear()
  }
}
