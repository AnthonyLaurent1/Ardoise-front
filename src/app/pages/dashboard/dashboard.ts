import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import {
  DashboardActivity,
  DashboardData,
  DashboardRevenueMonth,
} from '../../core/dashboard/dashboard.model';
import { DashboardService } from '../../core/dashboard/dashboard.service';

type Kpi = {
  label: string;
  value: string;
  detail: string;
  tone?: 'success' | 'danger';
};

type Activity = {
  color: 'blue' | 'green' | 'gold';
  text: string;
  reference?: string;
  meta: string;
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);

  loading = true;
  errorMessage = '';

  kpis: Kpi[] = [];
  monthlyRevenue: DashboardRevenueMonth[] = [];
  activities: Activity[] = [];

  selectedMonth = '';
  refreshing = false;

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(month?: string): void {
    const initialLoading = this.kpis.length === 0;

    if (initialLoading) {
      this.loading = true;
    } else {
      this.refreshing = true;
    }

    this.errorMessage = '';

    this.dashboardService.get(month).subscribe({
      next: (dashboard) => {
        this.selectedMonth = dashboard.selectedMonth;
        this.kpis = this.createKpis(dashboard);
        this.monthlyRevenue = dashboard.monthlyRevenue;
        this.activities = dashboard.activities.map((activity) =>
          this.createActivity(activity),
        );

        this.loading = false;
        this.refreshing = false;
      },
      error: () => {
        this.errorMessage =
          'Impossible de charger les données du dashboard.';

        this.loading = false;
        this.refreshing = false;
      },
    });
  }

  selectMonth(month: string): void {
    if (this.refreshing || month === this.selectedMonth) {
      return;
    }

    this.loadDashboard(month);
  }

  get selectedMonthLabel(): string {
    if (!this.selectedMonth) {
      return '';
    }

    const date = new Date(`${this.selectedMonth}-01T12:00:00`);

    return new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  barHeight(amount: number): number {
    const maximum = Math.max(
      ...this.monthlyRevenue.map((month) => month.amount),
      0,
    );

    if (maximum === 0 || amount === 0) {
      return 6;
    }

    return Math.max(8, Math.round((amount / maximum) * 110));
  }

  monthLabel(month: string): string {
    const date = new Date(`${month}-01T12:00:00`);

    return new Intl.DateTimeFormat('fr-FR', {
      month: 'short',
    }).format(date);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  get firstName(): string {
    return this.authService.currentSession?.user.firstName ?? '';
  }

  private fullMonthLabel(month: string): string {
    const date = new Date(`${month}-01T12:00:00`);

    return new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  private createKpis(dashboard: DashboardData): Kpi[] {
    const kpis = dashboard.kpis;
    const variation = kpis.revenueVariation;

    let revenueDetail = 'Aucun chiffre le mois dernier';
    let revenueTone: Kpi['tone'];

    if (variation !== null) {
      const increasing = variation >= 0;

      revenueDetail =
        `${increasing ? '↑' : '↓'} ${Math.abs(variation)} % ` +
        'vs mois dernier';

      revenueTone = increasing ? 'success' : 'danger';
    }

    return [
      {
        label: `CA de ${this.fullMonthLabel(dashboard.selectedMonth)}`,
        value: this.formatCurrency(kpis.currentMonthRevenue),
        detail: revenueDetail,
        tone: revenueTone,
      },
      {
        label: 'Devis en cours',
        value: String(kpis.quotesInProgress.total),
        detail:
          `${kpis.quotesInProgress.sent} envoyé` +
          `${kpis.quotesInProgress.sent > 1 ? 's' : ''} · ` +
          `${kpis.quotesInProgress.draft} brouillon` +
          `${kpis.quotesInProgress.draft > 1 ? 's' : ''}`,
      },
      {
        label: 'Factures en attente',
        value: this.formatCurrency(kpis.pendingInvoices.amount),
        detail:
          `${kpis.pendingInvoices.count} facture` +
          `${kpis.pendingInvoices.count > 1 ? 's' : ''}`,
      },
      {
        label: 'Factures en retard',
        value: this.formatCurrency(kpis.overdueInvoices.amount),
        detail:
          kpis.overdueInvoices.count > 0
            ? `${kpis.overdueInvoices.count} facture` +
            `${kpis.overdueInvoices.count > 1 ? 's' : ''} · ` +
            `${kpis.overdueInvoices.maximumDaysLate} jours maximum`
            : 'Aucune facture en retard',
        tone:
          kpis.overdueInvoices.count > 0
            ? 'danger'
            : undefined,
      },
    ];
  }

  private createActivity(activity: DashboardActivity): Activity {
    if (activity.type === 'client') {
      return {
        color: 'blue',
        text: `Nouveau client ajouté — ${activity.clientName}`,
        meta: this.formatActivityDate(activity.createdAt),
      };
    }

    const amount = this.formatCurrency(activity.amount ?? 0);

    if (activity.type === 'invoice') {
      return {
        color: activity.status === 'paid' ? 'green' : 'blue',
        reference: activity.reference ?? undefined,
        text:
          `${this.invoiceAction(activity.status)} — ` +
          `${amount} — ${activity.clientName}`,
        meta: this.formatActivityDate(activity.createdAt),
      };
    }

    return {
      color: activity.status === 'accepted' ? 'green' : 'gold',
      reference: activity.reference ?? undefined,
      text:
        `${this.quoteAction(activity.status)} — ` +
        `${amount} — ${activity.clientName}`,
      meta: this.formatActivityDate(activity.createdAt),
    };
  }

  private invoiceAction(status: string | null): string {
    switch (status) {
      case 'draft':
        return 'Facture enregistrée en brouillon';
      case 'paid':
        return 'Facture payée';
      case 'late':
        return 'Facture en retard';
      default:
        return 'Facture émise';
    }
  }

  private quoteAction(status: string | null): string {
    switch (status) {
      case 'draft':
        return 'Devis enregistré en brouillon';
      case 'accepted':
        return 'Devis accepté';
      case 'expired':
        return 'Devis expiré';
      case 'invoiced':
        return 'Devis facturé';
      default:
        return 'Devis envoyé';
    }
  }

  private formatActivityDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const activityDay = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    const differenceInDays = Math.round(
      (today.getTime() - activityDay.getTime()) / 86_400_000,
    );

    const time = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);

    if (differenceInDays === 0) {
      return `Aujourd’hui, ${time}`;
    }

    if (differenceInDays === 1) {
      return `Hier, ${time}`;
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
