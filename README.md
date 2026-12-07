# MYSTICAL FOREST ADVENTURE

An HTML5 Canvas / WebGL 5×3 slot machine game built with **TypeScript**, **PixiJS**, **pixi-spine**, **GSAP**, **Howler.js**, and **Vite**.

## Features

- **Preloader & Welcome Screen**: Progress bar preloader followed by a Spine intro animation (`Popups.json`) and Welcome Screen.
- **5×3 Strip-Based Reels**: Smooth looping reel strips with masking, staggered stops, bounce-back, and **Quick Stop** (click Spin again while spinning).
- **20 Paylines & Wild Substitution**: Evaluates 20 left-to-right paylines with `Wild` (`LG_Wild`) substitution.
- **Win Rollup**: Dims non-winning symbols and plays each winning symbol's Spine `"WIN"` animation until the next spin.
- **Free Spins**: Landing `Scatter` on Reels 1, 3, and 5 triggers **10 Free Spins** using dedicated Free Spin reel strips and a live `Free Spins Left` ticker.
- **Paytable & Rules Modal**: In-game paytable and rules popup via the Info (`i`) button.
- **Cheat Button**: Top-left `FREE SPIN` button to test the Free Spins trigger on demand.

## What Was Implemented

- **Spin Logic** ([ReelManager.ts](src/managers/ReelManager.ts)): Strip-based 5×3 reel containers with duplicate bottom buffer symbols, `ReelMask` clipping, upward crank-up, staggered reel stops, bounce-back settling, and **Quick Stop** (with immediate landing sync).
- **Evaluation** ([SlotMath.ts](src/math/SlotMath.ts)): 20 left-to-right paylines and 50-stop weighted reel strips tuned to ~94% combined RTP.
- **Wild Payouts** ([SlotMath.ts](src/math/SlotMath.ts), [WinRollup.ts](src/ui/WinRollup.ts)): `Wild` (`LG_Wild`) substitutes for all non-Scatter symbols, awarding whichever pays higher (pure Wilds vs. substituted symbol) while playing `LG_Wild`'s own `"WIN"` Spine animation.
- **Free Spin Logic** ([ControlPanel.ts](src/ui/ControlPanel.ts), [SlotMath.ts](src/math/SlotMath.ts)): Scatters on Reels 1, 3, and 5 trigger **10 Free Spins** using dedicated `FREE_SPIN_REEL_STRIPS`, live `Free Spins Left` ticker updates, and a top-left `FREE SPIN` cheat button that plays the triggering spin.
- **Spine Animations** ([SlotGame.ts](src/SlotGame.ts), [WelcomeScreen.ts](src/ui/WelcomeScreen.ts), [WinRollup.ts](src/ui/WinRollup.ts)): Integrated `pixi-spine` (`@pixi-spine/runtime-4.0`) for the looping background (`BaseGame_BG`), Welcome Screen intro/loop (`Popups`), and winning symbol `"WIN"` animations.

## Prerequisites

- **Node.js** (v18 or higher)
- **npm**

## Getting Started

1. Install dependencies:
   ```powershell
   npm install
   ```

2. Start the development server:
   ```powershell
   npm start
   ```
   Open `http://localhost:1234` in your browser (or run `npm run dev` to open it automatically).

3. Build for production:
   ```powershell
   npm run build
   ```

## Project Structure

```text
MYSTICAL-FOREST-ADVENTURE/
├── Assets/                  # Backgrounds, symbols, sounds, and Spine animations
├── spritesheets/            # TexturePacker JSON + PNG spritesheets
├── src/
│   ├── config/
│   │   └── gameConfig.ts    # Canvas, reel, and state machine enums/constants
│   ├── managers/
│   │   ├── AudioManager.ts  # Howler.js sound effects & background music
│   │   └── ReelManager.ts   # Reel strips, masking, spin, and Quick Stop
│   ├── math/
│   │   └── SlotMath.ts      # Weighted reel strips, 20 paylines, Wild & Scatter math
│   ├── ui/
│   │   ├── ControlPanel.ts  # Balance, bet, win, spin/quick-stop, and Free Spins loop
│   │   ├── PaytableModal.ts # Paytable & game rules popup
│   │   ├── Preloader.ts     # Loading bar & entry prompt
│   │   ├── WelcomeScreen.ts # Spine intro & Continue overlay
│   │   └── WinRollup.ts     # Dimming & Spine "WIN" animations on winning symbols
│   ├── SlotGame.ts          # Main game coordinator
│   └── main.ts              # Application entry point
├── index.html
├── package.json
└── tsconfig.json
```

## Credits

- Art, spritesheets, audio, and Spine animation assets are from [Akash-Gher/MYSTICAL-FOREST-ADVENTURE](https://github.com/Akash-Gher/MYSTICAL-FOREST-ADVENTURE).

## License

MIT
