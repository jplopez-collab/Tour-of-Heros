import { Component, OnInit } from '@angular/core';
import { IPlexTableColumns } from '@andes/plex';
import { Plex } from '@andes/plex';

import { Hero } from '../hero';
import { HeroService } from '../hero.service';

function isHeroSortKey(key: string): key is keyof Hero {
  return key === 'id' || key === 'name' || key === 'heroClass';
}

@Component({
  selector: 'app-heroes',
  templateUrl: './heroes.component.html',
  styleUrls: ['./heroes.component.css']
})


export class HeroesComponent implements OnInit {
  heroes: Hero[] = [];
  filteredHeroes: Hero[] = [];
  selectedHero: Hero | null = null;
  private nameSearchTerm = '';
  private classSearchTerm = '';
  private sortKey: keyof Hero | null = null;
  private sortOrder: 'ASC' | 'DESC' = 'ASC';

  constructor(private heroService: HeroService, private plex: Plex) { }

  ngOnInit(): void {
    this.getHeroes();
  }

  getHeroes(): void {
    this.heroService.getHeroes()
      .subscribe(heroes => {
        this.heroes = heroes;
        this.applyHeroFilters();
      });
  }

  selectHero(hero: Hero): void {
    this.selectedHero = hero;
  }

  searchByName(term: string): void {
    this.nameSearchTerm = term.trim().toLowerCase();
    this.applyHeroFilters();
  }

  searchByClass(term: string): void {
    this.classSearchTerm = term.trim().toLowerCase();
    this.applyHeroFilters();
  }

  private applyHeroFilters(): void {
    this.filteredHeroes = this.heroes.filter(hero =>
      hero.name.toLowerCase().includes(this.nameSearchTerm) &&
      hero.heroClass.toLowerCase().includes(this.classSearchTerm)
    );
  }

  createHero(): void {
    this.selectedHero = { id: 0, name: '', heroClass: '' };
  }

  sortHeroes(column: IPlexTableColumns): void {
    if (!isHeroSortKey(column.key)) {
      return;
    }

    this.sortOrder = this.sortKey === column.key && this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    this.sortKey = column.key;
    const sortKey = this.sortKey;
    const direction = this.sortOrder === 'ASC' ? 1 : -1;

    this.heroes = [...this.heroes].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];
      const comparison = typeof aValue === 'number' && typeof bValue === 'number'
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue));

      return comparison * direction;
    });
    this.applyHeroFilters();
  }

  add(name: string, heroClass: string): void {
    name = name.trim();
    heroClass = heroClass.trim();
    if (!name || !heroClass) { return; }
    this.heroService.addHero({ name, heroClass } as Hero)
      .subscribe(hero => {
        if (!hero) {
          return;
        }
        this.heroes.push(hero);
        this.applyHeroFilters();
      });
  }

  async delete(hero: Hero): Promise<void> {
    const confirmed = await this.plex.confirm(
      `¿Confirmás que querés eliminar a ${hero.name}?`,
      'Eliminar héroe',
      'Eliminar',
      'Cancelar',
      'danger',
      'default',
      'warning'
    );
    if (!confirmed) {
      return;
    }

    if (this.selectedHero?.id === hero.id) {
      this.selectedHero = null;
    }
    this.heroes = this.heroes.filter(h => h !== hero);
    this.applyHeroFilters();
    this.heroService.deleteHero(hero.id).subscribe();
    this.plex.toast('danger', 'Heroe eliminado');
  }

  onHeroSaved(updatedHero: Hero): void {
    const index = this.heroes.findIndex(hero => hero.id === updatedHero.id);
    if (index === -1) {
      this.heroes.push(updatedHero);
    } else {
      this.heroes[index] = updatedHero;
    }
    this.applyHeroFilters();
    this.selectedHero = updatedHero;
  }

  save(): void {
    if (this.selectedHero) {
      this.heroService.updateHero(this.selectedHero)
        .subscribe(() => {

        });
      this.plex.toast('success', 'Héroe guardado', 'Héroes');
    }
  }
}
