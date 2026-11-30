import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Icon } from '../icon/icon';

type SidebarItem = {
  label: string;
  route: string;
  section: string;
  icon: 'dashboard' | 'documents' | 'users' | 'settings';
};

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, Icon],
  templateUrl: './sidebar.html',
  host: { class: 'w-rail' },
})
export class Sidebar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly items: SidebarItem[] = [
    { label: 'Aujourd’hui', route: '/dashboard', section: 'dashboard', icon: 'dashboard' },
    { label: 'Documents', route: '/devis', section: 'documents', icon: 'documents' },
    { label: 'Clients', route: '/clients', section: 'clients', icon: 'users' },
    { label: 'Entreprise', route: '/parametres', section: 'parametres', icon: 'settings' },
  ];

  isActive(item: SidebarItem): boolean {
    const segment = this.router.url.split(/[/?]/)[1];
    return item.section === 'documents'
      ? ['devis', 'factures', 'documents'].includes(segment)
      : item.section === segment;
  }

  get companyName(): string {
    return this.auth.currentSession?.company.name ?? 'Mon entreprise';
  }

  get initials(): string {
    return this.companyName.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  }

  get fullName(): string {
    const user = this.auth.currentSession?.user;
    return user ? [user.firstName, user.lastName].join(' ').trim() || user.email : '';
  }
}
