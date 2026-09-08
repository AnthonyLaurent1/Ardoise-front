import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';

type DocumentStatus =
  | 'draft'
  | 'accepted'
  | 'sent'
  | 'invoiced'
  | 'expired'
  | 'paid'
  | 'late';

type Document = {
  id?: number;
  reference: string;
  subject: string;
  amount: string;
  status: DocumentStatus;
  label: string;
};

@Component({
  selector: 'app-client-detail',
  imports: [RouterLink],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.scss',
})
export class ClientDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly clientService = inject(ClientService);

  client: Client | null = null;
  loading = true;
  errorMessage = '';
  activeTab: 'quotes' | 'invoices' = 'quotes';
  quotes: Document[] = [];

  readonly invoices: Document[] = [
    {
      reference: 'FAC-2026-0001',
      subject: 'Rénovation cuisine',
      amount: '2 500,00 €',
      status: 'paid',
      label: 'Payée',
    },
  ];

  private quoteStatusLabel(status: string): string {
    return {
      draft: 'Brouillon',
      sent: 'Envoyé',
      accepted: 'Accepté',
      expired: 'Expiré',
      invoiced: 'Facturé',
    }[status] ?? status;
  }

  private formatAmount(value: string): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(Number(value));
  }

  private formatDate(value: string): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(value));
  }

  private loadQuotes(clientId: number): void {
    this.clientService.listQuotes(clientId).subscribe({
      next: (quotes) => {
        this.quotes = quotes.map((quote) => ({
          id: quote.id,
          reference: quote.reference,
          subject: `Devis du ${this.formatDate(quote.issuedAt)}`,
          amount: this.formatAmount(quote.totalTtc),
          status: quote.status,
          label: this.quoteStatusLabel(quote.status),
        }));
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les devis du client.';
      },
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Client introuvable.';
      this.loading = false;
      return;
    }

    this.clientService.get(id).subscribe({
      next: (client) => {
        this.client = client;
        this.loading = false;
        this.loadQuotes(client.id);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Impossible de charger ce client.';
        this.loading = false;
      },
    });
  }

  get documents(): Document[] {
    return this.activeTab === 'quotes' ? this.quotes : this.invoices;
  }

  get typeLabel(): string {
    return this.client?.type === 'business'
      ? 'Professionnel'
      : 'Particulier';
  }

  get initials(): string {
    return (this.client?.name ?? '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase();
  }

  get address(): string {
    if (!this.client) {
      return '—';
    }

    return [
      this.client.address,
      [this.client.postalCode, this.client.city].filter(Boolean).join(' '),
    ]
      .filter(Boolean)
      .join(', ') || '—';
  }

  formatSiret(siret: string | null): string {
    if (!siret) {
      return '—';
    }

    const digits = siret.replace(/\D/g, '');

    if (digits.length !== 14) {
      return siret;
    }

    return digits.replace(
      /^(\d{3})(\d{3})(\d{3})(\d{5})$/,
      '$1 $2 $3 $4',
    );
  }
}
