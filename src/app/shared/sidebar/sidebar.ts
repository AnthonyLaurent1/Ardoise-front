import {Component, inject} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {AuthService} from '../../core/auth/auth.service';

type SidebarItem = {
  label: string;
  route: string;
  icon: 'dashboard' | 'clients' | 'devis' | 'factures' | 'settings';
};

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loggingOut = false;

  readonly items: SidebarItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Clients', route: '/clients', icon: 'clients' },
    { label: 'Devis', route: '/devis', icon: 'devis' },
    { label: 'Factures', route: '/factures', icon: 'factures' },
    { label: 'Paramètres', route: '/parametres', icon: 'settings' },
  ];

  logout(): void {
    if (this.loggingOut) {
      return;
    }

    this.loggingOut = true;

    this.authService.logout().subscribe({
      next: () => this.router.navigateByUrl('/connexion'),
      error: () => this.router.navigateByUrl('/connexion'),
    });
  }

  get companyName(): string {
    return this.authService.currentSession?.company.name ?? 'Mon entreprise';
  }

  get fullName(): string {
    const user = this.authService.currentSession?.user;

    if (!user) {
      return '';
    }

    return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
  }
}
