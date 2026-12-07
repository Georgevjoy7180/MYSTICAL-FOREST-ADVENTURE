import { SOUND_PATHS } from "../config/gameConfig";
export class AudioManager {
  private spinSound: any;
  private bonusSound: any;
  private buttonSound: any;
  private musicMainSound: any;
  private reelStopSound: any;
  private scatterLandSound: any;
  private wildLandingSound: any;

  public init(): void {
    this.spinSound = new Howl({ src: [SOUND_PATHS.spin] });
    this.bonusSound = new Howl({ src: [SOUND_PATHS.bonus] });
    this.buttonSound = new Howl({ src: [SOUND_PATHS.button] });
    this.musicMainSound = new Howl({
      src: [SOUND_PATHS.musicMain],
      loop: true,
      volume: 0.3,
    });
    this.reelStopSound = new Howl({ src: [SOUND_PATHS.reelStop] });
    this.scatterLandSound = new Howl({ src: [SOUND_PATHS.scatterLand] });
    this.wildLandingSound = new Howl({ src: [SOUND_PATHS.wildLanding] });
  }

  public playMusic(): void {
    this.musicMainSound?.play();
  }

  public playButton(): void {
    this.buttonSound?.play();
  }

  public playSpin(): void {
    this.spinSound?.play();
  }

  public playReelStop(): void {
    this.reelStopSound?.play();
  }

  public playBonus(): void {
    this.bonusSound?.play();
  }

  public playScatterLand(): void {
    this.scatterLandSound?.play();
  }

  public playWildLanding(): void {
    this.wildLandingSound?.play();
  }
}
