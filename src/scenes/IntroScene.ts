import Phaser from 'phaser';
import { addBackground, addIntroFountain } from './decor';
import { gardenTitle } from '../ui/GardenJourney';
import { GardenMenuUI } from '../ui/GardenMenuUI';
import { loadSave, persist } from '../data/save';
import { setMuted } from '../audio';

export class IntroScene extends Phaser.Scene {
  constructor() {
    super('Intro');
  }

  create(): void {
    addBackground(this);
    addIntroFountain(this);
    const pickers = this.textures.get('pickers');
    for (const i of [0,1]) {
      const key='crew'+i;
      if(!pickers.has(key))pickers.add(key,0,i*512,0,512,1536);
      const crew=this.add.image(i?771:-3,1210,'pickers',key).setOrigin(i,1).setDisplaySize(370,944).setDepth(20);
      this.tweens.add({targets:crew,angle:(i?-1:1)*.65,duration:2600+i*550,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    }
    this.add.particles(0,0,'dot',{x:{min:60,max:710},y:{min:520,max:1120},speedY:{min:-70,max:-22},
      speedX:{min:-18,max:18},frequency:130,lifespan:2300,alpha:{start:.9,end:0},tint:0xffe47c,
      scale:{start:1,end:.15},blendMode:Phaser.BlendModes.ADD}).setDepth(25);
    gardenTitle(this,'واژه‌باغ','','intro');
    this.cameras.main.fadeIn(400, 18, 61, 80);

    const save = loadSave();
    const music = new Audio('assets/audio/intro.mp3');
    music.loop = true;
    music.volume = 0.5;
    const listeners = new AbortController();
    const syncMusic = () => {
      if (!save.music || document.hidden) {
        music.pause();
      } else if (music.paused) {
        void music.play().catch((error) => {
          if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn(error);
        });
      }
    };
    // Retry blocked autoplay on a trusted gesture, including taps on DOM buttons.
    for (const event of ['pointerdown', 'touchend', 'keydown', 'visibilitychange']) {
      document.addEventListener(event, syncMusic, { signal: listeners.signal, capture: true });
    }
    setMuted(!save.sound);
    syncMusic();
    new GardenMenuUI(
      this,
      save.music,
      (enabled) => {
        save.music = enabled;
        persist(save);
        syncMusic();
      },
      () => this.scene.start('Gameplay', { index: undefined }),
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      listeners.abort();
      music.pause();
    });
  }
}
