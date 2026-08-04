export const CONFIG = {
  world: {
    width: 960,
    height: 540,
    groundY: 470
  },
  physics: {
    gravity: 2100,
    maxFall: 1300,
    jumpV: -820,
    doubleJumpV: -740,
    coyoteTime: 0.1,
    jumpBuffer: 0.12
  },
  player: {
    width: 44,
    height: 62,
    speedMin: 250,
    speedMax: 520
  },
  rocket: {
    upwardV: -860,
    duration: 3.0
  },
  powers: {
    shieldDuration: 6,
    magnetDuration: 7,
    magnetRadius: 190
  },
  scoring: {
    banana: 10,
    distancePerPoint: 12,
    timeBonusPerSecond: 2
  },
  stars: {
    s1: 0,
    s2: 0.5,
    s3: 0.8
  },
  level: {
    baseLength: 6500,
    lengthPerLevel: 28,
    maxLength: 18000,
    startSafe: 560,
    endSafe: 320
  },
  unlock: {
    holes: 5,
    bees: 15,
    tall: 20,
    spikes: 30,
    doubleHazards: 40,
    beeObstacle: 60,
    holeSpikes: 90,
    tripleHazards: 140,
    beeSwarm: 220
  },
  bananas: {
    radius: 11
  }
}

export function biomeForLevel(levelNumber) {
  if (levelNumber <= 100) return 'jungle'
  if (levelNumber <= 200) return 'beach'
  if (levelNumber <= 300) return 'canyon'
  if (levelNumber <= 400) return 'snow'
  return 'volcano'
}

export const THEMES = {
  jungle: {
    name: 'Jungle',
    skyTop: '#53c4e8',
    skyBottom: '#d4f6ff',
    sun: '#fff3b0',
    far: '#7cc07c',
    farAlpha: 0.55,
    mid: '#3f8f4a',
    near: '#27682f',
    groundA: '#7a4a21',
    groundB: '#5735178f',
    grass: '#58c432',
    pit: '#241a10',
    accent: '#ffd23f',
    cloud: 'rgba(255,255,255,0.85)'
  },
  beach: {
    name: 'Beach',
    skyTop: '#7ad7f0',
    skyBottom: '#fff6d8',
    sun: '#ffe98a',
    far: '#b7d6a0',
    farAlpha: 0.6,
    mid: '#7fb069',
    near: '#4e8a4e',
    groundA: '#e6c887',
    groundB: '#c39e5e',
    grass: '#6bbf59',
    pit: '#28404a',
    accent: '#ffd23f',
    cloud: 'rgba(255,255,255,0.9)'
  },
  canyon: {
    name: 'Canyon',
    skyTop: '#ff9d5c',
    skyBottom: '#ffe9c2',
    sun: '#fff1b8',
    far: '#d9a066',
    farAlpha: 0.6,
    mid: '#b07a45',
    near: '#7c4a24',
    groundA: '#a95f33',
    groundB: '#6e3d20',
    grass: '#8a5a2b',
    pit: '#2a1a12',
    accent: '#ffd23f',
    cloud: 'rgba(255,244,224,0.8)'
  },
  snow: {
    name: 'Snow Peak',
    skyTop: '#9cc8ee',
    skyBottom: '#f2faff',
    sun: '#ffffff',
    far: '#dceaf6',
    farAlpha: 0.85,
    mid: '#bcd8ea',
    near: '#9fc0d6',
    groundA: '#eef6fb',
    groundB: '#c8dbe8',
    grass: '#ffffff',
    pit: '#3a5266',
    accent: '#7fe0ff',
    cloud: 'rgba(255,255,255,0.95)'
  },
  volcano: {
    name: 'Volcano',
    skyTop: '#2b1e3f',
    skyBottom: '#e0664f',
    sun: '#ffd166',
    far: '#4b3352',
    farAlpha: 0.7,
    mid: '#33213b',
    near: '#1f1426',
    groundA: '#4a3540',
    groundB: '#2b1b25',
    grass: '#a0443c',
    pit: '#12080f',
    accent: '#ff9d4d',
    cloud: 'rgba(120,90,130,0.6)'
  }
}
