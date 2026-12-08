import { GAME_CONFIG, GameMode, SpinState } from "../config/gameConfig";
import { AudioManager } from "../managers/AudioManager";
import { ReelManager } from "../managers/ReelManager";
import { PaylineWin, SlotMath } from "../math/SlotMath";
import { PaytableModal } from "./PaytableModal";
import { WinRollup } from "./WinRollup";


export class ControlPanel {
  private balance: number = GAME_CONFIG.initialBalance;
  private betAmount: number = GAME_CONFIG.initialBet;
  private winAmount: number = 0;
  private state: SpinState = SpinState.READY;
  private gameMode: GameMode = GameMode.BASE;
  private freeSpinsRemaining: number = 0;

  private audioManager: AudioManager;
  private reelManager: ReelManager;
  private paytableModal: PaytableModal;
  private winRollup: WinRollup;

  constructor(
    audioManager: AudioManager,
    reelManager: ReelManager,
    paytableModal: PaytableModal,
    winRollup: WinRollup
  ){
    this.audioManager = audioManager;
    this.reelManager = reelManager;
    this.paytableModal = paytableModal;
    this.winRollup = winRollup;
  }

  public create(container: any): void {
    const controlPanelContainer = new PIXI.Container();
    controlPanelContainer.name = "ControlPanelContainer";
    controlPanelContainer.x = 292;
    controlPanelContainer.y = 630;
    container.addChild(controlPanelContainer);

    
    const balanceFrame = new PIXI.Sprite(PIXI.Texture.from("woodframe.png"));
    balanceFrame.x = 10;
    balanceFrame.y = 20;
    balanceFrame.name = "balanceFrame";
    balanceFrame.scale.set(0.5);
    controlPanelContainer.addChild(balanceFrame);

    const balanceLabel = new PIXI.Sprite(PIXI.Texture.from("Balance_Text.png"));
    balanceLabel.x = balanceFrame.x + 20;
    balanceLabel.y = balanceFrame.y + 10;
    balanceLabel.name = "balanceLabel";
    balanceFrame.addChild(balanceLabel);

    const balanceValueText = new PIXI.Text(`$${this.balance}`, {
      fontFamily: "Arial",
      fontSize: 42,
      fill: 0xffffff,
      align: "left",
    });
    balanceValueText.x = 250;
    balanceValueText.y = 20;
    balanceFrame.addChild(balanceValueText);

    // Win Frame and Label
    const winFrame = new PIXI.Sprite(PIXI.Texture.from("woodframe.png"));
    winFrame.x = 210;
    winFrame.y = 20;
    winFrame.scale.set(0.5);
    winFrame.name = "winFrame";
    controlPanelContainer.addChild(winFrame);

    const winLabel = new PIXI.Sprite(PIXI.Texture.from("Win_Text.png"));
    winLabel.x = 0;
    winLabel.y = winFrame.y + 10;
    winLabel.name = "winLabel";
    winFrame.addChild(winLabel);

    const winValueText = new PIXI.Text(`$${this.winAmount}`, {
      fontFamily: "Arial",
      fontSize: 40,
      fill: 0xffffff,
      align: "left",
    });
    winValueText.x = 250;
    winValueText.y = 20;
    winFrame.addChild(winValueText);

    const betFrame = new PIXI.Sprite(PIXI.Texture.from("woodframe.png"));
    betFrame.x = 420;
    betFrame.y = 20;
    betFrame.scale.set(0.5);
    betFrame.name = "betFrame";
    controlPanelContainer.addChild(betFrame);

    const betLabel = new PIXI.Sprite(PIXI.Texture.from("Bet_Text.png"));
    betLabel.x = 20;
    betLabel.y = betFrame.y + 10;
    betLabel.name = "betLabel";
    betFrame.addChild(betLabel);

    const betValueText = new PIXI.Text(`$${this.betAmount}`, {
      fontFamily: "Arial",
      fontSize: 40,
      fill: 0xffffff,
      align: "center",
    });
    betValueText.x = betLabel.x + 200;
    betValueText.y = 20;
    betFrame.addChild(betValueText);

    // Arrow Buttons
    const arrowTextures = {
      leftIdle: PIXI.Texture.from("Arrow_L_Idle.png"),
      leftHover: PIXI.Texture.from("Arrow_L_Hover.png"),
      leftPressed: PIXI.Texture.from("Arrow_L_Pressed.png"),
      rightIdle: PIXI.Texture.from("Arrow_R_Idle.png"),
      rightHover: PIXI.Texture.from("Arrow_R_Hover.png"),
      rightPressed: PIXI.Texture.from("Arrow_R_Pressed.png"),
    };

    const decreaseBetButton = new PIXI.Sprite(arrowTextures.leftIdle);
    decreaseBetButton.name = "DecreaseBetButton";
    decreaseBetButton.interactive = true;
    decreaseBetButton.buttonMode = true;
    decreaseBetButton.x = betFrame.x - 450;
    decreaseBetButton.y = betFrame.y - 25;
    betFrame.addChild(decreaseBetButton);

    const increaseBetButton = new PIXI.Sprite(arrowTextures.rightIdle);
    increaseBetButton.name = "IncreaseBetButton";
    increaseBetButton.interactive = true;
    increaseBetButton.buttonMode = true;
    increaseBetButton.x = betFrame.x - 120;
    increaseBetButton.y = betFrame.y - 25;
    betFrame.addChild(increaseBetButton);

    decreaseBetButton.on("pointerover", () => {
      decreaseBetButton.texture = arrowTextures.leftHover;
    });
    decreaseBetButton.on("pointerout", () => {
      decreaseBetButton.texture = arrowTextures.leftIdle;
    });
    decreaseBetButton.on("pointerdown", () => {
      if (this.state !== SpinState.READY || this.gameMode !== GameMode.BASE) return;
      decreaseBetButton.texture = arrowTextures.leftPressed;
      if (this.betAmount > GAME_CONFIG.minBet) {
        this.betAmount -= 1;
        betValueText.text = `$${this.betAmount}`;
      }
    });
    decreaseBetButton.on("pointerup", () => {
      decreaseBetButton.texture = arrowTextures.leftIdle;
    });

    increaseBetButton.on("pointerover", () => {
      increaseBetButton.texture = arrowTextures.rightHover;
    });
    increaseBetButton.on("pointerout", () => {
      increaseBetButton.texture = arrowTextures.rightIdle;
    });
    increaseBetButton.on("pointerdown", () => {
      if (this.state !== SpinState.READY || this.gameMode !== GameMode.BASE) return;
      increaseBetButton.texture = arrowTextures.rightPressed;
      this.betAmount += 1;
      betValueText.text = `$${this.betAmount}`;
    });
    increaseBetButton.on("pointerup", () => {
      increaseBetButton.texture = arrowTextures.rightIdle;
    });

    
    const spinTextures = {
      idle: PIXI.Texture.from("Spin_Idle.png"),
      hover: PIXI.Texture.from("Spin_Hover.png"),
      pressed: PIXI.Texture.from("Spin_Pressed.png"),
      disabled: PIXI.Texture.from("Spin_Disabled.png"),
    };

    const spinButton = new PIXI.Sprite(spinTextures.idle);
    spinButton.name = "SpinButton";
    spinButton.interactive = true;
    spinButton.buttonMode = true;
    spinButton.x = 622;
    spinButton.y = -22;
    spinButton.scale.set(0.5);
    controlPanelContainer.addChild(spinButton);

    const setButtonInteractive = (btn: any, enabled: boolean): void => {
      btn.interactive = enabled;
      btn.buttonMode = enabled;
    };

    const setState = (nextState: SpinState): void => {
      this.state = nextState;
      const isReadyBase =
        nextState === SpinState.READY && this.gameMode === GameMode.BASE;
      const canClickSpin =
        isReadyBase ||
        (nextState === SpinState.SPINNING && this.gameMode === GameMode.BASE);

      spinButton.texture = canClickSpin
        ? spinTextures.idle
        : spinTextures.disabled;
      setButtonInteractive(spinButton, canClickSpin);
      setButtonInteractive(decreaseBetButton, isReadyBase);
      setButtonInteractive(increaseBetButton, isReadyBase);
    };

    spinButton.on("pointerover", () => {
      if (spinButton.interactive) {
        spinButton.texture = spinTextures.hover;
      }
    });
    spinButton.on("pointerout", () => {
      if (spinButton.interactive) {
        spinButton.texture = spinTextures.idle;
      }
    });

    const runFreeSpins = async (): Promise<void> => {
      this.gameMode = GameMode.FREE_SPINS;
      this.freeSpinsRemaining = GAME_CONFIG.freeSpinsAwarded;
      this.reelManager.setTickerText(
        `Free Spins Left: ${this.freeSpinsRemaining}`
      );
      setState(SpinState.SPINNING);

      while (this.freeSpinsRemaining > 0) {
        this.freeSpinsRemaining -= 1;
        this.reelManager.setTickerText(
          `Free Spins Left: ${this.freeSpinsRemaining}`
        );
        this.winRollup.clear(this.reelManager.getReels());
        setState(SpinState.SPINNING);

        const grid = await this.reelManager.spin(true);
        const evaluation = SlotMath.evaluateSpin(grid, this.betAmount);
        this.winAmount =
          Math.round((this.winAmount + evaluation.totalWin) * 100) / 100;
        this.balance =
          Math.round((this.balance + evaluation.totalWin) * 100) / 100;
        winValueText.text = `$${this.winAmount}`;
        balanceValueText.text = `$${this.balance}`;

        if (evaluation.winningLines.length > 1) {
          await this.playWinSequence(evaluation.winningLines, grid);
        } else if (evaluation.winningLines.length > 0) {
          this.winRollup.show(
            evaluation.winningLines,
            this.reelManager.getReels(),
            grid
          );
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      this.reelManager.setTickerText("Good Luck!");
      this.gameMode = GameMode.BASE;
      setState(SpinState.READY);
    };

    // Cheat button (top-left) to trigger Free Spins on demand
    const cheatButton = new PIXI.Container();
    cheatButton.name = "CheatFreeSpinButton";
    cheatButton.x = 16;
    cheatButton.y = 16;
    cheatButton.interactive = true;
    cheatButton.buttonMode = true;

    const cheatBg = new PIXI.Graphics();
    cheatBg.beginFill(0x1b4d2e, 0.9);
    cheatBg.lineStyle(2, 0xffd700);
    cheatBg.drawRoundedRect(0, 0, 130, 36, 8);
    cheatBg.endFill();
    cheatButton.addChild(cheatBg);

    const cheatLabel = new PIXI.Text("FREE SPIN", {
      fontFamily: "Arial",
      fontSize: 15,
      fontWeight: "bold",
      fill: 0xffd700,
    });
    cheatLabel.anchor.set(0.5);
    cheatLabel.x = 65;
    cheatLabel.y = 18;
    cheatButton.addChild(cheatLabel);

    cheatButton.on("pointerover", () => {
      cheatBg.tint = 0xdddddd;
    });
    cheatButton.on("pointerout", () => {
      cheatBg.tint = 0xffffff;
    });
    cheatButton.on("pointerdown", () => {
      if (this.state !== SpinState.READY || this.gameMode !== GameMode.BASE) {
        return;
      }
      this.audioManager.playButton();
      this.winAmount = 0;
      winValueText.text = `$${this.winAmount}`;
      this.winRollup.clear(this.reelManager.getReels());
      setState(SpinState.SPINNING);

      // Build a triggering spin with Scatters on Reels 1, 3, and 5
      const triggerGrid = SlotMath.generateSpinResult(false);
      triggerGrid[0][1] = GAME_CONFIG.scatterSymbolId;
      triggerGrid[2][1] = GAME_CONFIG.scatterSymbolId;
      triggerGrid[4][1] = GAME_CONFIG.scatterSymbolId;

      this.reelManager.spin(false, triggerGrid).then(async (grid) => {
        const evaluation = SlotMath.evaluateSpin(grid, this.betAmount);
        this.winAmount = evaluation.totalWin;
        this.balance =
          Math.round((this.balance + evaluation.totalWin) * 100) / 100;
        winValueText.text = `$${this.winAmount}`;
        balanceValueText.text = `$${this.balance}`;

        if (evaluation.winningLines.length > 1) {
          setState(SpinState.STOPPING);
          await this.playWinSequence(evaluation.winningLines, grid);
        } else if (evaluation.winningLines.length > 0) {
          this.winRollup.show(
            evaluation.winningLines,
            this.reelManager.getReels(),
            grid
          );
        }

        this.audioManager.playScatterLand();
        runFreeSpins();
      });
    });
    container.addChild(cheatButton);

    spinButton.on("pointerdown", () => {
      if (this.gameMode === GameMode.FREE_SPINS) return;

      if (this.state === SpinState.READY) {
        if (this.balance >= this.betAmount) {
          spinButton.texture = spinTextures.pressed;
          this.audioManager.playButton();
          this.balance -= this.betAmount;
          this.winAmount = 0;
          balanceValueText.text = `$${this.balance}`;
          winValueText.text = `$${this.winAmount}`;
          this.winRollup.clear(this.reelManager.getReels());
          setState(SpinState.SPINNING);

          this.reelManager.spin(false).then(async (grid) => {
            const evaluation = SlotMath.evaluateSpin(grid, this.betAmount);
            this.winAmount = evaluation.totalWin;
            this.balance =
              Math.round((this.balance + evaluation.totalWin) * 100) / 100;
            winValueText.text = `$${this.winAmount}`;
            balanceValueText.text = `$${this.balance}`;

            if (evaluation.winningLines.length > 1) {
              setState(SpinState.STOPPING);
              await this.playWinSequence(evaluation.winningLines, grid);
            } else if (evaluation.winningLines.length > 0) {
              this.winRollup.show(
                evaluation.winningLines,
                this.reelManager.getReels(),
                grid
              );
            }

            if (SlotMath.hasScatterTrigger(grid)) {
              this.audioManager.playScatterLand();
              runFreeSpins();
              return;
            }

            setState(SpinState.READY);
          });
        } else {
          console.log("Out Of Coins");
        }
      } else if (this.state === SpinState.SPINNING) {
        this.audioManager.playButton();
        setState(SpinState.STOPPING);
        this.reelManager.quickStop();
      }
    });
    spinButton.on("pointerup", () => {
      if (spinButton.interactive) {
        spinButton.texture = spinTextures.idle;
      }
    });

    // Info Button
    const infoTextures = {
      idle: PIXI.Texture.from("Info_Idle.png"),
      hover: PIXI.Texture.from("Info_Hover.png"),
      pressed: PIXI.Texture.from("Info_Pressed.png"),
      disabled: PIXI.Texture.from("Info_Disabled.png"),
    };

    const infoButton = new PIXI.Sprite(infoTextures.idle);
    infoButton.name = "InfoButton";
    infoButton.interactive = true;
    infoButton.buttonMode = true;
    infoButton.x = -50;
    infoButton.y = 20;
    infoButton.scale.set(0.5);
    controlPanelContainer.addChild(infoButton);

    infoButton.on("pointerover", () => {
      infoButton.texture = infoTextures.hover;
    });
    infoButton.on("pointerout", () => {
      infoButton.texture = infoTextures.idle;
    });
    infoButton.on("pointerdown", () => {
      infoButton.texture = infoTextures.pressed;
      this.paytableModal.toggle();
    });
    infoButton.on("pointerup", () => {
      infoButton.texture = infoTextures.idle;
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async playWinSequence(
    winLines: PaylineWin[],
    grid: number[][]
  ): Promise<void> {
    if (winLines.length <= 1) return;

    // all win lines together for 3 seconds
    this.reelManager.showAllWinLines(winLines, this.winRollup, grid);
    await this.delay(3000);
    this.reelManager.clearWinLines(this.winRollup);

    // each line win animation for 3 seconds each
    for (const line of winLines) {
      this.reelManager.setTickerText(`Line ${line.lineIndex + 1} Pays ${line.payout}`);
      this.reelManager.showSingleWinLine(line, this.winRollup, grid);
      await this.delay(3000);
      this.reelManager.clearWinLines(this.winRollup);
    }

    this.reelManager.setTickerText("Good Luck!");
  }
}
