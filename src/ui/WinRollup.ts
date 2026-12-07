import { Spine, TextureAtlas } from "pixi-spine";
import { AtlasAttachmentLoader, SkeletonJson } from "@pixi-spine/runtime-4.0";
import { GAME_CONFIG } from "../config/gameConfig";
import { PaylineWin, SYMBOLS } from "../math/SlotMath";

//Handles the win celebration after a spin. Plays each winning symbol's Spine "WIN" animation until the next spin.
export class WinRollup {
  private spineCache = new Map<number, any>();
  private activeSpines: Array<{ parent: any; spine: any }> = [];
  private isActive = false;

  public async show(
    winningLines: PaylineWin[],
    reels: any[],
    grid: number[][]
  ): Promise<void> {
    this.clear(reels);
    if (winningLines.length === 0) return;

    this.isActive = true;

    
    const winningCells = this.collectWinningPositions(winningLines, grid);
    await this.preloadWinSpines(winningCells);
    if (!this.isActive) return;

    
    for (let reelIdx = 0; reelIdx < reels.length; reelIdx++) {
      const reel = reels[reelIdx];

      for (let rowIdx = 0; rowIdx < GAME_CONFIG.numRows; rowIdx++) {
        const sprite = reel.children[rowIdx];
        const key = `${reelIdx}_${rowIdx}`;
        const symbolId = winningCells.get(key);

        if (symbolId === undefined) {
          sprite.alpha = 0.35;
        } else {
          this.playSpineAtSymbol(reel, sprite, symbolId);
        }
      }
    }
  }

  public clear(reels: any[]): void {
    this.isActive = false;

    for (const item of this.activeSpines) {
      item.parent.removeChild(item.spine);
      item.spine.destroy();
    }
    this.activeSpines = [];

    for (const reel of reels) {
      for (let rowIdx = 0; rowIdx < GAME_CONFIG.numRows; rowIdx++) {
        const sprite = reel.children[rowIdx];
        if (sprite) {
          sprite.alpha = 1;
          sprite.visible = true;
        }
      }
    }
  }
  private collectWinningPositions(
    winningLines: PaylineWin[],
    grid: number[][]
  ): Map<string, number> {
    const winningCells = new Map<string, number>();

    for (const win of winningLines) {
      for (const [reelIdx, rowIdx] of win.positions) {
        const key = `${reelIdx}_${rowIdx}`;
        winningCells.set(key, grid[reelIdx][rowIdx]);
      }
    }

    return winningCells;
  }

  private async preloadWinSpines(
    winningCells: Map<string, number>
  ): Promise<void> {
    const uniqueIds = Array.from(new Set(winningCells.values()));
    await Promise.all(uniqueIds.map((id) => this.loadSymbolSpine(id)));
  }

  private playSpineAtSymbol(reel: any, sprite: any, symbolId: number): void {
    const spineData = this.spineCache.get(symbolId);
    if (!spineData) return;

    const spineAnim = new Spine(spineData);
    if (spineAnim.state.hasAnimation("WIN")) {
      spineAnim.state.setAnimation(0, "WIN", true);
    } else if (spineData.animations?.length > 0) {
      spineAnim.state.setAnimation(0, spineData.animations[0].name, true);
    }

    const bounds = spineAnim.getLocalBounds();
    const maxDim = Math.max(bounds.width || 1, bounds.height || 1);
    const scale = (GAME_CONFIG.symbolSize * 1.05) / maxDim;

    spineAnim.scale.set(scale);
    spineAnim.x = sprite.x;
    spineAnim.y = sprite.y;
    spineAnim.eventMode = "none";

    sprite.visible = false;
    reel.addChild(spineAnim);
    this.activeSpines.push({ parent: reel, spine: spineAnim });
  }

  private async loadSymbolSpine(symbolId: number): Promise<void> {
    if (this.spineCache.has(symbolId)) return;

    const sym = SYMBOLS.find((s) => s.id === symbolId);
    if (!sym) return;

    const basePath = `Assets/Animations/symbols/${sym.spineName}`;
    try {
      const [skeletonRaw, atlasText, atlasTexture] = await Promise.all([
        PIXI.Assets.load(`${basePath}.json`),
        fetch(`${basePath}.atlas`).then((r) => r.text()),
        PIXI.Assets.load(`${basePath}.png`),
      ]);

      const spineAtlas = new TextureAtlas(
        atlasText,
        (_line: string, callback: (tex: any) => void) => {
          callback(atlasTexture.baseTexture);
        }
      );

      const attachmentLoader = new AtlasAttachmentLoader(spineAtlas);
      const skeletonJson = new SkeletonJson(attachmentLoader);
      this.spineCache.set(symbolId, skeletonJson.readSkeletonData(skeletonRaw));
    } catch (err) {
      console.warn(`Failed to load Spine for symbol ${sym.spineName}:`, err);
    }
  }
}
