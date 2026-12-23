import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Plex } from '@andes/plex';

import { Hero } from '../hero';
import { HeroService } from '../hero.service';

@Component({
  selector: 'app-hero-detail',
  templateUrl: './hero-detail.component.html',
  styleUrls: ['./hero-detail.component.css']
})
export class HeroDetailComponent implements OnChanges, OnInit {
  @Input() hero: Hero | null = null;
  @Input() type: '' | 'invert' = '';
  @Output() saved = new EventEmitter<Hero>();
  @Output() cancelled = new EventEmitter<void>();
  editingHero: Hero | null = null;

  constructor(
    private route: ActivatedRoute,
    private heroService: HeroService,
    private location: Location,
    private plex: Plex
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['hero'] && this.hero) {
      this.editingHero = { ...this.hero };
    }
  }

  ngOnInit(): void {
    if (!this.hero) {
      this.getHero();
    }
  }

  getHero(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.heroService.getHero(id)
      .subscribe(hero => {
        this.hero = hero;
        this.editingHero = { ...hero };
      });
  }

  goBack(): void {
    this.location.back();
  }

  cancel(): void {
    if (this.route.snapshot.paramMap.has('id')) {
      this.goBack();
    } else {
      this.cancelled.emit();
    }
  }

  save(): void {
    if (this.editingHero) {
      const name = this.editingHero.name.trim();
      const heroClass = this.editingHero.heroClass.trim();
      if (!name || !heroClass) {
        this.plex.info('warning', 'Completá todos los campos del héroe.', 'ATENCION');
        return;
      }

      const updatedHero = { ...this.editingHero, name, heroClass };

      if (updatedHero.id === 0) {
        const newHero = { name: updatedHero.name, heroClass: updatedHero.heroClass };
        this.heroService.addHero(newHero)
          .subscribe(createdHero => {
            if (!createdHero) {
              return;
            }

            this.hero = createdHero;
            this.editingHero = { ...createdHero };
            this.plex.toast('success', 'Héroe creado correctamente', 'Héroes');
            if (this.route.snapshot.paramMap.has('id')) {
              this.goBack();
            } else {
              this.saved.emit(createdHero);
            }
          });
        return;
      }

      this.heroService.updateHero(updatedHero)
        .subscribe(response => {
          if (!response) {
            return;
          }
          this.plex.toast('success', 'Cambios guardados correctamente', 'Héroes');
          if (this.route.snapshot.paramMap.has('id')) {
            this.goBack();
          } else {
            this.saved.emit(updatedHero);
          }
        });
    }
  }
}

