import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';

type DocumentStatus = 'accepted' | 'sent' | 'expired' | 'paid';

type Document = {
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

  readonly quotes: Document[] = [
    {
      reference: 'DEV-2026-0003',
      subject: 'Rénovation cuisine',
      amount: '2 500,00 €',
      status: 'accepted',
      label: 'Accepté',
    },
    {
      reference: 'DEV-2026-0007',
      subject: 'Pose parquet salon',
      amount: '1 180,00 €',
      status: 'sent',
      label: 'Envoyé',
    },
    {
      reference: 'DEV-2026-0002',
      subject: 'Devis initial',
      amount: '3 200,00 €',
      status: 'expired',
      label: 'Expiré',
    },
  ];

  readonly invoices: Document[] = [
    {
      reference: 'FAC-2026-0001',
      subject: 'Rénovation cuisine',
      amount: '2 500,00 €',
      status: 'paid',
      label: 'Payée',
    },
  ];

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
}
