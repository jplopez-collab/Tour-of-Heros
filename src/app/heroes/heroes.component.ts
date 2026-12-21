import { Component, OnInit } from '@angular/core';

import { Hero } from '../hero';
import { HeroService } from '../hero.service';


@Component({
  selector: 'app-heroes',
  templateUrl: './heroes.component.html',
  styleUrls: ['./heroes.component.css']
})
export class HeroesComponent implements OnInit {
  heroes: Hero[] = [];
  selectedHero: Hero | null = null;

  constructor(private heroService: HeroService) { }

  ngOnInit(): void {
    this.getHeroes();
  }

  getHeroes(): void {
    this.heroService.getHeroes()
    .subscribe(heroes => this.heroes = heroes);
  }

  selectHero(hero: Hero): void {
    this.selectedHero = hero;
  }

  add(name: string, heroClass: string): void {
    name = name.trim();
    heroClass = heroClass.trim();
    if (!name || !heroClass) { return; }
    this.heroService.addHero({ name, heroClass } as Hero)
      .subscribe(hero => {
        this.heroes.push(hero);
      });
  }

  delete(hero: Hero): void {
    if (this.selectedHero?.id === hero.id) {
      this.selectedHero = null;
    }
    this.heroes = this.heroes.filter(h => h !== hero);
    this.heroService.deleteHero(hero.id).subscribe();
  }

  save(): void {
    if (this.selectedHero) {
      this.heroService.updateHero(this.selectedHero).subscribe();
    }
  }
}
