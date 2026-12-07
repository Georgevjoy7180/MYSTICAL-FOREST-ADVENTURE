export class Preloader {
  private container: any;
  private app: any;

  constructor(app: any, rootContainer: any) {
    this.app = app;
    this.container = new PIXI.Container();
    this.container.name = "PreloaderContainer";
    rootContainer.addChild(this.container);
  }

  public start(onComplete: () => void): void {
    this.createBackground();
    this.createLogo();

    const { loadingText, loadingBarFill, fullBarWidth } = this.createLoadingBar();

    this.animateProgress(loadingBarFill, fullBarWidth, () => {
      loadingText.visible = false;
      this.showEnterPrompt(onComplete);
    });
  }

  private createBackground(): void {
    const bg = new PIXI.Sprite(PIXI.Texture.from("Loading_Screen_Background"));
    bg.width = this.app.screen.width;
    bg.height = this.app.screen.height;
    bg.name = "preloaderBackground";
    this.container.addChild(bg);
  }

  private createLogo(): void {
    const logo = new PIXI.Sprite(PIXI.Texture.from("Game_Logo"));
    logo.anchor.set(0.5);
    logo.scale.set(0.5);
    logo.x = this.app.screen.width / 2;
    logo.y = this.app.screen.height / 2 - 100;
    logo.name = "gameLogo";
    this.container.addChild(logo);
  }

  private createLoadingBar() {
    const centerX = this.app.screen.width / 2;
    const centerY = this.app.screen.height / 2;

    const loadingText = new PIXI.Sprite(PIXI.Texture.from("Loading..._text"));
    loadingText.anchor.set(0.5, 0);
    loadingText.x = centerX;
    loadingText.y = centerY + 200;
    loadingText.name = "loadingText";
    this.container.addChild(loadingText);

    const barEmpty = new PIXI.Sprite(PIXI.Texture.from("Loading_bar_empty_1"));
    barEmpty.x = centerX - barEmpty.width / 2;
    barEmpty.y = centerY + 100;
    barEmpty.name = "loadingBarEmpty";
    this.container.addChild(barEmpty);

    const barDesign = new PIXI.Sprite(PIXI.Texture.from("Loading_bar_design_3"));
    barDesign.x = barEmpty.x;
    barDesign.y = barEmpty.y;
    barDesign.name = "loadingBarDesign";
    this.container.addChild(barDesign);

    const loadingBarFill = new PIXI.Sprite(PIXI.Texture.from("Loading_bar_fill_2"));
    loadingBarFill.x = barEmpty.x;
    loadingBarFill.y = barEmpty.y;
    loadingBarFill.width = 0;
    loadingBarFill.name = "loadingBarFill";
    this.container.addChild(loadingBarFill);

    return { loadingText, loadingBarFill, fullBarWidth: barEmpty.width };
  }

  private animateProgress(
    barFill: any,
    fullWidth: number,
    onDone: () => void
  ): void {
    let progress = 0;
    const timer = setInterval(() => {
      progress += 1;
      barFill.width = (fullWidth * progress) / 100;

      if (progress >= 100) {
        clearInterval(timer);
        onDone();
      }
    }, 10);
  }

  private showEnterPrompt(onComplete: () => void): void {
    const enterText = new PIXI.Text("Click to Enter Game", {
      fontFamily: "Arial",
      fontSize: 24,
      fill: 0xffffff,
      align: "center",
    });
    enterText.anchor.set(0.5);
    enterText.x = this.app.screen.width / 2;
    enterText.y = this.app.screen.height / 2 + 215;
    enterText.name = "continueText";
    this.container.addChild(enterText);

    gsap.to(enterText.scale, {
      x: 1.2,
      y: 1.2,
      duration: 0.5,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut",
    });

    this.app.stage.interactive = true;
    this.app.stage.once("pointerdown", () => {
      this.container.visible = false;
      onComplete();
    });
  }
}
