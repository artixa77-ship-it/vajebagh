import Phaser from 'phaser';
import { REF } from '../data/config';

/** Full garden background (depth 0), cover-scaled to fill the reference space. */
export function addBackground(scene: Phaser.Scene, key = 'bg_garden'): void {
  const img = scene.add.image(0, 0, key).setOrigin(0, 0).setDepth(0);
  const src = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const scale = Math.max(REF.width / src.width, REF.height / src.height);
  img.setScale(scale);
  img.setPosition((REF.width - src.width * scale) / 2, (REF.height - src.height * scale) / 2);
}

/** Two sprays aligned with the painted nozzle in the intro garden. */
export function addIntroFountain(scene: Phaser.Scene): void {
  for (const [y, speed, spread] of [[803, 299, 4], [803, 241, 11]]) {
    scene.add.particles(REF.width / 2, y, 'dot', {
      angle: { min: 270 - spread, max: 270 + spread },
      speed: { min: speed * .88, max: speed },
      gravityY: 515,
      lifespan: 2100 * speed / 515,
      scale: { start: .65, end: .25 },
      alpha: { start: .75, end: .08 },
      tint: [0xffffff, 0x9deaff, 0xcdf7ff],
      frequency: 16,
      quantity: 2,
    }).setDepth(10);
    scene.add.particles(REF.width / 2, y + 37, 'ring', {
      speed: 0, lifespan: 1300, frequency: 460,
      scaleX: { start: .2, end: 2.4 },
      scaleY: { start: .06, end: .48 },
      alpha: { start: .8, end: 0 },
    }).setDepth(10);
  }
}
