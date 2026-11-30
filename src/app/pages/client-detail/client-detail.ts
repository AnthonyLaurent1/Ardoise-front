import { Icon } from '../../shared/icon/icon';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';
import { InvoiceService } from '../../core/invoices/invoice.service';

type DocumentRow = {
  id: number;
  reference: string;
  date: string;
  amount: string;
  status: string;
  type: 'quote' | 'invoice';
};

@Component({
  selector: 'app-client-detail',
  imports: [Icon, RouterLink],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.scss',
})
export class ClientDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly invoiceService = inject(InvoiceService);

  client: Client | null = null;
  loading = true;
  errorMessage = '';
  quotesError = false;
  invoicesError = false;
  quotesLoading = true;
  invoicesLoading = true;
  activeTab: 'quotes' | 'invoices' = 'quotes';
  quotes: DocumentRow[] = [];
  invoices: DocumentRow[] = [];
  deleting = false;
  deleteError = '';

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
        this.loadDocuments(client.id);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Impossible de charger ce client.';
        this.loading = false;
      },
    });
  }

  private loadDocuments(clientId: number): void {
    this.clientService.listQuotes(clientId).subscribe({
      next: (items) => {
        this.quotes = items.map((quote) => ({
          id: quote.id, reference: quote.reference, date: this.formatDate(quote.issuedAt),
          amount: this.formatAmount(quote.totalTtc), status: quote.status, type: 'quote',
        }));
        this.quotesLoading = false;
      },
      error: () => {
        this.quotesError = true;
        this.quotesLoading = false;
      },
    });

    this.invoiceService.listForClient(clientId).subscribe({
      next: (items) => {
        this.invoices = items.map((invoice) => ({
          id: invoice.id, reference: invoice.reference, date: this.formatDate(invoice.issuedAt),
          amount: this.formatAmount(invoice.totalTtc), status: invoice.status, type: 'invoice',
        }));
        this.invoicesLoading = false;
      },
      error: () => {
        this.invoicesError = true;
        this.invoicesLoading = false;
      },
    });
  }

  get documents(): DocumentRow[] {
    return this.activeTab === 'quotes' ? this.quotes : this.invoices;
  }

  deleteClient(client: Client): void {
    if (this.deleting || !confirm(`Supprimer définitivement « ${client.name} » ?`)) return;

    this.deleteError = '';
    this.deleting = true;
    this.clientService.delete(client.id).subscribe({
      next: () => this.router.navigateByUrl('/clients'),
      error: (error) => {
        this.deleteError = error.error?.message || 'Impossible de supprimer le client.';
        this.deleting = false;
      },
    });
  }

  get address(): string {
    if (!this.client) return '—';
    const city = [this.client.postalCode, this.client.city].filter(Boolean).join(' ');
    return [this.client.address, city].filter(Boolean).join(', ') || '—';
  }

  statusLabel(row: DocumentRow): string {
    if (row.status === 'sent') return row.type === 'quote' ? 'Envoyé' : 'Envoyée';
    return ({
      draft: 'Brouillon', accepted: 'Accepté', expired: 'Expiré',
      invoiced: 'Facturé', paid: 'Payée', late: 'En retard',
    } as Record<string, string>)[row.status] ?? row.status;
  }

  private formatAmount(amount: string | number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Number(amount));
  }

  private formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(date));
  }
}
