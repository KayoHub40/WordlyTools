const PAGE_SIZE = 50
const MAX_LEVEL = 500

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined && text !== null) node.textContent = text
  return node
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild)
}

export class UIManager {
  constructor({ root, storage, audio, onPlay, onPauseToggle, onBack }) {
    this.root = root
    this.storage = storage
    this.audio = audio
    this.onPlay = onPlay
    this.onPauseToggle = onPauseToggle
    this.onBack = onBack

    this.page = 0
    this.currentLevel = storage.isUnlocked(1) ? 1 : 1
    this._hud = null
    this._pausedOverlay = null
    this._toastEl = null
  }

  _btn(label, handler, cls = '') {
    const b = el('button', `btn ${cls}`.trim(), label)
    b.addEventListener('click', (e) => {
      e.preventDefault()
      this.audio.ensure()
      this.audio.click()
      handler()
    })
    return b
  }

  _clear() {
    clear(this.root)
    this._hud = null
    this._pausedOverlay = null
  }

  showMenu() {
    this._clear()
    const screen = el('div', 'screen')
    const title = el('h1', 'title', 'BANANA QUEST')
    const sub = el('p', 'subtitle', '500 levels  •  run  •  jump  •  collect')
    const btns = el('div', 'menu-buttons')

    const progress = el(
      'p',
      'subtitle',
      `Levels unlocked: ${this.storage.unlockedCount()}/500  •  Stars: ${this.storage.totalStars()}/1500`
    )

    btns.appendChild(this._btn(`Play — Level ${this.currentLevel}`, () => this.onPlay(this.currentLevel)))
    btns.appendChild(this._btn('Level Select', () => this.showLevelSelect()))
    btns.appendChild(this._btn('How to Play', () => this.showHelp()))
    btns.appendChild(
      this._btn(`Sound: ${this.audio.sound ? 'On' : 'Off'}`, () => this._toggleSound(), 'ghost')
    )
    btns.appendChild(this._btn('Reset Progress', () => this._confirmReset(), 'ghost danger'))

    screen.append(title, sub, progress, btns)
    this.root.appendChild(screen)
  }

  showHelp() {
    this._clear()
    const screen = el('div', 'screen')
    const panel = el('div', 'panel')
    panel.appendChild(el('h2', 'title', 'How to Play'))

    const list = el('ul', 'help-list')
    const rows = [
      ['Your ape auto-runs. Reach the flag at the end of every level.'],
      ['<span class="kbd">Space</span> / <span class="kbd">W</span> / <span class="kbd">Tap</span> — jump'],
      ['Press again in mid-air for a double jump (needed for tall trees).'],
      ['Collect bananas to raise your score and star rating.'],
      ['Avoid stumps, rocks, logs, spikes, bees and holes — one hit ends the run.'],
      ['Grab power-ups: <span class="powerup-tag shield">SHIELD</span> absorbs one hit, <span class="powerup-tag magnet">MAGNET</span> pulls bananas, <span class="powerup-tag rocket">ROCKET</span> flies up and smashes everything.'],
      ['Finish with 80%+ bananas for 3 stars. New stars unlock higher levels.'],
      ['<span class="kbd">P</span> / <span class="kbd">Esc</span> pause, <span class="kbd">M</span> mute.']
    ]
    for (const html of rows) {
      const li = el('li')
      li.innerHTML = html
      list.appendChild(li)
    }
    panel.appendChild(list)
    panel.appendChild(el('div', 'overlay-buttons', ''))
    panel.lastChild.appendChild(this._btn('Back', () => this.showMenu(), 'ghost'))
    screen.appendChild(panel)
    this.root.appendChild(screen)
  }

  showLevelSelect() {
    this._clear()
    const screen = el('div', 'screen')
    screen.appendChild(el('h2', 'title', 'Level Select'))

    const panel = el('div', 'panel')
    const grid = el('div', 'level-grid')
    const pager = el('div', 'pager')
    const prev = this._btn('‹ Prev', () => this._page(-1), 'ghost small')
    const info = el('span', 'page-info')
    const next = this._btn('Next ›', () => this._page(1), 'ghost small')
    pager.append(prev, info, next)
    panel.append(grid, pager)

    const jumpRow = el('div', 'pager')
    const input = el('input', 'jump-input')
    input.type = 'number'
    input.min = '1'
    input.max = String(MAX_LEVEL)
    input.placeholder = '#'
    const go = this._btn('Go', () => this._jumpTo(input), 'ghost small')
    jumpRow.append(input, go)

    const backRow = el('div', 'pager')
    backRow.appendChild(this._btn('Back to Menu', () => this.showMenu(), 'ghost'))

    screen.append(panel, jumpRow, backRow)
    this.root.appendChild(screen)
    this._renderGrid(grid, info)
  }

  _page(delta) {
    const maxPage = Math.ceil(MAX_LEVEL / PAGE_SIZE) - 1
    this.page = Math.max(0, Math.min(maxPage, this.page + delta))
    const grid = this.root.querySelector('.level-grid')
    const info = this.root.querySelector('.page-info')
    this._renderGrid(grid, info)
  }

  _jumpTo(input) {
    const n = parseInt(input.value, 10)
    if (Number.isNaN(n) || n < 1 || n > MAX_LEVEL) return
    this.page = Math.floor((n - 1) / PAGE_SIZE)
    const grid = this.root.querySelector('.level-grid')
    const info = this.root.querySelector('.page-info')
    this._renderGrid(grid, info)
    const cell = grid.querySelector(`[data-level="${n}"]`)
    if (cell) cell.scrollIntoView({ block: 'center' })
  }

  _renderGrid(grid, info) {
    clear(grid)
    const start = this.page * PAGE_SIZE
    for (let i = 0; i < PAGE_SIZE; i++) {
      const n = start + i + 1
      if (n > MAX_LEVEL) break
      const unlocked = this.storage.isUnlocked(n)
      const stars = this.storage.getStars(n)
      const cls = ['level-cell']
      if (!unlocked) cls.push('locked')
      if (n === this.currentLevel) cls.push('current')
      const cell = el('button', cls.join(' '), String(n))
      cell.dataset.level = String(n)
      cell.setAttribute('aria-label', `Level ${n}${unlocked ? '' : ' locked'}`)
      if (unlocked) {
        cell.addEventListener('click', () => this.onPlay(n))
      }
      if (stars > 0) {
        cell.appendChild(el('div', 'cell-stars', '★'.repeat(stars)))
      }
      grid.appendChild(cell)
    }
    const first = start + 1
    const last = Math.min(start + PAGE_SIZE, MAX_LEVEL)
    info.textContent = `${first}–${last} of ${MAX_LEVEL}`
  }

  showHUD(levelNumber) {
    this._clear()
    this.currentLevel = levelNumber

    const hud = el('div', 'hud')
    const left = el('div', 'hud-panel')
    const bRow = el('div', 'hud-row')
    bRow.append(el('span', 'hud-banana', 'BANANAS'), el('span', 'hud-banana', '0'))
    const sRow = el('div', 'hud-row')
    sRow.append(el('span', 'hud-score', 'Score 0'))
    left.append(bRow, sRow)

    const right = el('div', 'hud-btns')
    right.appendChild(this._btn('Pause', () => this.onPauseToggle(), 'ghost small'))
    right.appendChild(
      this._btn(this.audio.sound ? 'Sound' : 'Muted', () => this._toggleSound(), 'ghost small')
    )

    const progressWrap = el('div', 'progress-wrap')
    const track = el('div', 'progress-track')
    const fill = el('div', 'progress-fill')
    track.appendChild(fill)
    const label = el('div', 'progress-label', `Level ${levelNumber} of ${MAX_LEVEL}`)
    progressWrap.append(track, label)

    hud.append(left, right)
    this.root.append(hud, progressWrap)

    this._hud = {
      bananas: bRow.lastChild,
      score: sRow.lastChild,
      fill
    }
  }

  updateBananas(count, total) {
    if (this._hud) this._hud.bananas.textContent = `${count} / ${total}`
  }

  updateScore(score) {
    if (this._hud) this._hud.score.textContent = `Score ${score}`
  }

  updateProgress(frac) {
    if (this._hud) this._hud.fill.style.width = `${Math.round(frac * 100)}%`
  }

  showPower(type, remaining) {
    const label = type === 'rocket' ? 'ROCKET!' : type === 'shield' ? 'SHIELD' : 'MAGNET'
    this._toast(label, 1.4)
    void remaining
  }

  _toast(msg, ms = 1800) {
    if (this._toastEl) this._toastEl.remove()
    const t = el('div', 'toast', msg)
    this.root.appendChild(t)
    this._toastEl = t
    setTimeout(() => {
      t.classList.add('fade')
      setTimeout(() => t.remove(), 350)
    }, ms)
  }

  showPause() {
    if (this._pausedOverlay) return
    const overlay = el('div', 'screen')
    const panel = el('div', 'panel')
    panel.appendChild(el('h2', 'title', 'Paused'))
    const btns = el('div', 'overlay-buttons')
    btns.appendChild(this._btn('Resume', () => this.onPauseToggle()))
    btns.appendChild(this._btn('Restart', () => this.onPlay(this.currentLevel)))
    btns.appendChild(this._btn('Menu', () => this.onBack()))
    btns.appendChild(
      this._btn(`Sound: ${this.audio.sound ? 'On' : 'Off'}`, () => this._toggleSound(), 'ghost')
    )
    panel.appendChild(btns)
    overlay.appendChild(panel)
    this.root.appendChild(overlay)
    this._pausedOverlay = overlay
  }

  hidePause() {
    if (this._pausedOverlay) {
      this._pausedOverlay.remove()
      this._pausedOverlay = null
    }
  }

  showGameOver(result) {
    this._clear()
    const screen = el('div', 'screen')
    const panel = el('div', 'panel')
    panel.appendChild(el('h1', 'title', 'GAME OVER'))
    panel.appendChild(el('p', 'subtitle', 'Watch out for hazards — keep trying!'))
    panel.appendChild(
      el('div', 'stat-grid', '')
    )
    const stats = panel.lastChild
    const addStat = (k, v) => {
      const row = el('div', 'stat')
      row.append(el('span', '', k), el('b', '', String(v)))
      stats.appendChild(row)
    }
    addStat('Level', result.level)
    addStat('Score', result.score)
    addStat('Bananas', result.bananas)
    addStat('Distance', `${result.distance} m`)

    const btns = el('div', 'overlay-buttons')
    btns.appendChild(this._btn('Retry', () => this.onPlay(result.level)))
    btns.appendChild(this._btn('Level Select', () => this.showLevelSelect()))
    btns.appendChild(this._btn('Menu', () => this.onBack(), 'ghost'))
    panel.appendChild(btns)
    screen.appendChild(panel)
    this.root.appendChild(screen)
  }

  showComplete(result) {
    this._clear()
    const screen = el('div', 'screen')
    const panel = el('div', 'panel')
    panel.appendChild(el('h1', 'title', 'LEVEL COMPLETE'))

    const stars = el('div', 'stars-display')
    for (let i = 1; i <= 3; i++) {
      stars.appendChild(el('span', i <= result.stars ? 'star lit' : 'star', '★'))
    }
    panel.appendChild(stars)

    if (result.newBest) panel.appendChild(el('p', 'subtitle', 'New best score!'))

    panel.appendChild(el('div', 'stat-grid', ''))
    const stats = panel.lastChild
    const addStat = (k, v) => {
      const row = el('div', 'stat')
      row.append(el('span', '', k), el('b', '', String(v)))
      stats.appendChild(row)
    }
    addStat('Score', result.score)
    addStat('Bananas', `${result.bananas} / ${result.total}`)
    addStat('Time', `${result.time.toFixed(1)} s`)

    const btns = el('div', 'overlay-buttons')
    if (result.level < MAX_LEVEL) {
      btns.appendChild(this._btn('Next Level', () => this.onPlay(result.level + 1)))
    }
    btns.appendChild(this._btn('Replay', () => this.onPlay(result.level)))
    btns.appendChild(this._btn('Level Select', () => this.showLevelSelect()))
    btns.appendChild(this._btn('Menu', () => this.onBack(), 'ghost'))
    panel.appendChild(btns)
    screen.appendChild(panel)
    this.root.appendChild(screen)
  }

  _toggleSound() {
    this.audio.sound = !this.audio.sound
    this.storage.setSettings({ sound: this.audio.sound })
    this.audio.ensure()
    this.audio.click()
    if (this._pausedOverlay || this._hud) {
      this.showPause()
    }
    this._refreshSoundButtons()
  }

  _refreshSoundButtons() {
    const label = this.audio.sound ? 'Sound' : 'Muted'
    if (this._pausedOverlay) {
      const btns = this._pausedOverlay.querySelectorAll('.btn')
      btns.forEach((b) => {
        if (b.textContent.startsWith('Sound')) b.textContent = `Sound: ${this.audio.sound ? 'On' : 'Off'}`
      })
    }
    if (this._hud) {
      const right = this.root.querySelector('.hud-btns')
      if (right) {
        const soundBtn = right.querySelectorAll('.btn')[1]
        if (soundBtn) soundBtn.textContent = label
      }
    }
  }

  _confirmReset() {
    if (window.confirm('Reset all progress? This cannot be undone.')) {
      this.storage.reset()
      this.audio.applySettings(this.storage.data.settings)
      this.showMenu()
    }
  }
}
