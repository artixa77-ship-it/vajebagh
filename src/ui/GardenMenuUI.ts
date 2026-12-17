import type Phaser from 'phaser';
import { REF } from '../data/config';

export class GardenMenuUI {
  constructor(scene: Phaser.Scene, music: boolean, changeMusic: (enabled: boolean) => void, start: () => void) {
    const menu = document.createElement('div');
    menu.className = 'intro';
    menu.dir = 'rtl';
    menu.style.width = REF.width + "px";
    menu.style.height = REF.height + "px";
    menu.innerHTML = `
      <button class="gear" aria-label="تنظیمات بازی" disabled>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>
          <circle cx="12" cy="12" r="8" stroke-width="4" stroke-dasharray="3.28 3"/>
        </svg>
      </button>
      <button class="mute">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/>
          <path class="waves" d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>
          <path class="cross" d="M16 9l6 6m0-6-6 6"/>
        </svg>
      </button>
      <div class="choices">
        <button class="solo"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/></svg>بازی تک‌نفره</button>
        <button class="online" disabled>بازی آنلاین <small>به‌زودی</small></button>
      </div>`;
    scene.add.dom(0, 0, menu).setOrigin(0).setDepth(90).pointerEvents = 'none';
    const button = (name: string) => menu.querySelector<HTMLButtonElement>('.' + name)!;
    const toggle = button('mute');
    const renderMusic = () => {
      toggle.title = music ? 'قطع موسیقی' : 'پخش موسیقی';
      toggle.setAttribute('aria-label', toggle.title);
      toggle.classList.toggle('muted', !music);
    };
    renderMusic();
    toggle.onclick = () => {
      music = !music;
      changeMusic(music);
      renderMusic();
    };
    button('solo').onclick = start;
  }
}
