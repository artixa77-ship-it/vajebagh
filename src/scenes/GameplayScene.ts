import { gardenTitle, celebrate, revealGarden, showGarden } from '../ui/GardenJourney';
import { rating } from '../data/rating';
import Phaser from 'phaser';
import { FONT } from '../data/config';
import { GARDENS, totalBeds, locate } from '../data/gardens';
import { loadSave, persist } from '../data/save';
import { isBonusWord } from '../data/dictionary';
import { ensureAudio, setMuted, sfx } from '../audio';
import { shuffled, toFa } from '../util';

const sheets = ['fruit', 'wood', 'tools', 'wheel', 'branches', 'rope'];
const allWords = new Set(GARDENS.flatMap((g) => g.beds.flatMap((b) => b.words)));
const slots = [
  [-53, 0],
  [53, 0],
  [0, -9],
  [-30, -41],
  [30, -41],
  [0, -70],
];
type Point = { x: number; y: number };

export class GameplayScene extends Phaser.Scene {
  constructor() {
    super('Gameplay');
  }

  preload() {
    const garden = Math.floor((loadSave().unlocked - 1) / 10);
    const key = 'scene' + garden;
    if (!this.textures.exists(key)) this.load.image(key, 'assets/play/' + key + '.png');
    if (this.textures.exists('wood')) return;
    const label = this.label(384, 640, 'در حال آماده‌سازی باغ…', 36);
    const progress = (p: number) => label.setText('آماده‌سازی باغ  ' + toFa(Math.round(p * 100)) + '٪');
    this.load.on('progress', progress);
    this.load.once('complete', () => {
      this.load.off('progress', progress);
      label.destroy();
    });
    for (const key of sheets) this.load.image(key, 'assets/play/' + key + '.png');
  }

  private label(x: number, y: number, text: string, size: number, color = '#fff9da') {
    return this.add
      .text(x, y, text, {
        fontFamily: FONT,
        fontSize: size + 'px',
        fontStyle: 'bold',
        color,
        padding: { x: 6, y: 8 },
        rtl: true,
      })
      .setOrigin(0.5);
  }

  private frame(key: string, name: string, x: number, y: number, w: number, h: number) {
    const texture = this.textures.get(key);
    if (!texture.has(name)) texture.add(name, 0, x, y, w, h);
  }

  private frames() {
    this.frame('fruit', 'apple', 367, 1746, 224, 242);
    this.frame('fruit', 'basket', 394, 230, 940, 640);
    this.frame('branches', 'twig', 95, 1462, 230, 270);
    this.frame('tools', 'hint', 177, 1730, 360, 346);
    this.frame('tools', 'shuffle', 1242, 1790, 248, 248);
    this.frame('tools', 'flowers', 0, 1860, 550, 444);
    this.frame('wheel', 'plate', 19, 599, 1690, 1690);
    this.frame('rope', 'arch', 60, 344, 1610, 1186);
    this.frame('wood', '3', 424, 512, 880, 328);
    this.frame('wood', '4', 286, 990, 1156, 328);
    this.frame('wood', '5', 151, 1465, 1426, 328);
  }

  create({ index }: { index?: number } = {}) {
    this.frames();
    const save = loadSave();
    setMuted(!save.sound);
    const max = Math.min(totalBeds() - 1, save.unlocked - 1);
    const current = index ?? max;
    const { garden, bed } = locate(current);
    const chapter = GARDENS[garden];
    const bg = this.add.image(384, 640, 'scene' + garden);
    bg.setScale(Math.max(768 / bg.width, 1281 / bg.height));
    revealGarden(this);
    if (index === undefined) {
      showGarden(this, max, save);
      return;
    }
    for (const asset of ['cheer', 'panel', 'stars', 'buttons']) {
      new Image().src = './assets/play/' + asset + '.png';
    }
    const puzzle = chapter.beds[bed];
    const words = puzzle.words;
    const letters = shuffled(puzzle.letters);
    const active = current === max && !save.finished;
    const previous = active && save.progress?.level === current ? save.progress : null;
    const found = new Set(previous?.found.filter((w) => words.includes(w)));
    const revealed = new Set(previous?.revealed);
    let errors = previous?.errors ?? 0;
    const bonus = new Set(previous?.bonus);
    const store = () => {
      if (!active) return;
      save.progress = {
        level: current,
        errors,
        found: [...found],
        revealed: [...revealed],
        bonus: [...bonus],
      };
      persist(save);
    };
    let locked = false;
    const pill = (x: number, y: number, w: number, h: number) => {
      this.add
        .graphics()
        .fillStyle(0x103953, 0.94)
        .lineStyle(3, 0xffdb87)
        .fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2)
        .strokeRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
    };
    gardenTitle(this,chapter.name,'مرحله '+toFa(bed+1)+' از ۱۰','level');
    pill(76, 60, 118, 65);
    this.label(76, 60, 'مراحل', 29)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (!locked) this.scene.restart({ index: undefined });
      });
    pill(685, 60, 144, 65);
    const coins = this.label(685, 60, toFa(save.coins) + ' سکه', 24, '#ffda78');
    const reward = (n: number) => {
      if (active) {
        save.coins += n;
        coins.setText(toFa(save.coins) + ' سکه');
        store();
      }
    };

    this.add.image(384, 405, 'rope', 'arch').setDisplaySize(758, 557);
    const rows = Math.ceil(words.length / 2);
    const tiles = words.map((word, i) => {
      const x = i === words.length - 1 && i % 2 === 0 ? 384 : i % 2 === 0 ? 550 : 218;
      const y = 188 + Math.floor(i / 2) * 77;
      const step = 57;
      this.add.image(x, y, 'wood', String(word.length)).setDisplaySize(step * word.length + 14, 70);
      return [...word].map((ch, j) =>
        this.label(x + ((word.length - 1) / 2 - j) * step, y, ch, 37).setVisible(
          found.has(word) || revealed.has(word + ':' + j),
        ),
      );
    });

    const fruit = words.map((_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const row = Math.floor(i / 2);
      const x = 384 + side * (row === 1 ? 237 : 292);
      const y = 425 + row * 108 - (3 - rows) * 18;
      const stem = this.add
        .image(x, y - 31, 'branches', 'twig')
        .setDisplaySize(109, 128)
        .setFlipX(side === 1);
      stem.setCrop(0, 0, 230, 123);
      this.add
        .line(0, 0, 384 + side * 334, y - 54, x, y - 56, 0x68401c)
        .setOrigin(0)
        .setLineWidth(4)
        .setDepth(0);
      const apple = this.add.image(x, y, 'fruit', 'apple').setDisplaySize(81, 87).setDepth(1);
      const sway = this.tweens.add({
        targets: apple,
        angle: { from: -5, to: 5 },
        duration: 1250 + i * 120,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      return { apple, sway, stem };
    });
    this.add.ellipse(384, 707, 254, 36, 0x491e09, 0.3);
    this.add.image(384, 616, 'fruit', 'basket').setDisplaySize(292, 199);
    const rim = this.add.image(384, 616, 'fruit', 'basket').setDisplaySize(292, 199).setDepth(4);
    rim.setCrop(0, 304, 940, 336);
    const harvest = (i: number, order: number, animate: boolean) => {
      const { apple, sway, stem } = fruit[i];
      sway.stop();
      const [dx, dy] = slots[order];
      const x = 384 + dx,
        y = 588 + dy;
      const startX = apple.x,
        startY = apple.y;
      apple.setDepth(2).setAngle(dx / 5);
      if (!animate) {
        apple.setPosition(x, y).setDisplaySize(65, 70);
        return;
      }
      this.tweens.add({
        targets: stem,
        angle: 16 * Math.sign(dx || 1),
        duration: 125,
        yoyo: true,
        ease: 'Sine.out',
      });
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 620,
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 0;
          apple
            .setPosition(startX + (x - startX) * t, startY + (y - startY) * t - 4 * 125 * t * (1 - t))
            .setAngle((x - startX) * 0.32 * Math.sin(Math.PI * t) + dx / 5)
            .setDisplaySize(81 - 16 * t, 87 - 17 * t);
        },
        onComplete: () => {
          this.tweens.add({ targets: apple, y: y - 14, duration: 104, yoyo: true, ease: 'Quad.out' });
          this.tweens.add({ targets: rim, y: 621, duration: 90, yoyo: true });
          const spark = this.add
            .particles(x, y, 'dot', {
              speed: { min: 60, max: 155 },
              lifespan: 450,
              gravityY: 300,
              tint: 0xffe270,
              scale: { start: 1, end: 0 },
              emitting: false,
            })
            .setDepth(5);
          spark.explode(15);
          this.time.delayedCall(500, () => spark.destroy());
        },
      });
    };
    [...found].forEach((w, i) => harvest(words.indexOf(w), i, false));

    for (const side of [-1, 1])
      this.add
        .image(384 + side * 260, 1179, 'tools', 'flowers')
        .setDisplaySize(260, 210)
        .setFlipX(side === 1);
    this.add.image(384, 1008, 'wheel', 'plate').setDisplaySize(526, 526);
    const line = this.add.graphics();
    const nodes = letters.map((ch, i) => {
      const angle = (Math.PI * 2 * i) / letters.length - Math.PI / 2;
      const x = 384 + Math.cos(angle) * 161,
        y = 1008 + Math.sin(angle) * 161;
      const apple = this.add.image(x, y, 'fruit', 'apple').setDisplaySize(133, 144);
      const label = this.label(x, y + 4, ch, 60, '#482007');
      return { x, y, apple, label };
    });
    pill(384, 734, 258, 58);
    const preview = this.label(384, 734, '', 31).setDepth(6);
    const idle = () => preview.setText(toFa(found.size) + ' از ' + toFa(words.length) + ' واژه');
    idle();
    let reset: Phaser.Time.TimerEvent | undefined;
    const say = (message: string) => {
      reset?.remove();
      preview.setText(message);
      reset = this.time.delayedCall(1250, idle);
    };
    const complete = () => {
      locked = true;
      if (active) {
        save.progress = null;
        if (current + 1 === totalBeds()) save.finished = true;
        else save.unlocked = current + 2;
      }
      const stars = rating(errors, revealed.size);
      save.stars ??= {};
      save.stars[current] = Math.max(stars, save.stars[current] ?? 0);
      persist(save);
      this.time.delayedCall(1060, () => {
        sfx.win();
        celebrate(this, current, stars, errors, revealed.size);
      });
    };
    const solve = (i: number) => {
      const word = words[i];
      found.add(word);
      tiles[i].forEach((t) => t.setVisible(true));
      harvest(i, found.size - 1, true);
      reward(10);
      sfx.success();
      say(word + ' ✓');
      if (found.size === words.length) complete();
    };
    const confirm = this.add.circle(384, 1008, 49, 0x0b7056).setStrokeStyle(4, 0xffdc89).setVisible(false);
    const tick = this.label(384, 1008, '✓', 48).setVisible(false);
    const showConfirm = (visible: boolean) => {
      confirm.setVisible(visible);
      tick.setVisible(visible);
    };
    let dragged = false;
    let path: number[] = [];
    let pointer = -1;
    const word = () => path.map((i) => letters[i]).join('');
    const clear = () => {
      path = [];
      pointer = -1;
      line.clear();
      showConfirm(false);
      nodes.forEach((n) => n.apple.clearTint());
    };
    const submit = () => {
      const guess = word();
      clear();
      const i = words.indexOf(guess);
      if (guess.length < 2) {
        idle();
        return;
      }
      if (found.has(guess) || bonus.has(guess)) {
        sfx.dup();
        say('تکراری');
      } else if (i >= 0) solve(i);
      else if (isBonusWord(guess) || allWords.has(guess)) {
        bonus.add(guess);
        reward(5);
        sfx.success();
        say(active ? '۵ سکهٔ جایزه' : 'واژهٔ اضافه');
      } else {
        errors++;
        store();
        sfx.error();
        say('دوباره تلاش کن');
      }
    };
    const hit = ({ x, y }: Point) => nodes.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 64);
    const visit = (i: number) => {
      if (i < 0 || path[path.length - 1] === i) return;
      if (path[path.length - 2] === i) nodes[path.pop()!].apple.clearTint();
      else if (!path.includes(i)) {
        path.push(i);
        nodes[i].apple.setTint(0xafff97);
        sfx.select(path.length - 1);
      }
      preview.setText(word());
    };
    let last: Point = { x: 0, y: 0 };
    const move = (p: Phaser.Input.Pointer) => {
      if (pointer !== p.id) return;
      const count = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 16);
      for (let j = 1; j <= count; j++) {
        const i = hit({ x: last.x + ((p.x - last.x) * j) / count, y: last.y + ((p.y - last.y) * j) / count });
        if (i >= 0 && i !== path[path.length - 1]) dragged = true;
        visit(i);
      }
      last = { x: p.x, y: p.y };
      const points = [...path.map((i) => nodes[i]), last];
      line
        .clear()
        .lineStyle(19, 0x633312, 0.85)
        .strokePoints(points)
        .lineStyle(11, 0xffed86)
        .strokePoints(points);
    };
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (locked || pointer !== -1) return;
      if (hit(p) < 0) {
        if (path.length && Math.hypot(p.x - 384, p.y - 1008) < 53) submit();
        else if (path.length) {
          clear();
          idle();
        }
        return;
      }
      dragged = false;
      showConfirm(false);
      ensureAudio();
      reset?.remove();
      pointer = p.id;
      last = { x: p.x, y: p.y };
      visit(hit(p));
      move(p);
    });
    this.input.on('pointermove', move);
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (pointer !== p.id) return;
      move(p);
      if (dragged) submit();
      else {
        pointer = -1;
        showConfirm(true);
        line
          .clear()
          .lineStyle(12, 0xffed86)
          .strokePoints(path.map((i) => nodes[i]));
      }
    });
    this.input.on('pointerupoutside', () => {
      clear();
      idle();
    });
    this.add
      .image(676, 995, 'tools', 'shuffle')
      .setDisplaySize(148, 148)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (locked || pointer !== -1) return;
        clear();
        idle();
        ensureAudio();
        sfx.select(2);
        let mixed = shuffled(letters);
        if (mixed.join('') === letters.join('')) mixed = [...letters.slice(1), letters[0]];
        nodes.forEach((n, i) => {
          letters[i] = mixed[i];
          n.label.setText(mixed[i]);
        });
        this.tweens.add({
          targets: nodes.map((n) => n.apple),
          angle: 360,
          duration: 340,
          ease: 'Sine.out',
          onComplete: () => nodes.forEach((n) => n.apple.setAngle(0)),
        });
      });
    this.add
      .image(92, 975, 'tools', 'hint')
      .setDisplaySize(181, 174)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (locked || pointer !== -1) return;
        clear();
        idle();
        ensureAudio();
        if (active && save.coins < 25) {
          say('سکه کافی نیست');
          return;
        }
        const i = words.findIndex((w) => !found.has(w));
        const j = tiles[i].findIndex((t) => !t.visible);
        tiles[i][j].setVisible(true);
        revealed.add(words[i] + ':' + j);
        reward(-25);
        sfx.hint();
        if (tiles[i].every((t) => t.visible)) solve(i);
      });
    pill(92, 1080, 135, 49);
    this.label(92, 1080, active ? '۲۵ سکه' : 'راهنما', 23);
    pill(676, 1080, 136, 49);
    this.label(676, 1080, 'جابه‌جایی', 22);
    this.cameras.main.fadeIn(250);
  }
}
