import Phaser from 'phaser';
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.image('bg_garden','assets/play/intro0.png');
    this.load.image('pickers','assets/play/intro1.png');
  }

  create(): void {
    this.generateTextures();
    this.loadFonts().then(() => this.scene.start('Intro'));
  }

  /** Soft particles (dot), pool rings, and a radial glow halo. */
  private generateTextures(): void {
    if (!this.textures.exists('dot')) {
      const g = this.make.graphics({}, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(4, 4, 4);
      g.generateTexture('dot', 8, 8);
      g.destroy();
    }

    if (!this.textures.exists('ring')) {
      const g = this.make.graphics({}, false);
      g.lineStyle(3, 0xffffff, 1);
      g.strokeCircle(16, 16, 14);
      g.generateTexture('ring', 32, 32);
      g.destroy();
    }

  }

  /** Ensure Vazirmatn is ready before any Phaser text is created. */
  private loadFonts(): Promise<unknown> {
    if (!('fonts' in document)) return Promise.resolve();
    return document.fonts
      .load('700 32px Vazirmatn', 'واژه باغ')
      .then(() => document.fonts.ready)
      .catch(() => undefined);
  }
}
