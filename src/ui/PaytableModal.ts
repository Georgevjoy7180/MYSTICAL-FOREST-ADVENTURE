import { SYMBOLS, SYMBOL_PAYOUTS } from "../math/SlotMath";

/**
 * Manages the Paytable & Game Rules modal popup.
 */
export class PaytableModal {
  private modalContainer: any;

  public create(container: any): void {
    this.modalContainer = new PIXI.Container();
    this.modalContainer.name = "modalContainer";
    this.modalContainer.visible = false;
    this.modalContainer.x = 0;
    this.modalContainer.y = 0;

    const blanket = new PIXI.Graphics();
    blanket.beginFill(0x000000, 0.8);
    blanket.drawRect(0, 0, 1920, 1080);
    blanket.endFill();
    blanket.interactive = true;
    blanket.name = "blanket";
    this.modalContainer.addChild(blanket);

    const reelFrame = new PIXI.Sprite(PIXI.Texture.from("reelFrame.png"));
    reelFrame.x = 229;
    reelFrame.y = 125;
    reelFrame.scale.set(0.5);
    reelFrame.name = "modalpopupFrame";
    this.modalContainer.addChild(reelFrame);

    const popupTitle = new PIXI.Text("PAYTABLE & RULES", {
      fontFamily: "Arial",
      fontSize: 26,
      fontWeight: "bold",
      fill: 0xffd700,
      align: "center",
    });
    popupTitle.anchor.set(0.5, 0);
    popupTitle.x = 635;
    popupTitle.y = 195;
    this.modalContainer.addChild(popupTitle);

    this.createPayoutList();
    this.createRulesSection();

    const closeButton = new PIXI.Sprite(PIXI.Texture.from("Stop_Idle.png"));
    closeButton.name = "CloseButton";
    closeButton.interactive = true;
    closeButton.buttonMode = true;
    closeButton.x = reelFrame.width + 700;
    closeButton.y = 0;
    closeButton.scale.set(0.5);
    reelFrame.addChild(closeButton);

    closeButton.on("pointerover", () => {
      closeButton.tint = 0xaaaaaa;
    });
    closeButton.on("pointerout", () => {
      closeButton.tint = 0xffffff;
    });
    closeButton.on("pointerdown", () => {
      closeButton.tint = 0x888888;
      this.modalContainer.visible = false;
    });
    closeButton.on("pointerup", () => {
      closeButton.tint = 0xffffff;
    });

    container.addChild(this.modalContainer);
  }

  public toggle(): void {
    if (this.modalContainer) {
      this.modalContainer.visible = !this.modalContainer.visible;
    }
  }

  private createPayoutList(): void {
    const headerStyle = {
      fontFamily: "Arial",
      fontSize: 16,
      fontWeight: "bold",
      fill: 0xffd700,
    };
    const rowStyle = {
      fontFamily: "Arial",
      fontSize: 15,
      fill: 0xffffff,
    };

    const payoutsHeader = new PIXI.Text("SYMBOL PAYOUTS (x Bet/Line)", headerStyle);
    payoutsHeader.x = 355;
    payoutsHeader.y = 232;
    this.modalContainer.addChild(payoutsHeader);

    SYMBOLS.forEach((sym, index) => {
      const p = SYMBOL_PAYOUTS[sym.id];
      const lineText = `${sym.name}:  3x=${p[3]}  |  4x=${p[4]}  |  5x=${p[5]}`;
      const text = new PIXI.Text(lineText, rowStyle);

      const col = index < 6 ? 0 : 1;
      const row = index % 6;
      text.x = 355 + col * 290;
      text.y = 260 + row * 28;
      this.modalContainer.addChild(text);
    });
  }

  private createRulesSection(): void {
    const rulesHeader = new PIXI.Text("GAME RULES", {
      fontFamily: "Arial",
      fontSize: 16,
      fontWeight: "bold",
      fill: 0xffd700,
    });
    rulesHeader.x = 355;
    rulesHeader.y = 435;
    this.modalContainer.addChild(rulesHeader);

    const rulesText = new PIXI.Text(
      "• 20 Paylines: Wins pay left to right on adjacent reels.\n" +
        "• Wild: Substitutes for all symbols except Scatter.\n" +
        "• Free Spins: Land Scatters on Reels 1, 3, and 5 to win 10 Free Spins.",
      {
        fontFamily: "Arial",
        fontSize: 14,
        fill: 0xffffff,
        lineHeight: 22,
      }
    );
    rulesText.x = 355;
    rulesText.y = 460;
    this.modalContainer.addChild(rulesText);
  }
}
