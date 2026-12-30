import { MAPS } from '../data/maps';
import { PERK_MAX, PERKS, type PerkId } from '../data/perks';
import { spentStars, starsFor, store, totalStars, type Save } from './save';

export class Menu {
  private el: HTMLElement;
  private save: Save;

  constructor(el: HTMLElement, save: Save, onPlay: (map: number) => void, onClick: () => void) {
    this.el = el;
    this.save = save;
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      onClick();
      if (b.dataset.map !== undefined) return onPlay(+b.dataset.map);
      if (b.dataset.perk) save.perks[b.dataset.perk as PerkId]++;
      else if (b.hasAttribute('data-reset')) save.perks = { purse: 0, walls: 0, sharp: 0 };
      else return;
      store(save);
      this.show();
    };
  }

  hide(): void { this.el.classList.add('hidden'); }

  show(message = ''): void {
    const save = this.save, total = totalStars(save), free = total - spentStars(save);
    const maps = MAPS.map((m, i) => {
      const locked = total < m.starsNeeded, won = starsFor(save, m.id);
      return `<button data-map="${i}" ${locked ? 'disabled' : ''}>${m.name}<br>${m.waves.length} waves<br>${locked ? `Needs ${m.starsNeeded} star(s)` : '★'.repeat(won) + '☆'.repeat(3 - won)}</button>`;
    });
    const perks = (Object.keys(PERKS) as PerkId[]).map(id => {
      const p = PERKS[id], n = save.perks[id], cost = n + 1;
      return `<button data-perk="${id}" ${n >= PERK_MAX || free < cost ? 'disabled' : ''}>${p.name} ${n}/${PERK_MAX}<br>${p.desc}<br>${n >= PERK_MAX ? 'MAX' : 'Cost ' + cost + '★'}</button>`;
    });
    this.el.classList.remove('hidden');
    this.el.innerHTML = `<h1>GOOWARD</h1><p>Hold the gate against the slimes.</p>${message ? `<p class="msg">${message}</p>` : ''}
      <div class="cards">${maps.join('')}</div>
      <p>Perks · ${free} star(s) to spend</p>
      <div class="cards">${perks.join('')}</div>
      <div class="cards"><button data-reset ${spentStars(save) ? '' : 'disabled'}>Reset perks</button></div>`;
  }
}
