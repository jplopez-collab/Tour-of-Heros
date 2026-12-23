import { Component, EventEmitter, OnInit, Output } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import {
  debounceTime, distinctUntilChanged, switchMap
} from 'rxjs/operators';

import { Hero } from '../hero';
import { HeroService } from '../hero.service';

@Component({
  selector: 'app-hero-search',
  templateUrl: './hero-search.component.html',
  styleUrls: ['./hero-search.component.css']
})
export class HeroSearchComponent implements OnInit {
  @Output() nameSearchChange = new EventEmitter<string>();
  @Output() classSearchChange = new EventEmitter<string>();
  heroes$!: Observable<Hero[]>;
  heroesByClass$!: Observable<Hero[]>;
  private searchTerms = new Subject<string>();
  private searchTermsByClass = new Subject<string>();


  constructor(private heroService: HeroService) { }

  // Push a search term into the observable stream.
  search(term: string): void {
    this.searchTerms.next(term);
    this.nameSearchChange.emit(term);
  }

  // Push a search term into the observable stream.
  searchByClass(term: string): void {
    this.searchTermsByClass.next(term);
    this.classSearchChange.emit(term);
  }

  clearSearch(nameInput: HTMLInputElement, classInput: HTMLInputElement): void {
    nameInput.value = '';
    classInput.value = '';
    this.search('');
    this.searchByClass('');
  }

  ngOnInit(): void {
    this.heroes$ = this.searchTerms.pipe(
      // wait 300ms after each keystroke before considering the term
      debounceTime(300),

      // ignore new term if same as previous term
      distinctUntilChanged(),

      // switch to new search observable each time the term changes
      switchMap((term: string) => this.heroService.searchHeroes(term)),
    );

    this.heroesByClass$ = this.searchTermsByClass.pipe(
      // wait 300ms after each keystroke before considering the term
      debounceTime(300),

      // ignore new term if same as previous term
      distinctUntilChanged(),

      // switch to new search observable each time the term changes
      switchMap((term: string) => this.heroService.searchHeroesByClass(term)),
    );
  }
}