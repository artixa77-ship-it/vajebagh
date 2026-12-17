import type Phaser from 'phaser';
import { ensureAudio, sfx } from '../audio';
import { GARDENS, totalBeds } from '../data/gardens';
import { Save } from '../data/save';
import { toFa } from '../util';

export function gardenTitle(scene:Phaser.Scene,name:string,subtitle:string,mode:'level'|'map'|'intro'){
  const wrap=document.createElement('div');
  wrap.className='plaque-wrap '+mode;
  wrap.dir='rtl';
  const heading=document.createElement('h1');
  heading.textContent=name;
  if(name.length>10)heading.className='long-name';
  if(subtitle){
    const detail=document.createElement('small');
    detail.textContent=subtitle;
    heading.append(detail);
  }
  wrap.append(heading);
  scene.add.dom(384,mode==='intro'?137:mode==='map'?92:77,wrap).setName(mode+'Title').setDepth(105).pointerEvents='none';
}

function screen(scene: Phaser.Scene, className: string) {
  const root = document.createElement('section');
  root.className = 'journey ' + className;
  root.dir = 'rtl';
  scene.add.dom(384, 640, root).setDepth(100);
  return root;
}

// Keep the curtain outside the scene so it stays opaque while the next texture loads.
function travel(scene: Phaser.Scene, index?: number) {
  if (document.querySelector('.sky-curtain')) return;
  ensureAudio();
  sfx.whoop();
  const sky = document.createElement('div');
  sky.className = 'sky-curtain';
  for (let i = 0; i < 8; i++) {
    const cloud = document.createElement('i');
    cloud.style.top = Math.floor(i / 2) * 25 - 6 + '%';
    cloud.style.setProperty('--from', i % 2 ? '135%' : '-135%');
    cloud.style.setProperty('--rise', (i < 4 ? '-' : '') + ((i % 3) + 1) * 25 + '%');
    cloud.style.transitionDelay = (i % 3) * 45 + 'ms';
    sky.append(cloud);
  }
  scene.game.canvas.parentElement!.append(sky);
  sky.getBoundingClientRect();
  sky.classList.add('closed');
  scene.time.delayedCall(690, () => scene.scene.restart({ index, arriving: true }));
}

export function revealGarden(scene: Phaser.Scene) {
  const sky = document.querySelector('.sky-curtain');
  if (!sky) return;
  scene.time.delayedCall(160, () => {
    sky.classList.remove('closed');
    window.setTimeout(() => sky.remove(), 760);
  });
}

export function showGarden(scene: Phaser.Scene, max: number, save: Save) {
  const garden = Math.floor(max / 10);
  const chapter = GARDENS[garden];
  const root = screen(scene, 'garden-stop');
  gardenTitle(scene,chapter.name,chapter.city,'map');
  const best = chapter.beds.reduce((sum, _, i) => sum + (save.stars?.[garden * 10 + i] ?? 0), 0);
  root.innerHTML = `
    <button class="home-tree" aria-label="خانه"><svg width="48" height="48" viewBox="0 0 24 24" fill="ivory"><path d="M2 11L12 2L22 11V13H20V22H14V15H10V22H4V13H2Z"/></svg></button>

    <span class="star-count">★ ${toFa(best)}</span>
    <div class="footprint"></div><div class="host" role="img" aria-label="راهنمای ${chapter.city}"></div>
    <div class="wood-panel"><h2>مرحله‌های باغ</h2><div class="stops"></div></div>`;
  root.querySelector('button')!.onclick = () => scene.scene.start('Intro');
  const host = root.querySelector<HTMLElement>('.host')!;
  host.style.backgroundPosition = (garden % 3) * 50 + '% ' + Math.floor(garden / 3) * 50 + '%';
  const stops = root.querySelector('.stops')!;
  chapter.beds.forEach((_, i) => {
    const id = garden * 10 + i;
    const b = document.createElement('button');
    b.disabled = id > max;
    const stars = save.stars?.[id];
    b.setAttribute(
      'aria-label',
      'مرحله ' + toFa(i + 1) + (stars === undefined ? '' : '، ' + toFa(stars) + ' ستاره'),
    );
    if (id === max && !save.finished) b.className = 'current';
    b.innerHTML =
      toFa(i + 1) +
      (b.disabled
        ? '<i></i>'
        : '<small>' + [0, 1, 2].map((n) => (n < (stars ?? 0) ? '★' : '☆')).join('') + '</small>');
    b.onclick = () => {
      ensureAudio();
      scene.scene.restart({ index: id });
    };
    stops.append(b);
  });
}

export function celebrate(
  scene: Phaser.Scene,
  current: number,
  score: number,
  errors: number,
  hints: number,
) {
  const final = current === totalBeds() - 1;
  const boundary = current % 10 === 9;
  scene.children.getChildren().forEach(obj=>{if(obj.name==='levelTitle')obj.destroy();});
  const root = screen(scene, 'celebration');
  root.style.backgroundImage = 'url(./assets/play/scene' + Math.floor(current / 10) + '.png)';
  root.innerHTML = `
    <div class="prizes" aria-label="${toFa(score)} از ۳ ستاره">
      ${[0, 1, 2].map((i) => '<i class="' + (i < score ? 'won' : '') + '"></i>').join('')}
    </div>
    <div class="champion"></div>
    <div class="wood-panel">
      <h2>بردی!</h2>
      <strong>${final ? 'هر ۹ باغ را کامل کردی!' : boundary ? 'این باغ را کامل کردی!' : ['خسته نباشی!', 'آفرین!', 'خیلی خوب بود!', 'عالی بود!'][score]}</strong>
      <p>${toFa(errors)} خطا　•　${toFa(hints)} راهنما</p>
      <button class="forward">${final ? 'باغ من' : boundary ? 'باغ بعدی' : 'مرحله بعد'}</button>
      <button class="back-home">منوی اصلی</button>
    </div>`;
  for (let i = 0; i < 44; i++) {
    const petal = document.createElement('b');
    petal.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;background:' +
      ['#ff3862', '#ffd526', '#2ccd96', '#ff8d22', '#75dbff'][i % 5] +
      ';animation-delay:' +
      Math.random() * 1.8 +
      's';
    root.append(petal);
  }
  root.querySelector<HTMLButtonElement>('.forward')!.onclick = () =>
    travel(scene, boundary ? undefined : current + 1);
  root.querySelector<HTMLButtonElement>('.back-home')!.onclick = () => scene.scene.start('Intro');
}
