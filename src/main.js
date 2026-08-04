import { CONFIG } from './config.js'
import { GameLoop } from './engine/GameLoop.js'
import { Input } from './engine/Input.js'
import { Camera } from './engine/Camera.js'
import { Renderer } from './engine/Renderer.js'
import { LevelGenerator } from './level/LevelGenerator.js'
import { Game } from './game/Game.js'
import { Storage } from './state/Storage.js'
import { AudioManager } from './audio/AudioManager.js'
import { UIManager } from './ui/Screens.js'

const canvas = document.getElementById('game')
const uiRoot = document.getElementById('ui')

const storage = new Storage()
const audio = new AudioManager()
audio.applySettings(storage.data.settings)
const input = new Input()
const camera = new Camera(CONFIG.world.width, CONFIG.world.height)
const renderer = new Renderer(canvas, CONFIG)
const generator = new LevelGenerator(CONFIG)

let game = null
let ui = null
let currentLevel = 1

const events = {
  onBananas: (c, t) => ui.updateBananas(c, t),
  onScore: (s) => ui.updateScore(s),
  onProgress: (f) => ui.updateProgress(f),
  onPower: (type, remaining) => ui.showPower(type, remaining),
  onPauseChange: (paused) => {
    if (paused) {
      audio.stopMusic()
      ui.showPause()
    } else {
      audio.startMusic()
      ui.hidePause()
    }
  },
  onDeath: (result) => {
    audio.stopMusic()
    ui.showGameOver(result)
  },
  onWin: (result) => {
    audio.stopMusic()
    ui.showComplete(result)
  }
}

function startLevel(n) {
  if (!storage.isUnlocked(n)) return
  currentLevel = n
  audio.ensure()
  audio.stopMusic()
  const data = generator.generate(n)
  game = new Game({ data, input, audio, storage, camera, events })
  ui.showHUD(n)
  ui._toast(`Level ${n} — go!`, 1200)
}

function togglePause() {
  if (game) game.togglePause()
}

function toMenu() {
  game = null
  audio.stopMusic()
  ui.showMenu()
}

const loop = new GameLoop(
  (dt) => {
    if (input.wasPressed('pause')) {
      input.consume('pause')
      if (game) togglePause()
    }
    if (input.wasPressed('mute')) {
      input.consume('mute')
      ui._toggleSound()
    }
    if (game) game.update(dt)
  },
  (alpha) => renderer.render(game, alpha)
)

ui = new UIManager({
  root: uiRoot,
  storage,
  audio,
  onPlay: startLevel,
  onPauseToggle: togglePause,
  onBack: toMenu
})
ui.showMenu()

input.bindJumpSurface(canvas)

window.addEventListener('blur', () => {
  if (game && game.state === 'running' && !game.paused) togglePause()
})

loop.start()
