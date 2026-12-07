import { Spine, TextureAtlas } from "pixi-spine";
import { AtlasAttachmentLoader, SkeletonJson } from "@pixi-spine/runtime-4.0";
import { GAME_CONFIG, SPRITESHEETS } from "./config/gameConfig";
import { AudioManager } from "./managers/AudioManager";
import { ReelManager } from "./managers/ReelManager";
import { ControlPanel } from "./ui/ControlPanel";
import { PaytableModal } from "./ui/PaytableModal";
import { Preloader } from "./ui/Preloader";
import { WelcomeScreen } from "./ui/WelcomeScreen";
import { WinRollup } from "./ui/WinRollup";

/**
 * Coordinates the PIXI application, asset loading, and game subsystems.
 */
export class SlotGame {
  private app: any;
  private rootContainer: any;
  private audioManager: AudioManager;
  private reelManager: ReelManager;
  private paytableModal: PaytableModal;
  private winRollup: WinRollup;
  private controlPanel: ControlPanel;

  constructor(canvas: HTMLCanvasElement) {
    this.app = new PIXI.Application({
      view: canvas,
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height,
      backgroundColor: GAME_CONFIG.backgroundColor,
    });

    (globalThis as any).__PIXI_APP__ = this.app;

    this.audioManager = new AudioManager();
    this.reelManager = new ReelManager(this.app, this.audioManager);
    this.paytableModal = new PaytableModal();
    this.winRollup = new WinRollup();
    this.controlPanel = new ControlPanel(
      this.audioManager,
      this.reelManager,
      this.paytableModal,
      this.winRollup
    );
  }

  public start(): void {
    PIXI.Assets.load(SPRITESHEETS).then(() => {
      this.rootContainer = new PIXI.Container();
      this.rootContainer.name = "RootContainer";
      this.app.stage.addChild(this.rootContainer);

      const preloader = new Preloader(this.app, this.rootContainer);
      preloader.start(() => this.initGame());
    });
  }

  private initGame(): void {
    const mainGameContainer = new PIXI.Container();
    mainGameContainer.name = "MainGameContainer";
    mainGameContainer.width = "100%";
    mainGameContainer.height = "100%";
    this.rootContainer.addChild(mainGameContainer);

    this.createBackground(mainGameContainer);
    this.reelManager.create(mainGameContainer);
    this.controlPanel.create(mainGameContainer);
    this.paytableModal.create(mainGameContainer);

    this.audioManager.init();
    this.audioManager.playMusic();

    const welcomeScreen = new WelcomeScreen(this.app);
    welcomeScreen.show(this.rootContainer, () => {
      this.audioManager.playButton();
    });
  }

  private createBackground(container: any): void {
    const bgContainer = new PIXI.Container();
    bgContainer.name = "BackgroundContainer";
    bgContainer.eventMode = "none";
    container.addChild(bgContainer);

    const background = PIXI.Sprite.from("Assets/background.png");
    background.name = "Background";
    background.width = this.app.screen.width;
    background.height = this.app.screen.height;
    bgContainer.addChild(background);

    this.loadAnimatedBackground(bgContainer);
  }

  private async loadAnimatedBackground(bgContainer: any): Promise<void> {
    const basePath = "Assets/Animations/background/BaseGame_BG";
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
      const spineData = skeletonJson.readSkeletonData(skeletonRaw);

      const bgSpine = new Spine(spineData);
      bgSpine.name = "BackgroundSpine";
      bgSpine.eventMode = "none";
      bgSpine.x = this.app.screen.width / 2;
      bgSpine.y = this.app.screen.height / 2;

      const scale = Math.max(
        this.app.screen.width / (spineData.width || 2509.2),
        this.app.screen.height / (spineData.height || 2003.65)
      );
      bgSpine.scale.set(scale);

      if (bgSpine.state.hasAnimation("animation")) {
        bgSpine.state.setAnimation(0, "animation", true);
      }

      bgContainer.addChild(bgSpine);
    } catch (err) {
      console.warn("Failed to load background Spine animation:", err);
    }
  }
}
