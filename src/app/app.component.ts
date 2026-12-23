import { Component, OnInit } from '@angular/core';
import { DropdownItem, Plex } from '@andes/plex';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
    menuItems: DropdownItem[] = [
        { label: 'Heroes', icon: 'account', prefix: 'adi', route: '/heroes' },
        { label: 'Dashboard', icon: 'home', prefix: 'adi', route: '/dashboard' },
    ];

    constructor(private plex: Plex) { }

    ngOnInit(): void {
        this.plex.updateTitle('Tour of Heroes - PLEX');
    }
}