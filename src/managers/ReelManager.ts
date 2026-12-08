import { GAME_CONFIG } from "../config/gameConfig";
import { PaylineWin, SlotMath } from "../math/SlotMath";
import { WinRollup } from "../ui/WinRollup";
import { AudioManager } from "./AudioManager";

const STRIP_LENGTH = 12;
const REEL_GAP = 50;
const CRANK_UP_DISTANCE = 18;
const BOUNCE_DISTANCE = 24;
const LOOP_DURATION = 0.45;
const STOP_STAGGER_MS = 220;
const MIN_SPIN_MS = 800;

interface ActiveReel {
  reel: any;
  reelIndex: number;
  stopSymbols: number[];
  tween: any;
  isStopping: boolean;
  hasLanded: boolean;
  done: () => void;
}

export class ReelManager {
  private reels: any[] = [];
  private reelStrips: number[][] = [];
  private activeReels: ActiveReel[] = [];
  private reelContainer: any = null;
  private tickerMessage: any = null;
  private quickStopRequested = false;

  private app: any;
  private audioManager: AudioManager;

  private readonly finalY = 0;
  private readonly startY =
    -(STRIP_LENGTH - GAME_CONFIG.numRows) * GAME_CONFIG.symbolSize;

  constructor(app: any, audioManager: AudioManager) {
    this.app = app;
    this.audioManager = audioManager;
  }

  public create(container: any): void {
    this.reels = [];
    this.reelStrips = [];

    this.reelContainer = new PIXI.Container();
    this.reelContainer.name = "ReelContainer";
    container.addChild(this.reelContainer);

    const reelFrame = this.createFrameAndLogo();
    this.createTickerBanner();

    const totalWidth =
      GAME_CONFIG.numReels * GAME_CONFIG.reelWidth +
      (GAME_CONFIG.numReels - 1) * REEL_GAP;
    this.reelContainer.x = (this.app.screen.width - totalWidth) / 2;
    this.reelContainer.y = reelFrame.y - reelFrame.height / 4;

    const stripContainer = this.createMaskedStripContainer();
    this.buildReels(stripContainer);
  }

  public getReelContainer(): any {
    return this.reelContainer;
  }

  public getReels(): any[] {
    return this.reels;
  }

  public setTickerText(text: string): void {
    if (this.tickerMessage) {
      this.tickerMessage.text = text;
    }
  }

  public async spin(
    isFreeSpin = false,
    forcedGrid?: number[][]
  ): Promise<number[][]> {
    this.quickStopRequested = false;
    this.activeReels = [];
    this.audioManager.playSpin();

    const targetStops = forcedGrid ?? SlotMath.generateSpinResult(isFreeSpin);
    const spinStartTime = performance.now();

    // Spin all 5 reels, waiting for each previous reel before stopping the next
    let prevReelDone = Promise.resolve();
    const allReelsDone = this.reels.map((reel, index) => {
      const currentDone = this.spinOneReel(
        reel,
        index,
        targetStops[index],
        spinStartTime,
        prevReelDone
      );
      prevReelDone = currentDone;
      return currentDone;
    });

    await Promise.all(allReelsDone);
    this.activeReels = [];
    this.audioManager.playBonus();
    return targetStops;
  }

  public quickStop(): void {
    if (this.quickStopRequested) return;
    this.quickStopRequested = true;

    for (const active of this.activeReels) {
      if (active.hasLanded) continue;
      active.isStopping = true;
      active.hasLanded = true;
      active.tween?.kill();

      this.setVisibleSymbols(active.reel, active.reelIndex, active.stopSymbols);
      active.reel.y = this.finalY + BOUNCE_DISTANCE;

      this.audioManager.playReelStop();
      active.tween = gsap.to(active.reel, {
        y: this.finalY,
        duration: 0.18,
        ease: "back.out(1.7)",
        onComplete: active.done,
      });
    }
  }
  //called in creaate()
  private createFrameAndLogo(): any {
    const reelFrame = new PIXI.Sprite(PIXI.Texture.from("reelFrame.png"));
    reelFrame.scale.set(0.65, 0.7);
    reelFrame.x = -200;
    reelFrame.y = 100;
    this.reelContainer.addChild(reelFrame);

    const gameLogo = new PIXI.Sprite(PIXI.Texture.from("logo.png"));
    gameLogo.scale.set(0.7);
    gameLogo.x = reelFrame.x + 370;
    gameLogo.y = reelFrame.y;
    this.reelContainer.addChild(gameLogo);

    return reelFrame;
  }

  private createTickerBanner(): void {
    const bottomFrame = new PIXI.Sprite(PIXI.Texture.from("woodframe.png"));
    bottomFrame.width = this.app.screen.width;
    bottomFrame.x = -50;
    bottomFrame.y = 670;
    bottomFrame.scale.set(2, 0.5);
    bottomFrame.name = "tickerPanel";
    this.reelContainer.addChild(bottomFrame);

    const style = new PIXI.TextStyle({
      fontFamily: "Arial",
      fontSize: 24,
      fontWeight: "bold",
      fill: "#ffffff",
      align: "center",
      dropShadowBlur: 4,
    });

    this.tickerMessage = new PIXI.Text("Good Luck!", style);
    this.tickerMessage.anchor.set(0.5);
    this.tickerMessage.x = 200;
    this.tickerMessage.y = 50;
    bottomFrame.addChild(this.tickerMessage);
  }

  private createMaskedStripContainer(): any {
    const stripContainer = new PIXI.Container();
    stripContainer.name = "ReelStripContainer";
    stripContainer.x = -14;
    stripContainer.y = 232;
    this.reelContainer.addChild(stripContainer);

    const maskX = (GAME_CONFIG.reelWidth - GAME_CONFIG.symbolSize) / 2;
    const maskWidth =
      (GAME_CONFIG.numReels - 1) * (GAME_CONFIG.reelWidth + REEL_GAP) +
      GAME_CONFIG.symbolSize;
    const maskHeight = GAME_CONFIG.numRows * GAME_CONFIG.symbolSize;

    const mask = new PIXI.Graphics();
    mask.beginFill(0xffffff);
    mask.drawRect(maskX, 0, maskWidth, maskHeight);
    mask.endFill();
    mask.name = "ReelMask";

    stripContainer.addChild(mask);
    stripContainer.mask = mask;
    return stripContainer;
  }
  //called in create()
  private buildReels(stripContainer: any): void {
    for (let i = 0; i < GAME_CONFIG.numReels; i++) {
      const reel = new PIXI.Container();
      reel.name = `Reel${i}`;
      reel.x = i * (GAME_CONFIG.reelWidth + REEL_GAP);
      reel.y = this.finalY;
      stripContainer.addChild(reel);
      this.reels.push(reel);

      const strip: number[] = [];
      for (let j = 0; j < STRIP_LENGTH; j++) {
        // Bottom buffer symbols prevent the top symbols for seamless looping
        const isBuffer = j >= STRIP_LENGTH - GAME_CONFIG.numRows;
        const symbolId = isBuffer
          ? strip[j - (STRIP_LENGTH - GAME_CONFIG.numRows)]
          : Math.floor(Math.random() * GAME_CONFIG.numSymbols);

        strip.push(symbolId);

        const sprite = PIXI.Sprite.from(`symbol${symbolId}`);
        sprite.anchor.set(0.5);
        sprite.name = `Symbol${i}_${j}`;
        sprite.width = GAME_CONFIG.symbolSize;
        sprite.height = GAME_CONFIG.symbolSize;
        sprite.x = GAME_CONFIG.reelWidth / 2;
        sprite.y = j * GAME_CONFIG.symbolSize + GAME_CONFIG.symbolSize / 2;
        reel.addChild(sprite);
      }

      this.reelStrips.push(strip);
    }
  }


  private spinOneReel(
    reel: any,
    reelIndex: number,
    stopSymbols: number[],
    spinStartTime: number,
    prevReelDone: Promise<void>
  ): Promise<void> {
    let prevFinished = false;
    prevReelDone.then(() => {
      prevFinished = true;
    });

    this.copyTopToBuffer(reel, reelIndex);
    reel.y = this.startY;

    return new Promise((resolve) => {
      const active: ActiveReel = {
        reel,
        reelIndex,
        stopSymbols,
        tween: null,
        isStopping: false,
        hasLanded: false,
        done: resolve,
      };
      this.activeReels.push(active);

      const landOnResult = (): void => {
        if (active.isStopping) return;
        active.isStopping = true;

        this.setVisibleSymbols(reel, reelIndex, stopSymbols);
        active.tween = gsap.to(reel, {
          y: this.finalY + BOUNCE_DISTANCE,
          duration: LOOP_DURATION,
          ease: "none",
          onComplete: () => {
            active.hasLanded = true;
            this.audioManager.playReelStop();
            active.tween = gsap.to(reel, {
              y: this.finalY,
              duration: 0.18,
              ease: "back.out(1.7)",
              onComplete: resolve,
            });
          },
        });
      };

      const spinLoop = (isFirstLoop: boolean): void => {
        if (active.isStopping) return;

        const minTimePassed =
          performance.now() - spinStartTime >=
          MIN_SPIN_MS + reelIndex * STOP_STAGGER_MS;

        if (this.quickStopRequested || (!isFirstLoop && prevFinished && minTimePassed)) {
          landOnResult();
          return;
        }

        active.tween = gsap.to(reel, {
          y: this.finalY,
          duration: LOOP_DURATION,
          ease: "none",
          onComplete: () => {
            if (active.isStopping) return;
            reel.y = this.startY;
            spinLoop(false);
          },
        });
      };

      // Slight upward crank before spinning down
      active.tween = gsap.to(reel, {
        y: this.startY - CRANK_UP_DISTANCE,
        duration: 0.1,
        ease: "power1.out",
        onComplete: () => spinLoop(true),
      });
    });
  }

  private copyTopToBuffer(reel: any, reelIndex: number): void {
    const strip = this.reelStrips[reelIndex];
    const bufferStart = STRIP_LENGTH - GAME_CONFIG.numRows;

    for (let r = 0; r < GAME_CONFIG.numRows; r++) {
      const symbolId = strip[r];
      strip[bufferStart + r] = symbolId;
      reel.children[bufferStart + r].texture = PIXI.Texture.from(`symbol${symbolId}`);
    }
  }

  private setVisibleSymbols(reel: any, reelIndex: number, symbols: number[]): void {
    const strip = this.reelStrips[reelIndex];

    for (let r = 0; r < GAME_CONFIG.numRows; r++) {
      const symbolId = symbols[r];
      strip[r] = symbolId;
      reel.children[r].texture = PIXI.Texture.from(`symbol${symbolId}`);
    }
  }

  public showAllWinLines(
    winLines: PaylineWin[],
    winRollup: WinRollup,
    grid: number[][]
  ): void {
    winRollup.show(winLines, this.reels, grid);
  }

  public showSingleWinLine(
    line: PaylineWin,
    winRollup: WinRollup,
    grid: number[][]
  ): void {
    winRollup.show([line], this.reels, grid);
  }

  public clearWinLines(winRollup: WinRollup): void {
    winRollup.clear(this.reels);
  }
}
