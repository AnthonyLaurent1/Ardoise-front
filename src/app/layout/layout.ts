import { Icon } from '../shared/icon/icon';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { Sidebar } from '../shared/sidebar/sidebar';

@Component({
  selector: 'app-layout',
  imports: [Icon, RouterOutlet, RouterLink, Sidebar],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  get companyName(): string {
    return this.auth.currentSession?.company.name ?? 'Mon entreprise';
  }

  get sectionName(): string {
    const segment = this.router.url.split(/[/?]/)[1];
    if (segment === 'clients') return 'Clients';
    if (segment === 'parametres') return 'Entreprise';
    if (segment === 'dashboard') return 'Aujourd’hui';
    return 'Documents';
  }
}
