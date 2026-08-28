import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {AuthService} from '../../core/auth/auth.service';

type Kpi = {
  label: string;
  value: string;
  detail: string;
  tone?: 'success' | 'danger';
};

type RevenueMonth = {
  label: string;
  value: number;
  current?: boolean;
};

type Activity = {
  color: 'blue' | 'green' | 'gold';
  text: string;
  reference?: string;
  meta: string;
};

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly authService = inject(AuthService);

  readonly kpis: Kpi[] = [
    {
      label: 'CA du mois',
      value: '4 850 €',
      detail: '↑ 12 % vs mois dernier',
      tone: 'success',
    },
    {
      label: 'Devis en cours',
      value: '6',
      detail: '3 envoyés · 3 brouillons',
    },
    {
      label: 'Factures en attente',
      value: '2 100 €',
      detail: '2 factures',
      tone: 'success',
    },
    {
      label: 'Factures en retard',
      value: '450 €',
      detail: '1 facture · 8 jours',
      tone: 'danger',
    },
  ];

  readonly monthlyRevenue: RevenueMonth[] = [
    { label: 'Mars', value: 60 },
    { label: 'Avr.', value: 78 },
    { label: 'Mai', value: 52 },
    { label: 'Juin', value: 90 },
    { label: 'Juil.', value: 70 },
    { label: 'Août', value: 112, current: true },
  ];

  readonly activities: Activity[] = [
    {
      color: 'blue',
      text: 'Facture émise — 1 500 € — Jean Dupont',
      reference: 'FAC-2026-0001',
      meta: 'Aujourd’hui, 09:14',
    },
    {
      color: 'green',
      text: 'Devis accepté — 2 500 € — Société Martin',
      reference: 'DEV-2026-0003',
      meta: 'Aujourd’hui, 08:02',
    },
    {
      color: 'gold',
      text: 'Devis envoyé — 850 € — Paul Dupont',
      reference: 'DEV-2026-0004',
      meta: 'Hier, 17:40',
    },
    {
      color: 'blue',
      text: 'Nouveau client ajouté — Société Martin',
      meta: 'Hier, 11:20',
    },
  ];

  get firstName(): string {
    return this.authService.currentSession?.user.firstName ?? 'Marc';
  }
}
