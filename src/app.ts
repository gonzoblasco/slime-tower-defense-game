import { COLS, DT, ROWS } from './data/config';
import { MAPS } from './data/maps';
import type { Ranks } from './data/perks';
import { TOWER_IDS, type TowerId } from './data/towers';
import { Sound } from './audio/sound';
import { Renderer, type View } from './render/renderer';
import * as sim from './sim/game';
import type { Game, GameEvent, TargetMode } from './sim/types';
import { $, Hud, type Action } from './ui/hud';
import { Menu } from './ui/menu';
import { load, starsFor, store } from './ui/save';

const MODES: TargetMode[] = ['first', 'strong', 'close'];

/** Connects the rules to the screen, the speakers and the player. */
export class App {
  game: Game | null = null;
  view: View = { pick: null, selected: null, hover: null, paused: false };
  readonly canvas = $<HTMLCanvasElement>('c');
  readonly renderer = new Renderer(this.canvas);
  private sound = new Sound(() => !!this.game && !this.view.paused);
  private save = load();
  private hud = new Hud(id => this.togglePick(id), a => this.act(a));
  private menu = new Menu($('menu'), this.save, i => this.play(i), () => this.sound.unlock());
  private speed = 1;
  private ended = false;
  private last = performance.now();
  private acc = 0;

  start(): void {
    this.bindInput();
    this.showMenu();
    requestAnimationFrame(now => this.loop(now));
  }

  newGame(mapIndex: number, perks: Ranks): Game {
    this.renderer.effects.clear();
    return this.game = sim.newGame(mapIndex, perks, (e: GameEvent) => { this.renderer.effects.on(e); this.sound.on(e); });
  }

  private showMenu(message?: string): void {
    this.game = null;
    $('app').classList.add('hidden');
    this.menu.show(message);
  }

  private play(mapIndex: number): void {
    this.newGame(mapIndex, { ...this.save.perks });
    Object.assign(this.view, { pick: TOWER_IDS[0], selected: null, hover: null, paused: false });
    this.ended = false;
    this.speed = 1;
    this.hud.reset();
    this.menu.hide();
    $('app').classList.remove('hidden');
    $('bSpeed').textContent = '1x';
    this.refresh();
  }

  private refresh(): void { if (this.game) this.hud.update(this.game, this.view); }

  private togglePick(id: TowerId): void {
    this.view.pick = this.view.pick === id ? null : id;
    this.view.selected = null;
    this.refresh();
  }

  private act(a: Action): void {
    const t = this.view.selected;
    if (!t || !this.game) return;
    if (a === 'up') sim.upgrade(this.game, t);
    if (a === 'sell') { sim.sell(this.game, t); this.view.selected = null; }
    if (a === 'mode') t.mode = MODES[(MODES.indexOf(t.mode) + 1) % MODES.length];
    this.refresh();
  }

  private startWave(): void { if (this.game) { sim.startWave(this.game); this.refresh(); } }

  private bindInput(): void {
    const cv = this.canvas, view = this.view;
    const tileOf = (e: PointerEvent): [number, number] => {
      const r = cv.getBoundingClientRect();
      return [Math.floor((e.clientX - r.left) / r.width * COLS), Math.floor((e.clientY - r.top) / r.height * ROWS)];
    };
    cv.onpointermove = e => view.hover = tileOf(e);
    cv.onpointerleave = () => view.hover = null;
    cv.oncontextmenu = e => e.preventDefault();
    cv.onpointerdown = e => {
      const g = this.game;
      if (!g || view.paused || g.over) return;
      if (e.button === 2) { view.pick = view.selected = null; return this.refresh(); }
      const [x, y] = tileOf(e), t = g.towers.find(t => t.tx === x && t.ty === y);
      if (t) { view.selected = t; view.pick = null; }
      else { if (view.pick) sim.build(g, view.pick, x, y); view.selected = null; }
      this.refresh();
    };
    $('bWave').onclick = () => this.startWave();
    $('bSpeed').onclick = () => { this.speed = this.speed % 3 + 1; $('bSpeed').textContent = this.speed + 'x'; };
    $('bPause').onclick = () => { view.paused = !view.paused; this.refresh(); };
    $('bMute').onclick = () => { this.sound.muted = !this.sound.muted; $('bMute').textContent = this.sound.muted ? 'Sound off' : 'Sound on'; };
    $('bMenu').onclick = () => this.showMenu();
    addEventListener('keydown', e => {
      if (!this.game) return;
      const k = e.key.toLowerCase(), id = TOWER_IDS[+k - 1];
      if (k === ' ') {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        this.startWave();
      } else if (id) { view.pick = id; view.selected = null; this.refresh(); }
      else if (k === 'escape') { view.pick = view.selected = null; this.refresh(); }
      else if (k === 'p') $('bPause').click();
      else if (k === 'u') this.act('up');
      else if (k === 's') this.act('sell');
      else if (k === 't') this.act('mode');
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.game && !this.game.over) { view.paused = true; this.refresh(); }
    });
  }

  private finish(g: Game): void {
    this.ended = true;
    const win = g.over === 'win', won = win ? sim.stars(g) : 0, map = MAPS[g.mapIndex];
    if (won > starsFor(this.save, map.id)) { this.save.stars[map.id] = won; store(this.save); }
    setTimeout(() => {
      if (this.game?.over) this.showMenu(win ? `${map.name} held! ${'★'.repeat(won)}` : `The gate fell on wave ${g.wave}. Try another spot or mix your turrets.`);
    }, 900);
  }

  private loop(now: number): void {
    const dt = Math.min(.1, (now - this.last) / 1000);
    this.last = now;
    const g = this.game;
    if (g) {
      const paused = this.view.paused;
      if (!paused) {
        this.acc += dt * this.speed;
        while (this.acc >= DT) { sim.step(g); this.acc -= DT; }
      }
      this.renderer.draw(g, this.view, paused ? 0 : dt * this.speed);
      this.hud.update(g, this.view);
      if (g.over && !this.ended) this.finish(g);
    }
    requestAnimationFrame(t => this.loop(t));
  }
}
