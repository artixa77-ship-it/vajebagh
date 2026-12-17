import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { IntroScene } from './scenes/IntroScene';
import { GameplayScene } from './scenes/GameplayScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  loader: { imageLoadType: 'HTMLImageElement' },
  width: 768,
  height: 1281,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  backgroundColor: '#7dd3fc',
  render: {
    antialias: true,
  },
  dom: {
    createContainer: true,
  },
  scene: [BootScene, IntroScene, GameplayScene],
};

new Phaser.Game(config);
