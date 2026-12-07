export enum SpinState {
  READY = "READY",
  SPINNING = "SPINNING",
  STOPPING = "STOPPING",
}

export enum GameMode {
  BASE = "BASE",
  FREE_SPINS = "FREE_SPINS",
}

export const GAME_CONFIG = {
  width: 1270,
  height: 720,
  backgroundColor: 0x1099bb,
  reelWidth: 100,
  reelHeight: 300,
  symbolSize: 140,
  numReels: 5,
  numRows: 3,
  numSymbols: 12,
  initialBalance: 1000,
  initialBet: 10,
  minBet: 1,
  scatterSymbolId: 10,
  freeSpinsAwarded: 10,
} as const;

export const SPRITESHEETS: string[] = [
  "spritesheets/preloader-1.json",
  "spritesheets/preloader-2.json",
  "spritesheets/symbols.json",
  "spritesheets/gameUI.json",
  "spritesheets/desktopUI.json",
];

export const SOUND_PATHS = {
  spin: "Assets/sounds/reels_spin.wav",
  bonus: "Assets/sounds/bonus_land.wav",
  button: "Assets/sounds/general_button.wav",
  musicMain: "Assets/sounds/music_main.wav",
  reelStop: "Assets/sounds/reel_stop.wav",
  scatterLand: "Assets/sounds/scatter_land.wav",
  wildLanding: "Assets/sounds/wild_landing.wav",
} as const;
