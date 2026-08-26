import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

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
  readonly companyName = 'Exemple';
  readonly planLabel = 'Compte indépendant';

  readonly items: SidebarItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Clients', route: '/clients', icon: 'clients' },
    { label: 'Devis', route: '/devis', icon: 'devis' },
    { label: 'Factures', route: '/factures', icon: 'factures' },
    { label: 'Paramètres', route: '/parametres', icon: 'settings' },
  ];
}
