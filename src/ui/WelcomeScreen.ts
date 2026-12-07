import { Spine, TextureAtlas } from "pixi-spine";
import { AtlasAttachmentLoader, SkeletonJson } from "@pixi-spine/runtime-4.0";

const POPUP_BASE_PATH = "Assets/Animations/popup/Popups";

// Displays the popup intro Spine animation, then the Welcome Screen overlay.
export class WelcomeScreen {
  private container: any;
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  public async show(rootContainer: any, onContinue: () => void): Promise<void> {
    this.container = new PIXI.Container();
    this.container.name = "WelcomeScreenContainer";

    // Semi-transparent backdrop to block clicks to the reels underneath
    const backdrop = new PIXI.Graphics();
    backdrop.beginFill(0x000000, 0.45);
    backdrop.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    backdrop.endFill();
    backdrop.interactive = true;
    this.container.addChild(backdrop);

    rootContainer.addChild(this.container);

    // Play the popup intro Spine animation before showing the welcome screen
    await this.playIntroAnimation();

    this.showWelcomeContent(rootContainer, onContinue);
  }

  private async playIntroAnimation(): Promise<void> {
    try {
      const [skeletonRaw, atlasText, atlasTexture] = await Promise.all([
        PIXI.Assets.load(`${POPUP_BASE_PATH}.json`),
        fetch(`${POPUP_BASE_PATH}.atlas`).then((r) => r.text()),
        PIXI.Assets.load(`${POPUP_BASE_PATH}.png`),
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

      const spineAnim = new Spine(spineData);
      spineAnim.x = this.app.screen.width / 2;
      spineAnim.y = this.app.screen.height / 2;
      spineAnim.scale.set(0.5);
      spineAnim.eventMode = "none";

      const introAnim = "EntrytoFreeSpins_intro";
      if (!spineAnim.state.hasAnimation(introAnim)) {
        return;
      }

      this.container.addChild(spineAnim);

      await new Promise<void>((resolve) => {
        spineAnim.state.addListener({
          complete: () => {
            if (spineAnim.state.hasAnimation("EntrytoFreeSpins_loop")) {
              spineAnim.state.setAnimation(0, "EntrytoFreeSpins_loop", true);
            }
            resolve();
          },
        });
        spineAnim.state.setAnimation(0, introAnim, false);
      });
    } catch (err) {
      console.warn("Failed to play popup intro animation:", err);
    }
  }

  private showWelcomeContent(rootContainer: any, onContinue: () => void): void {
    // Welcome screen graphic from Assets/welcome-screen
    const welcomeSprite = PIXI.Sprite.from("Assets/welcome-screen/logo.png");
    welcomeSprite.anchor.set(0.5);
    welcomeSprite.x = this.app.screen.width / 2;
    welcomeSprite.y = this.app.screen.height / 2 - 20;
    const fitWelcomeSprite = (): void => {
      const texW = welcomeSprite.texture.width;
      const texH = welcomeSprite.texture.height;
      if (texW > 1 && texH > 1) {
        const scale = Math.min(
          (this.app.screen.width * 0.55) / texW,
          (this.app.screen.height * 0.5) / texH
        );
        welcomeSprite.scale.set(scale);
      }
    };
    if (welcomeSprite.texture.baseTexture.valid) {
      fitWelcomeSprite();
    } else {
      welcomeSprite.texture.baseTexture.once("loaded", fitWelcomeSprite);
    }
    welcomeSprite.name = "WelcomeScreenGraphic";
    this.container.addChild(welcomeSprite);

    // Interactive Continue button
    const continueTextures = {
      idle: PIXI.Texture.from("Assets/welcome-screen/Continue_Button_Idle.png"),
      hover: PIXI.Texture.from("Assets/welcome-screen/Continue_Button_Hover.png"),
      pressed: PIXI.Texture.from("Assets/welcome-screen/Continue_Button_Pressed.png"),
    };

    const continueButton = new PIXI.Sprite(continueTextures.idle);
    continueButton.name = "ContinueButton";
    continueButton.anchor.set(0.5);
    continueButton.scale.set(0.55);
    continueButton.x = this.app.screen.width / 2;
    continueButton.y = this.app.screen.height * 0.77;
    continueButton.interactive = true;
    continueButton.buttonMode = true;
    this.container.addChild(continueButton);

    continueButton.on("pointerover", () => {
      continueButton.texture = continueTextures.hover;
    });
    continueButton.on("pointerout", () => {
      continueButton.texture = continueTextures.idle;
    });
    continueButton.on("pointerdown", () => {
      continueButton.texture = continueTextures.pressed;
    });
    continueButton.on("pointerup", () => {
      continueButton.texture = continueTextures.idle;
      this.hide(rootContainer);
      onContinue();
    });
  }

  private hide(rootContainer: any): void {
    if (this.container) {
      rootContainer.removeChild(this.container);
      this.container.destroy({ children: true });
      this.container = null;
    }
  }
}
